import { useState } from "react";
import { useParams, Link } from "wouter";
import { useGetPipelineStatus, getGetPipelineStatusQueryKey } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { ProductResult } from "@/types";
import {
  FileBadge,
  ArrowLeft,
  CheckCircle2,
  ShieldAlert,
  AlertTriangle,
  Layers,
  Loader2,
} from "lucide-react";

export default function ResultsPage() {
  const params = useParams();
  const jobId = params.jobId!;
  const { data: job, isLoading, error } = useGetPipelineStatus(jobId, {
    query: { enabled: !!jobId, queryKey: getGetPipelineStatusQueryKey(jobId) },
  });
  const [activeTab, setActiveTab] = useState(0);

  if (isLoading) {
    return (
      <Layout>
        <div className="flex-1 flex items-center justify-center py-24">
          <div className="flex flex-col items-center gap-4 text-[#1C1917]/50">
            <div className="w-14 h-14 bg-amber-100 rounded-full flex items-center justify-center">
              <Loader2 className="h-7 w-7 animate-spin text-amber-500" />
            </div>
            <p className="font-medium">Loading results…</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (error || !job) {
    return (
      <Layout>
        <div className="p-4 bg-red-50 text-red-700 rounded-2xl border border-red-200 flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          Failed to load results for job: {jobId}
        </div>
      </Layout>
    );
  }

  const activeProduct = job.products[activeTab];

  return (
    <Layout>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-700 hover:text-amber-900 mb-3 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> New Pipeline
          </Link>
          <h1 className="text-2xl font-extrabold text-[#1C1917] tracking-tight">Compliance Results</h1>
        </div>

        {job.status !== "complete" ? (
          <div className="px-4 py-2 bg-amber-50 text-amber-800 text-sm font-bold rounded-full border border-amber-200 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
            Pipeline still processing
          </div>
        ) : (
          <a
            href={`/api/pipeline/${jobId}/report`}
            download
            className="px-5 py-2.5 bg-[#1C1917] hover:bg-black text-white text-sm font-bold rounded-full flex items-center gap-2 transition-transform hover:-translate-y-0.5 shadow-md shadow-black/10"
          >
            <Layers className="h-4 w-4" />
            Download Batch Report
          </a>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Product sidebar */}
        <div className="w-full lg:w-72 shrink-0">
          <div className="bg-white border border-amber-100 rounded-2xl overflow-hidden shadow-sm">
            <div className="bg-amber-50 px-4 py-3 border-b border-amber-100 flex items-center gap-2 text-sm font-bold text-[#1C1917]">
              <Layers className="h-4 w-4 text-amber-600" />
              Products ({job.products.length})
            </div>
            <div className="flex flex-row lg:flex-col overflow-x-auto lg:overflow-x-visible max-h-[55vh] overflow-y-auto">
              {job.products.map((product, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveTab(idx)}
                  className={`w-full flex-shrink-0 lg:flex-shrink p-4 text-left border-b border-amber-50 last:border-0 transition-colors flex flex-col gap-1.5 border-l-4 ${
                    activeTab === idx
                      ? "bg-amber-50 border-l-amber-500"
                      : "hover:bg-[#FFFBF5] border-l-transparent"
                  }`}
                >
                  <div className="font-bold text-sm text-[#1C1917] truncate pr-2">
                    {product.name || `Product ${idx + 1}`}
                  </div>
                  <div className="flex items-center gap-2">
                    {product.violations.length > 0 ? (
                      <span className="text-[10px] font-bold uppercase tracking-wider text-red-700 bg-red-50 border border-red-200 px-1.5 py-0.5 rounded-full">
                        {product.violations.length} Flags
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold uppercase tracking-wider text-green-700 bg-green-50 border border-green-200 px-1.5 py-0.5 rounded-full">
                        Clean
                      </span>
                    )}
                    {product.agentStatus === "error" && (
                      <span className="text-[10px] font-bold uppercase tracking-wider text-red-700 bg-red-50 border border-red-200 px-1.5 py-0.5 rounded-full">
                        Error
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Detail panel */}
        <div className="flex-1 min-w-0">
          {activeProduct ? (
            <ProductDetail product={activeProduct} jobId={jobId} index={activeTab} />
          ) : (
            <div className="h-full flex items-center justify-center p-12 bg-white border border-amber-100 rounded-2xl">
              <span className="text-[#1C1917]/40 font-medium">Select a product to view results</span>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

function ProductDetail({
  product,
  jobId,
  index,
}: {
  product: ProductResult;
  jobId: string;
  index: number;
}) {
  const [view, setView] = useState<"final" | "diff">("diff");

  return (
    <div className="bg-white border border-amber-100 rounded-2xl shadow-sm overflow-hidden flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-amber-50">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-[#1C1917]">{product.name}</h2>
            <div className="flex items-center gap-3 mt-2 text-sm text-[#1C1917]/60 font-medium">
              <span className="px-2.5 py-0.5 bg-amber-50 border border-amber-200 rounded-full text-xs font-bold text-amber-800">
                {product.category}
              </span>
              <span>
                Target:{" "}
                <span className="font-bold text-[#1C1917]">{product.targetMarket}</span>
              </span>
            </div>
          </div>

          {product.certificateReady && (
            <a
              href={`/api/pipeline/${jobId}/certificate/${index}`}
              download
              className="shrink-0 bg-amber-500 hover:bg-amber-600 text-white font-bold px-5 py-2.5 rounded-full shadow-md shadow-amber-500/20 hover:-translate-y-0.5 transition-all flex items-center gap-2 text-sm"
            >
              <FileBadge className="h-4 w-4" />
              Download ASCI Certificate
            </a>
          )}
        </div>
      </div>

      {/* Tab bar */}
      <div className="bg-amber-50/40 border-b border-amber-100 px-2 flex gap-1 overflow-x-auto">
        <TabButton active={view === "diff"} onClick={() => setView("diff")}>
          Compliance Diff
        </TabButton>
        <TabButton active={view === "final"} onClick={() => setView("final")}>
          Final Copy
        </TabButton>
      </div>

      {/* Content */}
      <div className="p-6 bg-white min-h-[400px]">
        {product.agentStatus === "error" ? (
          <div className="p-4 bg-red-50 text-red-700 rounded-2xl border border-red-200 flex flex-col gap-2">
            <div className="flex items-center gap-2 font-bold">
              <AlertTriangle className="h-5 w-5" /> Pipeline failed for this product
            </div>
            <p className="text-sm font-mono bg-white/60 p-3 rounded-xl">{product.error}</p>
          </div>
        ) : (
          <>
            {view === "diff" && <ComplianceDiffView product={product} />}
            {view === "final" && (
              <div className="whitespace-pre-wrap font-sans text-[#1C1917]/80 leading-relaxed bg-amber-50/50 p-6 rounded-2xl border border-amber-100 text-sm">
                {product.finalCopy || "Not generated yet."}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-3 text-sm font-bold border-b-2 transition-colors whitespace-nowrap ${
        active
          ? "border-amber-500 text-amber-700 bg-white"
          : "border-transparent text-[#1C1917]/50 hover:text-[#1C1917] hover:bg-amber-50/60"
      }`}
    >
      {children}
    </button>
  );
}

function ComplianceDiffView({ product }: { product: ProductResult }) {
  if (!product.generatedCopy) {
    return (
      <div className="text-[#1C1917]/40 italic font-medium">No initial copy available to diff.</div>
    );
  }

  const noViolations = product.violations.length === 0;

  if (noViolations) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="h-20 w-20 bg-green-100 rounded-full flex items-center justify-center mb-5">
          <CheckCircle2 className="h-10 w-10 text-green-600" />
        </div>
        <h3 className="text-xl font-extrabold text-[#1C1917]">No violations found</h3>
        <p className="text-[#1C1917]/60 font-medium mt-1">
          The original generated copy was fully compliant with ASCI guidelines.
        </p>
        <div className="w-full mt-8 text-left bg-amber-50/50 p-6 rounded-2xl border border-amber-100 whitespace-pre-wrap text-sm text-[#1C1917]/80">
          {product.finalCopy}
        </div>
      </div>
    );
  }

  const originalText = [
    product.generatedCopy.productTitle,
    product.generatedCopy.productDescription,
    product.generatedCopy.metaTags.join(", "),
    product.generatedCopy.socialCaption,
  ]
    .filter(Boolean)
    .join("\n\n");

  return (
    <div className="space-y-6">
      {/* Violations list */}
      <div className="bg-red-50 border border-red-100 rounded-2xl p-5">
        <h4 className="flex items-center gap-2 text-red-800 font-extrabold mb-4">
          <ShieldAlert className="h-5 w-5" /> Flagged ASCI Violations
        </h4>
        <div className="space-y-3">
          {product.violations.map((v, i) => (
            <div
              key={i}
              className="flex flex-col sm:flex-row sm:items-start gap-3 bg-white p-4 rounded-xl border border-red-100 shadow-sm"
            >
              <div className="bg-red-100 text-red-800 px-2.5 py-1 rounded-lg text-xs font-bold font-mono whitespace-nowrap mt-0.5">
                "{v.flaggedPhrase}"
              </div>
              <div className="text-sm">
                <div className="font-extrabold text-[#1C1917]">{v.ruleViolated}</div>
                <div className="text-[#1C1917]/60 mt-0.5 leading-snug font-medium">{v.reason}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Before / After */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="flex flex-col rounded-2xl overflow-hidden border border-red-200">
          <div className="bg-red-50 px-4 py-3 border-b border-red-200 font-extrabold text-red-800 text-sm flex items-center justify-between">
            Original Copy
            <span className="text-[10px] uppercase tracking-widest bg-red-200 text-red-900 px-2 py-0.5 rounded-full font-bold">
              Flagged
            </span>
          </div>
          <div className="p-5 bg-white flex-1 text-sm text-[#1C1917]/80 leading-relaxed overflow-auto max-h-[500px]">
            <HighlightedText
              text={originalText}
              phrases={product.violations.map((v) => v.flaggedPhrase)}
            />
          </div>
        </div>

        <div className="flex flex-col rounded-2xl overflow-hidden border border-green-200">
          <div className="bg-green-50 px-4 py-3 border-b border-green-200 font-extrabold text-green-800 text-sm flex items-center justify-between">
            Corrected Final Copy
            <span className="text-[10px] uppercase tracking-widest bg-green-200 text-green-900 px-2 py-0.5 rounded-full font-bold">
              Compliant
            </span>
          </div>
          <div className="p-5 bg-white flex-1 text-sm text-[#1C1917]/80 leading-relaxed whitespace-pre-wrap overflow-auto max-h-[500px]">
            {product.finalCopy || "Processing correction…"}
          </div>
        </div>
      </div>
    </div>
  );
}

function HighlightedText({ text, phrases }: { text: string; phrases: string[] }) {
  if (!text) return null;
  if (!phrases.length) return <div className="whitespace-pre-wrap">{text}</div>;

  const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${phrases.map(esc).join("|")})`, "gi");
  const parts = text.split(regex);

  return (
    <div className="whitespace-pre-wrap">
      {parts.map((part, i) => {
        const isMatch = phrases.some((p) => p.toLowerCase() === part.toLowerCase());
        return isMatch ? (
          <del
            key={i}
            className="text-red-700 bg-red-100 decoration-red-400 font-bold px-1 rounded not-italic"
            title="Flagged violation"
          >
            {part}
          </del>
        ) : (
          <span key={i}>{part}</span>
        );
      })}
    </div>
  );
}
