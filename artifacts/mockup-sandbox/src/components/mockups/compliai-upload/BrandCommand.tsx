import React from 'react';
import { 
  UploadCloud, 
  FileDown, 
  Upload, 
  Activity, 
  ShieldCheck, 
  Layers, 
  FileCheck, 
  Globe, 
  FileText, 
  Terminal, 
  ArrowRight 
} from 'lucide-react';

export default function BrandCommand() {
  return (
    <div className="dark min-h-screen bg-[#0F172A] text-[#E2E8F0] font-sans antialiased selection:bg-indigo-500/30">
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
        .font-sans { font-family: 'Inter', sans-serif; }
        .font-mono { font-family: 'JetBrains Mono', monospace; }
      `}} />

      {/* Navigation */}
      <nav className="border-b border-slate-800 bg-[#0F172A]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="text-xl font-bold tracking-tight text-white flex items-center">
              CompliAI<span className="text-[#818CF8] ml-0.5">.</span>
            </div>
            <div className="h-4 w-px bg-slate-800 mx-2" />
            <div className="flex items-center gap-2 px-2.5 py-1 rounded-md bg-indigo-500/10 border border-indigo-500/20 text-[#818CF8] text-xs font-medium tracking-wide uppercase">
              <Activity className="w-3.5 h-3.5" />
              ASCI Engine v1.0
            </div>
          </div>
          <div className="flex items-center gap-6 text-sm font-medium text-slate-400">
            <a href="#" className="hover:text-white transition-colors">API Docs</a>
            <a href="#" className="hover:text-white transition-colors">History</a>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-16 space-y-24">
        {/* Hero Section */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-8">
            <h1 className="text-5xl lg:text-6xl font-bold text-white tracking-tight leading-[1.1]">
              Automate Your <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#818CF8] to-[#6366F1]">ASCI Compliance.</span>
            </h1>
            <p className="text-lg text-slate-400 leading-relaxed max-w-xl">
              Execute our 4-agent AI pipeline to instantly generate compliant catalog copy, audit against ASCI guidelines, and produce Hindi localisations. Scale your storefront securely without compliance bottlenecks.
            </p>
            <div className="flex items-center gap-4">
              <button className="bg-[#6366F1] hover:bg-[#818CF8] text-white px-6 py-3.5 rounded-lg font-medium transition-all shadow-lg shadow-indigo-500/20 flex items-center gap-2">
                <UploadCloud className="w-5 h-5" />
                Upload Product CSV
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative">
            <div className="absolute -inset-1 bg-gradient-to-br from-indigo-500/20 to-emerald-500/20 rounded-xl blur-xl opacity-50" />
            <div className="relative rounded-xl bg-[#0B1120] border border-slate-800 shadow-2xl overflow-hidden font-mono text-sm">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-[#151D2C]">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-slate-700" />
                  <div className="w-3 h-3 rounded-full bg-slate-700" />
                  <div className="w-3 h-3 rounded-full bg-slate-700" />
                </div>
                <span className="text-xs text-slate-500 font-sans font-medium">compliai-pipeline.log</span>
              </div>
              <div className="p-5 space-y-2.5 text-slate-400 text-xs">
                <div className="flex gap-3"><span className="text-slate-600">14:02:01</span><span className="text-[#818CF8] w-14">[INIT]</span> <span className="text-slate-300">Parsing catalog_v3.csv (245 rows)</span></div>
                <div className="flex gap-3"><span className="text-[#34D399] w-14 ml-[60px]">[GEN]</span>  <span className="text-slate-300">Copy generated for batch #1</span></div>
                <div className="flex gap-3"><span className="text-slate-600">14:02:04</span><span className="text-amber-400 w-14">[AUDIT]</span><span className="text-slate-300">Flagged 2 claims in row 12</span></div>
                <div className="flex gap-3"><span className="text-slate-600">14:02:05</span><span className="text-[#818CF8] w-14">[CORR]</span> <span className="text-slate-300">Rewriting claims to meet ASCI rules</span></div>
                <div className="flex gap-3"><span className="text-slate-600">14:02:06</span><span className="text-[#34D399] w-14">[AUDIT]</span><span className="text-slate-300">Clearance granted for batch #1</span></div>
                <div className="flex gap-3"><span className="text-[#818CF8] w-14 ml-[60px]">[LOC]</span>  <span className="text-slate-300">Hindi localisation complete</span></div>
                <div className="flex gap-3 pt-2 border-t border-slate-800/50 mt-2"><span className="text-slate-600">14:02:10</span><span className="text-[#34D399] w-14">[CERT]</span> <span className="text-white">Generated 245 compliance certificates</span></div>
                <div className="flex gap-3 animate-pulse"><span className="text-slate-600">14:02:11</span><span className="text-slate-500">_</span></div>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Strip */}
        <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { label: "4 AI Agents", icon: Layers, desc: "Parallel processing" },
            { label: "ASCI Rule Compliance", icon: ShieldCheck, desc: "Deterministic audit" },
            { label: "PDF Certificate Per Product", icon: FileCheck, desc: "Verifiable proof" },
            { label: "Hindi Localisation", icon: Globe, desc: "Native translation" },
          ].map((stat, i) => (
            <div key={i} className="bg-[#1E293B] border border-slate-700/50 rounded-xl p-5 flex flex-col gap-3 transition-colors hover:border-slate-600">
              <stat.icon className="w-5 h-5 text-[#818CF8]" />
              <div>
                <div className="font-semibold text-white text-sm">{stat.label}</div>
                <div className="text-xs text-slate-400 mt-0.5">{stat.desc}</div>
              </div>
            </div>
          ))}
        </section>

        {/* Upload Zone */}
        <section>
          <div className="bg-[#1E293B]/50 border border-slate-700/50 rounded-2xl p-12 flex flex-col items-center justify-center text-center border-dashed group hover:bg-[#1E293B] hover:border-[#6366F1]/50 transition-all cursor-pointer relative overflow-hidden">
            <div className="absolute inset-0 bg-[#6366F1]/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="w-16 h-16 rounded-2xl bg-[#0F172A] border border-slate-800 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-xl">
              <Upload className="w-8 h-8 text-[#818CF8]" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Drop your CSV or click to upload</h3>
            <p className="text-slate-400 mb-8 max-w-sm text-sm">
              Upload up to 10,000 products per batch. We process around 100 products per minute.
            </p>
            <button className="bg-[#6366F1] hover:bg-[#818CF8] text-white px-8 py-3 rounded-lg font-medium transition-all shadow-lg relative z-10 text-sm">
              Select File
            </button>
            <button className="mt-6 text-sm text-slate-500 hover:text-[#818CF8] transition-colors flex items-center gap-1.5 z-10 relative">
              <FileDown className="w-4 h-4" />
              Download sample.csv
            </button>
          </div>
        </section>

        {/* Pipeline Architecture */}
        <section className="pb-16">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-lg font-semibold text-white">Pipeline Architecture</h2>
            <div className="text-xs text-slate-500 font-mono bg-slate-800/50 px-2 py-1 rounded">v1.0.4-stable</div>
          </div>
          <div className="flex flex-col md:flex-row items-center gap-3 justify-between">
            {[
              { name: "Generator", role: "Drafts initial copy", icon: FileText },
              { name: "Auditor", role: "Flags ASCI claims", icon: ShieldCheck },
              { name: "Corrector", role: "Rewrites rules", icon: Terminal },
              { name: "Localiser", role: "Hindi translation", icon: Globe },
            ].map((node, i, arr) => (
              <React.Fragment key={i}>
                <div className="flex-1 w-full bg-[#1E293B] border border-slate-700/50 rounded-xl p-4 flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-[#0F172A] border border-slate-700 flex items-center justify-center shrink-0">
                    <node.icon className="w-5 h-5 text-[#818CF8]" />
                  </div>
                  <div>
                    <div className="font-semibold text-white text-sm">{node.name}</div>
                    <div className="text-xs text-slate-400 mt-1">{node.role}</div>
                  </div>
                </div>
                {i < arr.length - 1 && (
                  <div className="text-slate-600 hidden md:flex shrink-0">
                    <ArrowRight className="w-5 h-5" />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
