import { useEffect, useState } from "react";
import { useLocation, useParams } from "wouter";
import { Layout } from "@/components/layout";
import { ProductResult } from "@/types";
import {
  CheckCircle2,
  Loader2,
  AlertTriangle,
  ArrowRight,
  ShieldAlert,
  FileBadge,
} from "lucide-react";

const AGENTS = [
  { step: 1, label: "Generate" },
  { step: 2, label: "Audit" },
  { step: 3, label: "Correct" },
];

export default function PipelinePage() {
  const params = useParams();
  const jobId = params.jobId;
  const [, setLocation] = useLocation();

  const [products, setProducts] = useState<ProductResult[]>([]);
  const [status, setStatus] = useState<"processing" | "complete" | "error">("processing");
  const [jobError, setJobError] = useState<string | null>(null);

  useEffect(() => {
    if (!jobId) return;
    const eventSource = new EventSource(`/api/pipeline/${jobId}/stream`);

    eventSource.addEventListener("initial_state", (e) => {
      try {
        const data = JSON.parse(e.data);
        setProducts(data.products || []);
        setStatus(data.status || "processing");
      } catch {}
    });

    eventSource.addEventListener("product_update", (e) => {
      try {
        const data = JSON.parse(e.data);
        setProducts((prev) => {
          const next = [...prev];
          next[data.productIndex] = data.product;
          return next;
        });
      } catch {}
    });

    eventSource.addEventListener("job_complete", () => setStatus("complete"));

    eventSource.addEventListener("job_error", (e) => {
      try {
        const data = JSON.parse(e.data);
        setStatus("error");
        setJobError(data.error);
      } catch {}
    });

    return () => eventSource.close();
  }, [jobId]);

  const completed = products.filter((p) => p.agentStatus === "complete").length;
  const total = products.length;
  const pct = total === 0 ? 0 : Math.round((completed / total) * 100);

  return (
    <Layout>
      {/* Page header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#1C1917] tracking-tight">Pipeline Running</h1>
          <p className="text-[#1C1917]/60 mt-1 flex items-center gap-2 font-medium text-sm">
            Job{" "}
            <code className="bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded text-xs text-amber-800 font-mono">
              {jobId}
            </code>
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-sm font-bold text-[#1C1917] mb-1.5">
              {status === "processing"
                ? `${completed} of ${total} complete`
                : status === "complete"
                ? "All done! 🎉"
                : "Error occurred"}
            </div>
            <div className="w-40 sm:w-56 h-2.5 bg-amber-100 rounded-full overflow-hidden border border-amber-200">
              <div
                className={`h-full transition-all duration-500 rounded-full ${
                  status === "error" ? "bg-red-500" : "bg-amber-500"
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          {status === "complete" && (
            <button
              onClick={() => setLocation(`/results/${jobId}`)}
              className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-5 py-2.5 rounded-full shadow-md shadow-amber-500/20 hover:-translate-y-0.5 transition-all flex items-center gap-2 text-sm"
            >
              View Results <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Job error */}
      {status === "error" && jobError && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-3 text-red-700">
          <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold text-sm">Pipeline Error</div>
            <p className="text-sm mt-0.5 opacity-80">{jobError}</p>
          </div>
        </div>
      )}

      {/* Product grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {products.map((product, idx) => (
          <ProductCard key={idx} product={product} jobId={jobId!} index={idx} />
        ))}
      </div>

      {products.length === 0 && status !== "error" && (
        <div className="flex flex-col items-center justify-center py-24 text-[#1C1917]/50 border-2 border-dashed border-amber-200 rounded-3xl bg-white">
          <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mb-4">
            <Loader2 className="h-8 w-8 animate-spin text-amber-500" />
          </div>
          <p className="font-medium">Initialising pipeline and reading products…</p>
        </div>
      )}
    </Layout>
  );
}

function ProductCard({
  product,
  jobId,
  index,
}: {
  product: ProductResult;
  jobId: string;
  index: number;
}) {
  const isError = product.agentStatus === "error";
  const isComplete = product.agentStatus === "complete";

  return (
    <div className="bg-white border border-amber-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col">
      {/* Card header */}
      <div className="p-5 border-b border-amber-50 flex items-start justify-between">
        <div>
          <h3 className="font-bold text-[#1C1917] truncate max-w-xs" title={product.name}>
            {product.name || `Product Row ${index + 1}`}
          </h3>
          <div className="flex items-center gap-2 mt-1.5">
            <span className="inline-flex items-center rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
              {product.category || "Uncategorised"}
            </span>
          </div>
        </div>

        {isComplete ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700 border border-green-200">
            <CheckCircle2 className="h-3.5 w-3.5" /> Complete
          </span>
        ) : isError ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-700 border border-red-200">
            <AlertTriangle className="h-3.5 w-3.5" /> Error
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700 border border-amber-200">
            <Loader2 className="h-3.5 w-3.5 animate-spin" /> Processing
          </span>
        )}
      </div>

      {/* Agent pipeline progress */}
      <div className="p-5 bg-[#FFFBF5]/50 flex-1">
        <div className="flex items-center justify-between relative mb-4">
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-0.5 bg-amber-100 -z-10" />
          {AGENTS.map((agent) => {
            const isPast = product.currentAgent != null && agent.step < product.currentAgent;
            const isCurrent = product.currentAgent === agent.step;

            let dot =
              "bg-white border-amber-200 text-[#1C1917]/40";
            if (isPast || isComplete) dot = "bg-amber-500 border-amber-500 text-white";
            else if (isCurrent && isError) dot = "bg-red-500 border-red-500 text-white";
            else if (isCurrent) dot = "bg-white border-amber-500 text-amber-600";

            return (
              <div key={agent.step} className="flex flex-col items-center gap-2 bg-[#FFFBF5]/50 px-1">
                <div
                  className={`h-7 w-7 rounded-full border-2 flex items-center justify-center text-xs font-bold shadow-sm ${dot}`}
                >
                  {isPast || isComplete ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : isCurrent && !isError ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    agent.step
                  )}
                </div>
                <span
                  className={`text-[10px] uppercase tracking-wider font-bold ${
                    isCurrent
                      ? "text-amber-700"
                      : isPast || isComplete
                      ? "text-[#1C1917]/70"
                      : "text-[#1C1917]/30"
                  }`}
                >
                  {agent.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Violations preview */}
        {product.violations && product.violations.length > 0 && (
          <div className="mt-4 p-3 bg-red-50 border border-red-100 rounded-xl">
            <div className="flex items-center gap-2 mb-2 text-red-700">
              <ShieldAlert className="h-4 w-4" />
              <span className="text-xs font-bold uppercase tracking-wider">Violations Flagged</span>
            </div>
            <ul className="space-y-1.5">
              {product.violations.slice(0, 2).map((v, i) => (
                <li key={i} className="text-xs text-red-900 flex items-start gap-1.5">
                  <span className="mt-1 block h-1.5 w-1.5 rounded-full bg-red-400 shrink-0" />
                  <span className="line-clamp-1">
                    "{v.flaggedPhrase}" —{" "}
                    <span className="font-semibold">{v.ruleViolated}</span>
                  </span>
                </li>
              ))}
              {product.violations.length > 2 && (
                <li className="text-xs text-red-600 font-semibold pl-3">
                  +{product.violations.length - 2} more…
                </li>
              )}
            </ul>
          </div>
        )}

        {isError && product.error && (
          <div className="mt-4 text-xs text-red-600 p-3 bg-red-50 rounded-xl border border-red-100 font-mono">
            {product.error}
          </div>
        )}
      </div>

      {/* Certificate download */}
      {product.certificateReady && (
        <div className="border-t border-amber-50 p-3 bg-white flex justify-end">
          <a
            href={`/api/pipeline/${jobId}/certificate/${index}`}
            download
            className="text-xs font-bold text-amber-700 hover:text-amber-900 flex items-center gap-1.5 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-3 py-1.5 rounded-full transition-colors"
          >
            <FileBadge className="h-4 w-4" />
            Download Certificate
          </a>
        </div>
      )}
    </div>
  );
}
