import React from "react";
import { 
  UploadCloud, 
  Star, 
  CheckCircle2, 
  FileText, 
  Languages, 
  ShieldCheck, 
  ArrowRight,
  Download
} from "lucide-react";

export default function IndiaFirst() {
  return (
    <div className="min-h-screen bg-[#F8F7FF] font-sans selection:bg-[#FF6B35] selection:text-white">
      {/* Google Font Injection for Poppins */}
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap');
        .font-poppins { font-family: 'Poppins', sans-serif; }
      `}} />

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-[#312E81] via-[#4338CA] to-[#6B21A8] text-white pt-24 pb-32 px-6 overflow-hidden">
        {/* Abstract Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-white opacity-5 rounded-full blur-3xl"></div>
          <div className="absolute bottom-[-10%] left-[-10%] w-[40rem] h-[40rem] bg-[#FF6B35] opacity-[0.08] rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-5xl mx-auto relative z-10 flex flex-col items-center text-center">
          
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-4 py-1.5 mb-8 shadow-xl shadow-black/10">
            <Star className="w-4 h-4 text-[#F59E0B] fill-[#F59E0B]" />
            <span className="text-sm font-poppins font-medium tracking-wide">Built for Indian Brands</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-poppins font-extrabold tracking-tight mb-6 leading-[1.15]">
            India ka ASCI Compliance,<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF6B35] to-[#F59E0B]">
              Ab Automatic
            </span>
          </h1>

          <p className="text-lg md:text-xl text-indigo-100 max-w-2xl mx-auto mb-10 font-medium leading-relaxed">
            Upload your product catalog. Our 4-agent AI generates compliant copy, fixes violations, and localises to Hindi — automatically.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
            <button className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-[#FF6B35] to-[#F59E0B] hover:from-[#e85d2c] hover:to-[#df8f09] text-white rounded-xl font-poppins font-bold text-lg shadow-lg shadow-[#FF6B35]/30 transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2">
              Upload Your Catalog <ArrowRight className="w-5 h-5" />
            </button>
            <button className="w-full sm:w-auto px-8 py-4 bg-transparent border-2 border-white/30 hover:border-white/60 hover:bg-white/5 text-white rounded-xl font-poppins font-bold text-lg transition-all flex items-center justify-center gap-2">
              See How It Works
            </button>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="max-w-5xl mx-auto px-6 -mt-16 relative z-20 pb-24">
        
        {/* Upload Card */}
        <div className="bg-white rounded-2xl p-8 md:p-12 shadow-2xl shadow-indigo-900/10 border border-indigo-50 mb-20">
          <div className="border-2 border-dashed border-indigo-200 rounded-xl bg-[#F8F7FF]/50 p-12 flex flex-col items-center justify-center text-center transition-colors hover:bg-indigo-50/50 hover:border-indigo-300 group cursor-pointer">
            <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <UploadCloud className="w-10 h-10 text-[#312E81]" />
            </div>
            <h3 className="text-2xl font-poppins font-bold text-gray-900 mb-2">
              Drag & drop your CSV here
            </h3>
            <p className="text-gray-500 mb-8 max-w-sm">
              Upload your raw product catalog. We support Shopify, WooCommerce, and custom CSV exports.
            </p>
            <button className="px-8 py-4 bg-[#FF6B35] hover:bg-[#e85d2c] text-white rounded-xl font-poppins font-bold text-lg shadow-md transition-all active:scale-[0.98] flex items-center gap-2">
              Start Compliance Check
            </button>
            <button className="mt-6 text-sm text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1">
              <Download className="w-4 h-4" /> Download sample CSV
            </button>
          </div>
        </div>

        {/* How it works section */}
        <div className="mb-24">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-poppins font-bold text-[#312E81] mb-4">How it works</h2>
            <p className="text-gray-600">The 4-agent Gemini AI pipeline in action</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
            {/* Connecting line for desktop */}
            <div className="hidden md:block absolute top-8 left-12 right-12 h-0.5 bg-indigo-100 -z-10"></div>
            
            {[
              {
                step: 1,
                title: "Generate",
                desc: "Creates engaging copy from your raw specs"
              },
              {
                step: 2,
                title: "Audit",
                desc: "Checks against ASCI 2024 guidelines"
              },
              {
                step: 3,
                title: "Correct",
                desc: "Auto-fixes exaggerated claims and violations"
              },
              {
                step: 4,
                title: "Localise",
                desc: "Writes copy in natural marketing Hindi"
              }
            ].map((item) => (
              <div key={item.step} className="flex flex-col items-center text-center relative bg-[#F8F7FF] md:bg-transparent p-4 md:p-0 rounded-xl">
                <div className="w-16 h-16 bg-[#312E81] text-white rounded-full flex items-center justify-center text-xl font-poppins font-bold mb-6 shadow-lg border-4 border-[#F8F7FF]">
                  {item.step}
                </div>
                <h4 className="text-xl font-poppins font-bold text-gray-900 mb-2">{item.title}</h4>
                <p className="text-sm text-gray-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* What you get section */}
        <div>
          <div className="text-center mb-12">
            <h2 className="text-3xl font-poppins font-bold text-[#312E81] mb-4">What you get per product</h2>
            <p className="text-gray-600">Everything you need to list safely across Indian marketplaces</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-green-100 text-green-600 rounded-xl flex items-center justify-center mb-6">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h4 className="text-xl font-poppins font-bold text-gray-900 mb-3">ASCI-Compliant Copy</h4>
              <p className="text-gray-600 text-sm">Safe, conversion-optimized English descriptions that pass legal review.</p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-[#FFF3E0] text-[#FF6B35] rounded-xl flex items-center justify-center mb-6">
                <Languages className="w-6 h-6" />
              </div>
              <h4 className="text-xl font-poppins font-bold text-gray-900 mb-3">Hindi Localisation</h4>
              <p className="text-gray-600 text-sm">Natural, culturally-aware Hindi translations for tier-2 & tier-3 markets.</p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-indigo-50 text-[#312E81] rounded-xl flex items-center justify-center mb-6">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h4 className="text-xl font-poppins font-bold text-gray-900 mb-3">Compliance Certificate PDF</h4>
              <p className="text-gray-600 text-sm">Downloadable proof of ASCI adherence for marketplace onboarding.</p>
            </div>
          </div>
        </div>

      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-12 text-center text-sm font-medium text-gray-500">
        <div className="flex flex-col md:flex-row items-center justify-center gap-2 md:gap-4">
          <span>Built for India's D2C Brands</span>
          <span className="hidden md:inline text-gray-300">•</span>
          <span className="flex items-center gap-1"><Star className="w-3 h-3 text-blue-500 fill-blue-500" /> Powered by Gemini AI</span>
          <span className="hidden md:inline text-gray-300">•</span>
          <span className="flex items-center gap-1"><ShieldCheck className="w-4 h-4" /> ASCI 2024 Compliant</span>
        </div>
      </footer>
    </div>
  );
}
