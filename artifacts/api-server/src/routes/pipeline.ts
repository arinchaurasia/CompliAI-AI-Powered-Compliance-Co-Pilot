import { Router, type IRouter, type Request, type Response } from "express";
import multer from "multer";
import { parse } from "csv-parse/sync";
import {
  createJob,
  getJob,
  runPipeline,
  addSseClient,
  removeSseClient,
  getPdfBuffer,
  generateBatchReportPdf,
  type ProductRow,
} from "../lib/pipeline.js";

const router: IRouter = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

const SAMPLE_CSV = `Product Name,Category,Key Features,Target Market
GlowMax Face Cream,Skincare,Turmeric SPF 30 daily use,Women 18-35
HimalayanBrew Green Tea,Beverages,Antioxidant weight loss organic,Health conscious
PowerFlex Protein Powder,Supplements,25g protein chocolate flavor gym use,Men 20-40
`;

// GET /pipeline/sample-csv
router.get("/pipeline/sample-csv", (_req: Request, res: Response): void => {
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", 'attachment; filename="sample-products.csv"');
  res.send(SAMPLE_CSV);
});

// POST /pipeline/start
router.post("/pipeline/start", upload.single("file"), async (req: Request, res: Response): Promise<void> => {
  if (!req.file) {
    res.status(400).json({ error: "No CSV file uploaded. Send a multipart/form-data request with field name 'file'." });
    return;
  }

  let rows: ProductRow[];
  try {
    const records = parse(req.file.buffer, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    }) as Record<string, string>[];

    if (records.length === 0) {
      res.status(400).json({ error: "CSV file is empty" });
      return;
    }

    rows = records.map((r) => ({
      name: r["Product Name"] ?? r["product_name"] ?? r["name"] ?? "",
      category: r["Category"] ?? r["category"] ?? "",
      keyFeatures: r["Key Features"] ?? r["key_features"] ?? r["keyFeatures"] ?? "",
      targetMarket: r["Target Market"] ?? r["target_market"] ?? r["targetMarket"] ?? "",
    }));

    const invalid = rows.filter((r) => !r.name);
    if (invalid.length === rows.length) {
      res.status(400).json({ error: "CSV must have a 'Product Name' column" });
      return;
    }
  } catch (err) {
    res.status(400).json({ error: "Failed to parse CSV: " + (err instanceof Error ? err.message : String(err)) });
    return;
  }

  const jobId = createJob(rows);

  // Run pipeline in background — do not await
  runPipeline(jobId).catch((err) => {
    req.log.error({ jobId, err }, "Unhandled pipeline error");
  });

  res.status(202).json({ jobId });
});

// GET /pipeline/:jobId/status
router.get("/pipeline/:jobId/status", async (req: Request, res: Response): Promise<void> => {
  const rawJobId = Array.isArray(req.params.jobId) ? req.params.jobId[0] : req.params.jobId;
  const job = await getJob(rawJobId ?? "");
  if (!job) {
    res.status(404).json({ error: "Job not found" });
    return;
  }
  res.json(job);
});

// GET /pipeline/:jobId/stream  — Server-Sent Events
router.get("/pipeline/:jobId/stream", async (req: Request, res: Response): Promise<void> => {
  const rawJobId = Array.isArray(req.params.jobId) ? req.params.jobId[0] : req.params.jobId;
  const jobId = rawJobId ?? "";
  const job = await getJob(jobId);
  if (!job) {
    res.status(404).json({ error: "Job not found" });
    return;
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();

  // Send current state immediately so the client catches up
  const existing = JSON.stringify({
    jobId,
    products: job.products,
    status: job.status,
  });
  res.write(`event: initial_state\ndata: ${existing}\n\n`);

  // If job is already done, close immediately
  if (job.status !== "processing") {
    res.write(`event: job_complete\ndata: ${JSON.stringify({ jobId })}\n\n`);
    res.end();
    return;
  }

  addSseClient(jobId, res);

  // Heartbeat to keep connection alive
  const heartbeat = setInterval(() => {
    try {
      res.write(": ping\n\n");
    } catch {
      clearInterval(heartbeat);
    }
  }, 15000);

  req.on("close", () => {
    clearInterval(heartbeat);
    removeSseClient(jobId, res);
  });
});

// GET /pipeline/:jobId/certificate/:productIndex
router.get("/pipeline/:jobId/certificate/:productIndex", async (req: Request, res: Response): Promise<void> => {
  const rawJobId = Array.isArray(req.params.jobId) ? req.params.jobId[0] : req.params.jobId;
  const rawIndex = Array.isArray(req.params.productIndex)
    ? req.params.productIndex[0]
    : req.params.productIndex;

  const jobId = rawJobId ?? "";
  const productIndex = parseInt(rawIndex ?? "", 10);

  if (isNaN(productIndex)) {
    res.status(400).json({ error: "Invalid product index" });
    return;
  }

  const job = await getJob(jobId);
  if (!job) {
    res.status(404).json({ error: "Job not found" });
    return;
  }

  const product = job.products[productIndex];
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  if (!product.certificateReady) {
    res.status(404).json({ error: "Certificate not ready yet" });
    return;
  }

  const pdfBuffer = getPdfBuffer(jobId, productIndex);
  if (!pdfBuffer) {
    res.status(404).json({ error: "Certificate PDF not available" });
    return;
  }

  const safeName = product.name.replace(/[^a-z0-9]/gi, "_").toLowerCase();
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="compliance_certificate_${safeName}.pdf"`);
  res.setHeader("Content-Length", pdfBuffer.length.toString());
  res.send(pdfBuffer);
});

// GET /pipeline/:jobId/report
router.get("/pipeline/:jobId/report", async (req: Request, res: Response): Promise<void> => {
  const rawJobId = Array.isArray(req.params.jobId) ? req.params.jobId[0] : req.params.jobId;
  const jobId = rawJobId ?? "";
  
  const job = await getJob(jobId);
  if (!job) {
    res.status(404).json({ error: "Job not found" });
    return;
  }
  
  if (job.status !== "complete") {
    res.status(400).json({ error: "Job is not fully complete yet" });
    return;
  }

  try {
    const pdfBuffer = await generateBatchReportPdf(job);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="compliance_batch_report_${jobId.substring(0, 8)}.pdf"`);
    res.setHeader("Content-Length", pdfBuffer.length.toString());
    res.send(pdfBuffer);
  } catch (err) {
    req.log.error({ err, jobId }, "Failed to generate batch report");
    res.status(500).json({ error: "Failed to generate report" });
  }
});

export default router;
