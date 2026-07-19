import Groq from "groq-sdk";
import PDFDocument from "pdfkit";
import path from "path";
import { type Response } from "express";
import { randomUUID } from "crypto";
import { logger } from "./logger.js";
import { JobModel, PipelineJob as MongoPipelineJob } from "../models/Job.js";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Violation {
  flaggedPhrase: string;
  ruleViolated: string;
  reason: string;
}

export interface GeneratedCopy {
  productTitle: string;
  productDescription: string;
  metaTags: string[];
  socialCaption: string;
}

export type AgentStatus =
  | "pending"
  | "generating"
  | "auditing"
  | "correcting"
  | "complete"
  | "error";

export interface ProductResult {
  name: string;
  category: string;
  keyFeatures: string;
  targetMarket: string;
  agentStatus: AgentStatus;
  currentAgent: number | null;
  generatedCopy?: GeneratedCopy;
  violations: Violation[];
  correctedCopy: string | null;
  finalCopy: string | null;
  correctionRound: number;
  violationsAfterCorrection: Violation[];
  timestamp: string | null;
  certificateReady: boolean;
  error: string | null;
}

export interface PipelineJob {
  jobId: string;
  status: "processing" | "complete" | "error";
  products: ProductResult[];
  createdAt: string;
  error: string | null;
}

interface InternalJob {
  job: PipelineJob;
  sseClients: Set<Response>;
  pdfBuffers: Map<number, Buffer>;
}

// ─── In-memory store ──────────────────────────────────────────────────────────

const jobs = new Map<string, InternalJob>();

export function createJob(productRows: ProductRow[]): string {
  const jobId = randomUUID();
  const products: ProductResult[] = productRows.map((row) => ({
    name: row.name,
    category: row.category,
    keyFeatures: row.keyFeatures,
    targetMarket: row.targetMarket,
    agentStatus: "pending",
    currentAgent: null,
    violations: [],
    correctedCopy: null,
    finalCopy: null,
    correctionRound: 0,
    violationsAfterCorrection: [],
    timestamp: null,
    certificateReady: false,
    error: null,
  }));

  const newJob = {
    jobId,
    status: "processing" as const,
    products,
    createdAt: new Date().toISOString(),
    error: null,
  };

  jobs.set(jobId, {
    job: newJob,
    sseClients: new Set(),
    pdfBuffers: new Map(),
  });
  
  // Persist to MongoDB
  JobModel.create(newJob).catch(err => {
    logger.error({ err, jobId }, "Failed to create job in MongoDB");
  });

  return jobId;
}

export async function getJob(jobId: string): Promise<PipelineJob | undefined> {
  const memJob = jobs.get(jobId)?.job;
  if (memJob) return memJob;
  
  // Fallback to Mongo if server restarted
  const doc = await JobModel.findOne({ jobId }).lean();
  if (!doc) return undefined;
  
  // Re-hydrate memory for fast SSE
  const parsedJob = doc as unknown as PipelineJob;
  jobs.set(jobId, {
    job: parsedJob,
    sseClients: new Set(),
    pdfBuffers: new Map(),
  });
  return parsedJob;
}

export function addSseClient(jobId: string, res: Response): boolean {
  const internal = jobs.get(jobId);
  if (!internal) return false;
  internal.sseClients.add(res);
  return true;
}

export function removeSseClient(jobId: string, res: Response): void {
  jobs.get(jobId)?.sseClients.delete(res);
}

export function getPdfBuffer(jobId: string, productIndex: number): Buffer | undefined {
  return jobs.get(jobId)?.pdfBuffers.get(productIndex);
}

// ─── SSE helpers ─────────────────────────────────────────────────────────────

function broadcast(jobId: string, event: string, data: unknown): void {
  const internal = jobs.get(jobId);
  if (!internal) return;
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of internal.sseClients) {
    try {
      res.write(payload);
    } catch {
      internal.sseClients.delete(res);
    }
  }
}

function updateProduct(jobId: string, index: number, patch: Partial<ProductResult>): void {
  const internal = jobs.get(jobId);
  if (!internal) return;
  const product = internal.job.products[index];
  if (!product) return;
  Object.assign(product, patch);
  broadcast(jobId, "product_update", {
    jobId,
    productIndex: index,
    product: internal.job.products[index],
  });
  
  // Sync to MongoDB in background
  JobModel.findOneAndUpdate(
    { jobId },
    { $set: { products: internal.job.products } }
  ).catch(err => {
    logger.error({ err, jobId }, "Failed to update product in MongoDB");
  });
}

// ─── CSV row ──────────────────────────────────────────────────────────────────

export interface ProductRow {
  name: string;
  category: string;
  keyFeatures: string;
  targetMarket: string;
}

// ─── Groq helpers ───────────────────────────────────────────────────────────

function getGroqClient() {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error("GROQ_API_KEY is not set.");
  return new Groq({ apiKey });
}

function extractJson(text: string): string {
  // Strip markdown code fences if present
  const match = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (match) return match[1].trim();
  // Try to find first { ... } block
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start !== -1 && end !== -1) return text.slice(start, end + 1);
  return text.trim();
}

async function callAgent1(row: ProductRow): Promise<GeneratedCopy> {
  const client = getGroqClient();
  const systemPrompt = `You are a professional e-commerce copywriter for Indian brands. Given a product name, category, key features, and target market, generate the following in JSON format only: product_title, product_description (150 words), meta_tags (5 tags), social_caption (under 50 words). Write natural human marketing copy. Do not include any disclaimers.`;
  const userPrompt = `Product Name: ${row.name}\nCategory: ${row.category}\nKey Features: ${row.keyFeatures}\nTarget Market: ${row.targetMarket}`;
  const response = await client.chat.completions.create({
    model: "llama-3.1-8b-instant",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
  });
  const raw = response.choices[0]?.message?.content || "";
  const parsed = JSON.parse(extractJson(raw));
  return {
    productTitle: parsed.product_title ?? parsed.productTitle ?? row.name,
    productDescription: parsed.product_description ?? parsed.productDescription ?? "",
    metaTags: parsed.meta_tags ?? parsed.metaTags ?? [],
    socialCaption: parsed.social_caption ?? parsed.socialCaption ?? "",
  };
}

async function callAgent2(copyText: string): Promise<{ violationsFound: boolean; violations: Violation[] }> {
  const client = getGroqClient();
  const systemPrompt = `You are a strict ASCI compliance auditor for Indian advertising. You know these rules exactly:
1. No unverified health or medical claims (removes acne, cures, treats, prevents, relieves, boosts immunity)
2. No superlatives without proof (best, number one, fastest, most trusted, India's finest)
3. No guaranteed results (guaranteed, 100% results, proven to, clinically proven unless certified)
4. No unverified environmental claims (100% natural, completely organic, zero chemicals unless certified)
5. No SPF or drug-adjacent claims without CDSCO licensing
6. No unverified performance claims for supplements (builds muscle, maximum gains, burns fat)

Read the copy provided. Find every violation. Return JSON only with this structure:
{
  "violations_found": true or false,
  "violations": [
    {
      "flagged_phrase": "exact phrase from the copy",
      "rule_violated": "which rule number and name",
      "reason": "one sentence why this is non-compliant"
    }
  ]
}`;
  const response = await client.chat.completions.create({
    model: "llama-3.1-8b-instant",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: "Copy to audit:\n" + copyText },
    ],
  });
  const raw = response.choices[0]?.message?.content || "";
  const parsed = JSON.parse(extractJson(raw));
  const violations: Violation[] = (parsed.violations ?? []).map((v: Record<string, string>) => ({
    flaggedPhrase: v.flagged_phrase ?? v.flaggedPhrase ?? "",
    ruleViolated: v.rule_violated ?? v.ruleViolated ?? "",
    reason: v.reason ?? "",
  }));
  
  // Call Python Microservice (Layer 2)
  try {
    const pyRes = await fetch("http://localhost:8000/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: copyText })
    });
    if (pyRes.ok) {
      const data = await pyRes.json();
      if (data.is_violation && violations.length === 0) {
        violations.push({
          flaggedPhrase: "General Copy",
          ruleViolated: "Classifier Catch",
          reason: `Python Scikit-Learn Model flagged this with ${(data.violation_probability * 100).toFixed(1)}% probability.`
        });
      }
    }
  } catch (err) {
    logger.warn({ err }, "Python compliance service unreachable");
  }

  return {
    violationsFound: parsed.violations_found ?? parsed.violationsFound ?? violations.length > 0,
    violations,
  };
}

async function callAgent3(originalCopy: string, violations: Violation[]): Promise<string> {
  const client = getGroqClient();
  const violationsList = violations
    .map((v) => `- Flagged phrase: "${v.flaggedPhrase}"\n  Rule: ${v.ruleViolated}\n  Reason: ${v.reason}`)
    .join("\n");
  const systemPrompt = `You are a copywriter who fixes ASCI compliance violations in Indian e-commerce copy. You will receive the original copy and a list of flagged phrases with reasons. Rewrite ONLY the flagged phrases with compliant alternatives. Keep the rest of the copy exactly the same. Return the complete corrected copy as plain text. Make it still sound appealing and marketable.`;
  const userPrompt = `Original copy:\n${originalCopy}\n\nFlagged violations:\n${violationsList}`;
  const response = await client.chat.completions.create({
    model: "llama-3.1-8b-instant",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
  });
  return (response.choices[0]?.message?.content || "").trim();
}



// ─── PDF generation ───────────────────────────────────────────────────────────

function generateCertificatePdf(product: ProductResult): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: "A4" });
    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    // Color palette
    const primary = "#1e3a8a"; // Deep blue
    const secondary = "#4f46e5"; // Indigo
    const accent = "#f59e0b"; // Amber
    const red = "#b91c1c";
    const green = "#15803d";
    const textMain = "#1f2937";
    const textMuted = "#6b7280";
    const bgLight = "#f3f4f6";

    // Draw page border
    doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40).strokeColor(primary).lineWidth(2).stroke();
    doc.rect(24, 24, doc.page.width - 48, doc.page.height - 48).strokeColor(accent).lineWidth(1).stroke();

    // Header Area
    doc.rect(25, 25, doc.page.width - 50, 80).fill(primary);
    doc.fontSize(24).font("Helvetica-Bold").fillColor("#ffffff").text("COMPLIAI CERTIFICATE", 0, 45, { align: "center", width: doc.page.width });
    doc.fontSize(10).font("Helvetica").fillColor("#cbd5e1").text("AUTOMATED COMPLIANCE AUDIT REPORT", 0, 75, { align: "center", width: doc.page.width });
    
    doc.y = 130; // Reset Y below header

    // Product Info Box
    doc.rect(50, doc.y, doc.page.width - 100, 70).fill(bgLight);
    doc.fontSize(14).font("Helvetica-Bold").fillColor(primary).text(product.name, 65, doc.y + 15);
    doc.fontSize(10).font("Helvetica-Bold").fillColor(textMain).text("Category: ", 65, doc.y + 18, { continued: true }).font("Helvetica").fillColor(textMuted).text(product.category);
    doc.font("Helvetica-Bold").fillColor(textMain).text("Date: ", 65, doc.y + 15, { continued: true }).font("Helvetica").fillColor(textMuted).text(product.timestamp ?? new Date().toISOString().split("T")[0]);
    
    doc.y += 35; // Move down below info box

    // Helper for Section Headers
    const addSectionHeader = (title: string, color: string) => {
      doc.moveDown(1.5);
      doc.rect(50, doc.y, doc.page.width - 100, 24).fill(color);
      doc.fontSize(12).font("Helvetica-Bold").fillColor("#ffffff").text(title.toUpperCase(), 60, doc.y + 6);
      doc.x = 50;
      doc.y += 20; // Move below header block
    };

    // Section: Original Generated Copy
    if (product.generatedCopy) {
      addSectionHeader("Original Copy", secondary);
      doc.fontSize(10).font("Helvetica-Bold").fillColor(textMain).text("Title: ", { continued: true }).font("Helvetica").text(product.generatedCopy.productTitle);
      doc.moveDown(0.5);
      doc.font("Helvetica-Bold").text("Description: ", { continued: true }).font("Helvetica").text(product.generatedCopy.productDescription);
      doc.moveDown(0.5);
      doc.font("Helvetica-Bold").text("Meta Tags: ", { continued: true }).font("Helvetica").text(product.generatedCopy.metaTags.join(", "));
      doc.moveDown(0.5);
      doc.font("Helvetica-Bold").text("Social Caption: ", { continued: true }).font("Helvetica").text(product.generatedCopy.socialCaption);
    }

    // Section: Violations Found
    if (product.violations.length === 0) {
      addSectionHeader("Compliance Audit", green);
      doc.moveDown(0.5);
      doc.fontSize(12).font("Helvetica-Bold").fillColor(green).text("✓ NO VIOLATIONS FOUND", { align: "center" });
      doc.fontSize(10).font("Helvetica").fillColor(textMuted).text("The original copy was fully compliant with ASCI guidelines.", { align: "center" });
    } else {
      addSectionHeader(`Compliance Audit (${product.violations.length} Flags)`, red);
      doc.moveDown(0.5);
      product.violations.forEach((v, i) => {
        doc.rect(50, doc.y, doc.page.width - 100, 45).fill("#fef2f2"); // Light red bg
        doc.fontSize(10).font("Helvetica-Bold").fillColor(red).text(`Flag ${i + 1}: "${v.flaggedPhrase}"`, 60, doc.y + 8);
        doc.fontSize(9).font("Helvetica-Bold").fillColor(textMain).text("Rule: ", 60, doc.y + 4, { continued: true }).font("Helvetica").text(v.ruleViolated);
        doc.font("Helvetica-Bold").text("Reason: ", 60, doc.y + 2, { continued: true }).font("Helvetica").text(v.reason);
        doc.x = 50;
        doc.y += 20;
      });
      
      // Section: Corrected Copy
      addSectionHeader("Corrected Compliant Copy", green);
      doc.moveDown(0.5);
      if (product.correctedCopy) {
        doc.fontSize(10).font("Helvetica").fillColor(textMain).text(product.correctedCopy);
      } else {
        doc.fontSize(10).font("Helvetica-Oblique").fillColor(textMuted).text("Correction failed or was skipped.");
      }
    }

    // Footer (Absolute positioning at bottom)
    const bottomY = doc.page.height - 100;
    doc.moveTo(50, bottomY).lineTo(doc.page.width - 50, bottomY).strokeColor("#e5e7eb").lineWidth(1).stroke();
    
    doc.fontSize(14).font("Helvetica-Bold").fillColor(product.violations.length > 0 && !product.correctedCopy ? red : green).text(
      product.violations.length > 0 && !product.correctedCopy ? "COMPLIANCE STATUS: FAILED" : "COMPLIANCE STATUS: PASSED",
      0, bottomY + 20, { align: "center", width: doc.page.width }
    );
    
    // System signature line
    doc.moveTo(doc.page.width / 2 - 100, bottomY + 55).lineTo(doc.page.width / 2 + 100, bottomY + 55).strokeColor(textMuted).stroke();
    doc.fontSize(9).font("Helvetica").fillColor(textMuted).text("System Signature - CompliAI v1.0", 0, bottomY + 60, { align: "center", width: doc.page.width });

    doc.end();
  });
}

export function generateBatchReportPdf(job: PipelineJob): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: "A4" });
    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const primary = "#1e3a8a"; // Deep blue
    const accent = "#f59e0b"; // Amber
    const red = "#b91c1c";
    const green = "#15803d";
    const textMain = "#1f2937";
    const textMuted = "#6b7280";

    // Header
    doc.rect(25, 25, doc.page.width - 50, 80).fill(primary);
    doc.fontSize(24).font("Helvetica-Bold").fillColor("#ffffff").text("BATCH COMPLIANCE REPORT", 0, 45, { align: "center", width: doc.page.width });
    doc.fontSize(10).font("Helvetica").fillColor("#cbd5e1").text(`Job ID: ${job.jobId}`, 0, 75, { align: "center", width: doc.page.width });
    
    doc.y = 130;
    doc.x = 50;
    
    let passed = 0;
    let failed = 0;
    let errors = 0;

    job.products.forEach(p => {
      if (p.agentStatus === "error") errors++;
      else if (p.violations.length > 0 && !p.correctedCopy) failed++;
      else passed++;
    });

    // Summary Box
    doc.rect(50, doc.y, doc.page.width - 100, 60).fill("#f3f4f6");
    doc.fontSize(12).font("Helvetica-Bold").fillColor(textMain).text(`Total Products: ${job.products.length}`, 65, doc.y + 15);
    doc.fontSize(10).font("Helvetica-Bold").fillColor(green).text(`Passed: ${passed}`, 65, doc.y + 35, { continued: true }).fillColor(textMain).text("  |  ", { continued: true }).fillColor(red).text(`Failed/Flagged: ${failed}`, { continued: true }).fillColor(textMain).text("  |  ", { continued: true }).fillColor(accent).text(`Errors: ${errors}`);
    
    doc.y += 60;

    // Table Header
    doc.moveDown(1.5);
    doc.fontSize(10).font("Helvetica-Bold").fillColor(primary).text("PRODUCT LIST", 50, doc.y);
    doc.moveTo(50, doc.y + 15).lineTo(doc.page.width - 50, doc.y + 15).strokeColor(primary).lineWidth(2).stroke();
    doc.y += 25;

    // Table Rows
    job.products.forEach((p, i) => {
      if (doc.y > doc.page.height - 100) {
        doc.addPage();
        doc.y = 50;
      }
      
      let statusText = "PASSED";
      let statusColor = green;
      if (p.agentStatus === "error") {
        statusText = "ERROR";
        statusColor = accent;
      } else if (p.violations.length > 0 && !p.correctedCopy) {
        statusText = "FAILED";
        statusColor = red;
      } else if (p.violations.length > 0) {
        statusText = "PASSED (CORRECTED)";
        statusColor = green;
      }

      doc.fontSize(10).font("Helvetica-Bold").fillColor(textMain).text(`${i + 1}. ${p.name || 'Unnamed Product'}`, 50, doc.y, { continued: true });
      // move to right for status
      doc.font("Helvetica-Bold").fillColor(statusColor).text(statusText, { align: "right", width: doc.page.width - 100 - doc.x });
      
      if (p.violations.length > 0) {
        doc.moveDown(0.2);
        doc.fontSize(9).font("Helvetica").fillColor(textMuted).text(`${p.violations.length} violations found.`);
      }
      if (p.agentStatus === "error") {
        doc.moveDown(0.2);
        doc.fontSize(9).font("Helvetica").fillColor(red).text(p.error || "Unknown error");
      }
      
      doc.moveDown(0.5);
      doc.moveTo(50, doc.y).lineTo(doc.page.width - 50, doc.y).strokeColor("#e5e7eb").lineWidth(1).stroke();
      doc.y += 10;
    });

    doc.end();
  });
}

// ─── Copy to plain text ───────────────────────────────────────────────────────

function copyToText(copy: GeneratedCopy): string {
  return [
    `Title: ${copy.productTitle}`,
    `\nDescription: ${copy.productDescription}`,
    `\nMeta Tags: ${copy.metaTags.join(", ")}`,
    `\nSocial Caption: ${copy.socialCaption}`,
  ].join("\n");
}

// ─── Pipeline runner ──────────────────────────────────────────────────────────

export async function runPipeline(jobId: string): Promise<void> {
  const internal = jobs.get(jobId);
  if (!internal) return;
  const { job } = internal;

  try {
    for (let i = 0; i < job.products.length; i++) {
      const product = job.products[i];
      if (!product) continue;

      try {
        // Agent 1 – Generate
        updateProduct(jobId, i, { agentStatus: "generating", currentAgent: 1 });
        const generatedCopy = await callAgent1({
          name: product.name,
          category: product.category,
          keyFeatures: product.keyFeatures,
          targetMarket: product.targetMarket,
        });
        updateProduct(jobId, i, { generatedCopy });

        // Agent 2 – Audit
        updateProduct(jobId, i, { agentStatus: "auditing", currentAgent: 2 });
        let copyText = copyToText(generatedCopy);
        let auditResult = await callAgent2(copyText);
        updateProduct(jobId, i, { violations: auditResult.violations });

        // Agent 3/2 loop – Correct & re-audit (max 2 rounds)
        let correctedCopy: string | null = null;
        let correctionRound = 0;
        let violationsAfterCorrection: Violation[] = [];

        while (auditResult.violationsFound && auditResult.violations.length > 0 && correctionRound < 2) {
          correctionRound++;
          updateProduct(jobId, i, { agentStatus: "correcting", currentAgent: 3, correctionRound });
          correctedCopy = await callAgent3(copyText, auditResult.violations);
          updateProduct(jobId, i, { correctedCopy });

          // Re-audit
          updateProduct(jobId, i, { agentStatus: "auditing", currentAgent: 2 });
          auditResult = await callAgent2(correctedCopy);
          violationsAfterCorrection = auditResult.violations;
          updateProduct(jobId, i, { violationsAfterCorrection });
          copyText = correctedCopy;
        }

        const finalCopy = correctedCopy ?? copyText;
        updateProduct(jobId, i, { finalCopy, correctionRound, violationsAfterCorrection });

        // Generate PDF certificate
        const pdfBuffer = await generateCertificatePdf(job.products[i]!);
        internal.pdfBuffers.set(i, pdfBuffer);

        // Mark complete
        const timestamp = new Date().toISOString();
        updateProduct(jobId, i, {
          agentStatus: "complete",
          currentAgent: null,
          timestamp,
          certificateReady: true,
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        logger.error({ jobId, productIndex: i, err }, "Pipeline error for product");
        updateProduct(jobId, i, {
          agentStatus: "error",
          currentAgent: null,
          error: message,
        });
      }
    }

    // Mark job complete
    job.status = "complete";
    broadcast(jobId, "job_complete", { jobId });
    await JobModel.findOneAndUpdate({ jobId }, { $set: { status: "complete" } }).catch(() => {});
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    logger.error({ jobId, err }, "Fatal pipeline error");
    job.status = "error";
    job.error = message;
    broadcast(jobId, "job_error", { jobId, error: message });
    await JobModel.findOneAndUpdate({ jobId }, { $set: { status: "error", error: message } }).catch(() => {});
  }
}
