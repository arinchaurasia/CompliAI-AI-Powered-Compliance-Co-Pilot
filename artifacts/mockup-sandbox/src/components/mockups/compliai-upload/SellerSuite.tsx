import React from "react";
import { 
  ShieldCheck, 
  ArrowRight, 
  UploadCloud, 
  PenTool, 
  Search, 
  Wrench, 
  Languages,
  CheckCircle2
} from "lucide-react";

export default function SellerSuite() {
  return (
    <div className="min-h-screen bg-[#FFFBF5] text-[#1C1917] font-sans flex flex-col selection:bg-amber-200">
      {/* Header */}
      <header className="border-b border-amber-100 bg-[#FFFBF5]/90 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-amber-500 text-white p-1.5 rounded-lg shadow-sm shadow-amber-500/20">
              <ShieldCheck className="w-5 h-5" strokeWidth={2.5} />
            </div>
            <span className="text-xl font-bold tracking-tight text-[#1C1917]">
              Compli<span className="text-amber-600">AI</span>
            </span>
          </div>
          <div className="text-sm font-medium text-amber-800/80 bg-amber-100/50 px-4 py-1.5 rounded-full border border-amber-200/50 hidden sm:block">
            ASCI-Compliant Copy. In Minutes.
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-12 flex flex-col items-center">
        
        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto mt-6 mb-12">
          <h1 className="text-4xl md:text-[3.25rem] font-extrabold tracking-tight text-[#1C1917] mb-6 leading-[1.15]">
            Make Your Product Copy Compliant — <span className="text-amber-600 relative inline-block">
              Automatically
              <svg className="absolute w-full h-3 -bottom-1 left-0 text-amber-200/80" viewBox="0 0 100 10" preserveAspectRatio="none">
                <path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="4" fill="transparent" />
              </svg>
            </span>
          </h1>
          <p className="text-lg md:text-xl text-[#1C1917]/70 leading-relaxed max-w-2xl mx-auto font-medium">
            Upload your raw product catalog. Our AI pipeline generates, audits, fixes, and translates your copy so it's ready to sell — zero legal headaches.
          </p>
        </div>

        {/* 3-Step Explainer */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-center w-full mb-16 relative">
          {/* Step 1 */}
          <div className="flex items-center gap-4 bg-white px-6 py-4 rounded-2xl shadow-sm border border-amber-100 w-full md:w-64 z-10 hover:border-amber-300 transition-colors">
            <div className="bg-amber-100 text-amber-700 w-10 h-10 rounded-full flex items-center justify-center font-bold shrink-0">1</div>
            <div className="text-left">
              <div className="font-bold text-sm text-[#1C1917]">Upload CSV</div>
              <div className="text-xs text-[#1C1917]/60 font-medium">Your raw product details</div>
            </div>
          </div>
          
          <ArrowRight className="hidden md:block w-5 h-5 text-amber-300 shrink-0" />
          <ArrowRight className="md:hidden w-5 h-5 text-amber-300 shrink-0 rotate-90" />
          
          {/* Step 2 */}
          <div className="flex items-center gap-4 bg-white px-6 py-4 rounded-2xl shadow-sm border border-amber-100 w-full md:w-64 z-10 hover:border-amber-300 transition-colors">
            <div className="bg-amber-100 text-amber-700 w-10 h-10 rounded-full flex items-center justify-center font-bold shrink-0">2</div>
            <div className="text-left">
              <div className="font-bold text-sm text-[#1C1917]">AI Pipeline Runs</div>
              <div className="text-xs text-[#1C1917]/60 font-medium">Generating & checking</div>
            </div>
          </div>
          
          <ArrowRight className="hidden md:block w-5 h-5 text-amber-300 shrink-0" />
          <ArrowRight className="md:hidden w-5 h-5 text-amber-300 shrink-0 rotate-90" />

          {/* Step 3 */}
          <div className="flex items-center gap-4 bg-white px-6 py-4 rounded-2xl shadow-sm border border-amber-100 w-full md:w-64 z-10 hover:border-amber-300 transition-colors">
            <div className="bg-amber-100 text-amber-700 w-10 h-10 rounded-full flex items-center justify-center font-bold shrink-0">3</div>
            <div className="text-left">
              <div className="font-bold text-sm text-[#1C1917]">Get Certificate</div>
              <div className="text-xs text-[#1C1917]/60 font-medium">Ready to publish</div>
            </div>
          </div>
        </div>

        {/* Main Upload Card */}
        <div className="w-full max-w-2xl bg-white rounded-[2rem] shadow-xl shadow-amber-900/5 border border-amber-100/60 p-8 md:p-12 mb-24 text-center relative overflow-hidden">
          {/* Soft decorative glow behind */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-40 bg-amber-50 rounded-full blur-3xl opacity-80 pointer-events-none"></div>
          
          <div className="relative z-10">
            <div className="border-2 border-dashed border-amber-300 bg-[#FFFBF5]/60 rounded-3xl p-12 hover:bg-amber-50/80 hover:border-amber-400 transition-all cursor-pointer group flex flex-col items-center justify-center gap-5">
              <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center group-hover:scale-110 group-hover:bg-amber-200 transition-all duration-300">
                <UploadCloud className="w-10 h-10 text-amber-600" />
              </div>
              <div>
                <h3 className="text-2xl font-bold mb-2 text-[#1C1917]">Drag your product CSV here</h3>
                <p className="text-[#1C1917]/60 font-medium">or click to browse files from your computer</p>
              </div>
            </div>
            
            <div className="mt-10 flex flex-col items-center gap-5">
              <button className="bg-amber-500 hover:bg-amber-600 text-white text-lg font-bold py-4 px-10 rounded-full shadow-lg shadow-amber-500/25 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-amber-500/30 flex items-center gap-3 w-full sm:w-auto justify-center">
                Run Compliance Pipeline <ArrowRight className="w-5 h-5" />
              </button>
              <a href="#" className="text-sm font-semibold text-amber-700 hover:text-amber-900 underline decoration-amber-300 underline-offset-4 transition-colors">
                Need help? Download a sample CSV
              </a>
            </div>
          </div>
        </div>

        {/* What's in the Pipeline Section */}
        <div className="w-full max-w-4xl mb-8">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-3 text-[#1C1917]">What's in the pipeline?</h2>
            <p className="text-[#1C1917]/60 font-medium text-lg">Our 4 specialized AI agents work together to prepare your products.</p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Generator */}
            <div className="bg-white p-6 rounded-2xl border border-amber-100 shadow-sm hover:shadow-md transition-all hover:-translate-y-1">
              <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-5 border border-blue-100">
                <PenTool className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-lg mb-2 text-[#1C1917]">1. The Generator</h4>
              <p className="text-sm text-[#1C1917]/70 font-medium leading-relaxed">
                Writes your product copy in persuasive, high-converting marketing language.
              </p>
            </div>
            
            {/* Auditor */}
            <div className="bg-white p-6 rounded-2xl border border-amber-100 shadow-sm hover:shadow-md transition-all hover:-translate-y-1">
              <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center mb-5 border border-purple-100">
                <Search className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-lg mb-2 text-[#1C1917]">2. The Auditor</h4>
              <p className="text-sm text-[#1C1917]/70 font-medium leading-relaxed">
                Scans every word against the latest ASCI guidelines for any compliance risks.
              </p>
            </div>
            
            {/* Corrector */}
            <div className="bg-white p-6 rounded-2xl border border-amber-100 shadow-sm hover:shadow-md transition-all hover:-translate-y-1">
              <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center mb-5 border border-amber-100">
                <Wrench className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-lg mb-2 text-[#1C1917]">3. The Corrector</h4>
              <p className="text-sm text-[#1C1917]/70 font-medium leading-relaxed">
                Automatically rewrites any risky claims while keeping the marketing punch.
              </p>
            </div>
            
            {/* Localiser */}
            <div className="bg-white p-6 rounded-2xl border border-amber-100 shadow-sm hover:shadow-md transition-all hover:-translate-y-1">
              <div className="w-12 h-12 bg-green-50 text-green-600 rounded-xl flex items-center justify-center mb-5 border border-green-100">
                <Languages className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-lg mb-2 text-[#1C1917]">4. Hindi Localiser</h4>
              <p className="text-sm text-[#1C1917]/70 font-medium leading-relaxed">
                Translates your compliant copy into natural-sounding Hindi for wider reach.
              </p>
            </div>
          </div>
        </div>

      </main>

      {/* Footer */}
      <footer className="w-full border-t border-amber-200/60 bg-[#FFFBF5] mt-auto">
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 bg-green-50 text-green-800 px-4 py-2 rounded-full border border-green-200/60 font-semibold text-sm">
            <CheckCircle2 className="w-4 h-4 text-green-600" />
            Compliant with ASCI Guidelines 2024
          </div>
          <div className="flex items-center gap-1.5 text-sm font-semibold text-[#1C1917]/50">
            Powered by 
            <span className="text-[#1C1917]/80 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent ml-1">
              Gemini AI
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
