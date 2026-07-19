import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { Layout } from "@/components/layout";
import {
  UploadCloud,
  FileSpreadsheet,
  Loader2,
  AlertCircle,
  ArrowRight,
  PenTool,
  Search,
  Wrench,
  Languages,
  FileText,
} from "lucide-react";

const AGENTS = [
  {
    icon: PenTool,
    label: "1. The Generator",
    desc: "Writes your product copy in persuasive, high-converting marketing language.",
    iconBg: "bg-blue-50 text-blue-600 border-blue-100",
  },
  {
    icon: Search,
    label: "2. The Auditor",
    desc: "Scans every word against the latest ASCI guidelines for any compliance risks.",
    iconBg: "bg-purple-50 text-purple-600 border-purple-100",
  },
  {
    icon: Wrench,
    label: "3. The Corrector",
    desc: "Automatically rewrites any risky claims while keeping the marketing punch.",
    iconBg: "bg-amber-50 text-amber-600 border-amber-100",
  },
  {
    icon: Languages,
    label: "4. Hindi Localiser",
    desc: "Translates your compliant copy into natural-sounding Hindi for wider reach.",
    iconBg: "bg-green-50 text-green-600 border-green-100",
  },
];

export default function UploadPage() {
  const [, setLocation] = useLocation();
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) {
      const f = e.dataTransfer.files[0];
      if (f.type === "text/csv" || f.name.endsWith(".csv")) {
        setFile(f);
        setError(null);
      } else {
        setError("Please upload a valid CSV file.");
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/pipeline/start", { method: "POST", body: formData });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "Failed to start pipeline");
      }
      const { jobId } = await res.json();
      setLocation(`/pipeline/${jobId}`);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
      setUploading(false);
    }
  };

  return (
    <Layout>
      {/* Hero */}
      <div className="text-center max-w-3xl mx-auto mt-4 mb-10">
        <h1 className="text-4xl md:text-[3rem] font-extrabold tracking-tight text-[#1C1917] mb-5 leading-[1.15]">
          Make Your Product Copy Compliant —{" "}
          <span className="text-amber-600 relative inline-block">
            Automatically
            <svg
              className="absolute w-full h-3 -bottom-1 left-0 text-amber-200"
              viewBox="0 0 100 10"
              preserveAspectRatio="none"
            >
              <path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="4" fill="transparent" />
            </svg>
          </span>
        </h1>
        <p className="text-lg text-[#1C1917]/70 leading-relaxed max-w-2xl mx-auto font-medium">
          Upload your raw product catalog. Our AI pipeline generates, audits, fixes, and translates
          your copy so it's ready to sell — zero legal headaches.
        </p>
      </div>

      {/* 3-step explainer */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-center w-full max-w-3xl mx-auto mb-12">
        {[
          { n: "1", title: "Upload CSV", sub: "Your raw product details" },
          { n: "2", title: "AI Pipeline Runs", sub: "Generating & checking" },
          { n: "3", title: "Get Certificate", sub: "Ready to publish" },
        ].map((step, i) => (
          <div key={step.n} className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
            <div className="flex items-center gap-4 bg-white px-6 py-4 rounded-2xl shadow-sm border border-amber-100 w-full md:w-56 hover:border-amber-300 transition-colors">
              <div className="bg-amber-100 text-amber-700 w-10 h-10 rounded-full flex items-center justify-center font-bold shrink-0">
                {step.n}
              </div>
              <div className="text-left">
                <div className="font-bold text-sm text-[#1C1917]">{step.title}</div>
                <div className="text-xs text-[#1C1917]/60 font-medium">{step.sub}</div>
              </div>
            </div>
            {i < 2 && (
              <ArrowRight className="w-5 h-5 text-amber-300 shrink-0 rotate-90 md:rotate-0" />
            )}
          </div>
        ))}
      </div>

      {/* Upload card */}
      <div className="w-full max-w-2xl mx-auto bg-white rounded-[2rem] shadow-xl shadow-amber-900/5 border border-amber-100/60 p-8 md:p-12 mb-16 relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-40 bg-amber-50 rounded-full blur-3xl opacity-80 pointer-events-none" />

        <div className="relative z-10">
          {/* Drop zone */}
          <div
            className={`border-2 border-dashed rounded-3xl p-10 flex flex-col items-center justify-center gap-5 cursor-pointer transition-all ${
              dragActive
                ? "border-amber-500 bg-amber-50"
                : file
                ? "border-amber-300 bg-amber-50/40"
                : "border-amber-300 bg-[#FFFBF5]/60 hover:bg-amber-50/80 hover:border-amber-400"
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => !file && inputRef.current?.click()}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".csv,text/csv,application/vnd.ms-excel,application/csv,text/x-csv,application/x-csv,text/comma-separated-values,text/x-comma-separated-values"
              onChange={handleChange}
              className="hidden"
            />

            {file ? (
              <>
                <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center">
                  <FileSpreadsheet className="w-10 h-10 text-amber-600" />
                </div>
                <div className="text-center">
                  <h3 className="text-xl font-bold text-[#1C1917] mb-1">{file.name}</h3>
                  <p className="text-sm text-[#1C1917]/60 font-medium">
                    {(file.size / 1024).toFixed(1)} KB · Ready to process
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  <UploadCloud className="w-10 h-10 text-amber-600" />
                </div>
                <div className="text-center">
                  <h3 className="text-2xl font-bold text-[#1C1917] mb-1">Drag your product CSV here</h3>
                  <p className="text-[#1C1917]/60 font-medium">or click to browse files from your computer</p>
                </div>
              </>
            )}
          </div>

          {/* Error */}
          {error && (
            <div className="mt-5 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 text-red-700">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
              <div className="text-sm font-medium">{error}</div>
            </div>
          )}

          {/* Actions */}
          <div className="mt-8 flex flex-col items-center gap-4">
            {file ? (
              <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                <button
                  onClick={() => setFile(null)}
                  className="px-6 py-3 bg-white border border-amber-200 rounded-full text-sm font-bold text-[#1C1917]/70 hover:bg-amber-50 transition-colors"
                >
                  Remove
                </button>
                <button
                  onClick={handleUpload}
                  disabled={uploading}
                  className="bg-amber-500 hover:bg-amber-600 disabled:opacity-70 disabled:cursor-not-allowed text-white text-base font-bold py-3 px-8 rounded-full shadow-lg shadow-amber-500/25 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-amber-500/30 flex items-center gap-2 justify-center"
                >
                  {uploading && <Loader2 className="h-4 w-4 animate-spin" />}
                  {uploading ? "Starting Pipeline..." : "Run Compliance Pipeline"}
                  {!uploading && <ArrowRight className="w-4 h-4" />}
                </button>
              </div>
            ) : (
              <button
                onClick={() => inputRef.current?.click()}
                className="bg-amber-500 hover:bg-amber-600 text-white text-base font-bold py-3 px-8 rounded-full shadow-lg shadow-amber-500/25 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-amber-500/30 flex items-center gap-2"
              >
                Select Your CSV <ArrowRight className="w-4 h-4" />
              </button>
            )}
            <a
              href="/api/pipeline/sample-csv"
              download
              className="text-sm font-semibold text-amber-700 hover:text-amber-900 underline decoration-amber-300 underline-offset-4 transition-colors flex items-center gap-1.5"
            >
              <FileText className="w-4 h-4" />
              Need help? Download a sample CSV
            </a>
          </div>
        </div>
      </div>

      {/* Pipeline agents */}
      <div className="w-full max-w-4xl mx-auto mb-4">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-[#1C1917] mb-2">What's in the pipeline?</h2>
          <p className="text-[#1C1917]/60 font-medium">
            Our 4 specialised AI agents work together to prepare your products.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {AGENTS.map(({ icon: Icon, label, desc, iconBg }) => (
            <div
              key={label}
              className="bg-white p-6 rounded-2xl border border-amber-100 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all"
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 border ${iconBg}`}>
                <Icon className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-base mb-2 text-[#1C1917]">{label}</h4>
              <p className="text-sm text-[#1C1917]/70 font-medium leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
