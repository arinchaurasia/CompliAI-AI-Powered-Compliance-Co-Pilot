import { Link } from "wouter";
import { ShieldCheck, CheckCircle2 } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#FFFBF5] flex flex-col font-sans text-[#1C1917] selection:bg-amber-200">
      <header className="border-b border-amber-100 bg-[#FFFBF5]/90 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <div className="bg-amber-500 text-white p-1.5 rounded-lg shadow-sm shadow-amber-500/20">
              <ShieldCheck className="h-5 w-5" strokeWidth={2.5} />
            </div>
            <span className="font-bold text-lg tracking-tight text-[#1C1917]">
              Compli<span className="text-amber-600">AI</span>
            </span>
          </Link>
          <div className="text-sm font-medium text-amber-800/80 bg-amber-100/50 px-4 py-1.5 rounded-full border border-amber-200/50 hidden sm:block">
            ASCI-Compliant Copy. In Minutes.
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col">
        {children}
      </main>

      <footer className="border-t border-amber-200/60 bg-[#FFFBF5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 bg-green-50 text-green-800 px-4 py-2 rounded-full border border-green-200/60 font-semibold text-sm">
            <CheckCircle2 className="w-4 h-4 text-green-600" />
            Compliant with ASCI Guidelines 2024
          </div>
          <div className="text-sm font-semibold text-[#1C1917]/40">
            Powered by{" "}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Gemini AI
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
