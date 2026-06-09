import React, { useState } from "react";
import { DarkStoreOrder, InventoryItem, AuditLog, ComplianceCheck, DarkStorePerformanceKPIs } from "../types";
import { Sparkles, FileSpreadsheet, Send, HelpCircle, ClipboardCheck, Printer, Copy, Loader, Activity } from "lucide-react";

interface AICopilotProps {
  inventory: InventoryItem[];
  orders: DarkStoreOrder[];
  auditLogs: AuditLog[];
  compliance: ComplianceCheck[];
  kpis: DarkStorePerformanceKPIs;
  onGenerateDailyReport: (payload: any) => void;
  aiReportResult: string;
  aiLoading: boolean;
}

export const AICopilot: React.FC<AICopilotProps> = ({
  inventory,
  orders,
  auditLogs,
  compliance,
  kpis,
  onGenerateDailyReport,
  aiReportResult,
  aiLoading,
}) => {
  const [qaInput, setQaInput] = useState("");
  const [qaOutput, setQaOutput] = useState("");
  const [qaLoading, setQaLoading] = useState(false);

  const handleCompilerReport = () => {
    // Collect stats to send to server side
    const payload = {
      kpis,
      outbounds: orders.filter((o) => o.type === "outbound").map((o) => ({ id: o.id, status: o.status, dest: o.originOrDestination })),
      auditLog: auditLogs.slice(-4),
      compliance: compliance.slice(-4),
    };
    onGenerateDailyReport(payload);
  };

  const handleQASubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qaInput.trim() || qaLoading) return;

    setQaLoading(true);
    setQaOutput("");

    try {
      const res = await fetch("/api/ai/copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          payload: {
            text: qaInput,
            inventoryCount: inventory.length,
            staffCount: 6, // static for now
            hygieneRating: kpis.hygieneRating,
          },
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setQaOutput(data.result);
      } else {
        setQaOutput(`Adjustment: ${data.error || "System error. Confirm network limits."}`);
      }
    } catch (err: any) {
      setQaOutput(`Connection error: ${err.message}`);
    } finally {
      setQaLoading(false);
    }
  };

  return (
    <div className="space-y-6 select-none font-sans">
      {/* Upper AI Prompt Assist Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* COMPILER DAILY EXECUTIVE REPORT CARD */}
        <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between h-80">
          <div className="space-y-3">
            <div className="p-2 bg-indigo-50 text-indigo-750 border border-indigo-100 w-10 h-10 rounded-xl flex items-center justify-center">
              <FileSpreadsheet className="h-5 w-5 text-indigo-600" />
            </div>
            <h4 className="font-bold text-slate-800 text-base">Compile Daily Business Report</h4>
            <p className="text-xs text-slate-500 leading-relaxed font-semibold">
              Collate all active orders, hygiene ratings, physical stock audits, and shrinkage loss metrics. Gemini will synthesize a polished operational executive report for store stakeholders.
            </p>
          </div>

          <button
            onClick={handleCompilerReport}
            disabled={aiLoading}
            className="w-full mt-4 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-305 disabled:bg-indigo-200 text-white font-bold py-3 rounded-xl text-xs transition shadow-sm"
            id="btn-trigger-report"
          >
            {aiLoading ? (
              <>
                <Loader className="h-4 w-4 animate-spin" /> Compiling report...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" /> Generate Business Review
              </>
            )}
          </button>
        </div>

        {/* OPERATIONS COACH Q&A ASSISTANT */}
        <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm h-80 flex flex-col justify-between">
          <div className="space-y-1">
            <h4 className="font-bold text-slate-804 text-base flex items-center gap-1.5">
              <HelpCircle className="h-5 w-5 text-emerald-600" /> Dark Store Operations Coach & Q&A Desk
            </h4>
            <p className="text-[11px] text-slate-400">Ask compliance questions, FMCG temperature rules, shelf picker efficiency tricks, or SLA hacks.</p>
          </div>

          {/* Form */}
          <form onSubmit={handleQASubmit} className="space-y-3 mt-4">
            <div className="relative">
              <textarea
                required
                rows={3}
                placeholder="Ask e.g.: How should I segregationally store high-risk seafood and raw dairy? OR What are standard dark store picker layouts to reduce route waste?"
                className="w-full bg-slate-50 border border-slate-205 p-3 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-slate-800 placeholder-slate-400"
                value={qaInput}
                onChange={(e) => setQaInput(e.target.value)}
                id="qa-input-box"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setQaInput("What temperature standard applies to FMCG cold chain whole milk storage?")}
                className="border border-slate-200 bg-white hover:bg-slate-50 text-[10px] px-3 py-1.5 rounded-lg text-slate-600 font-semibold transition"
              >
                Milk Temp query
              </button>
              <button
                type="button"
                onClick={() => setQaInput("How can I minimize dark store picking time during peak morning grocery slots?")}
                className="border border-slate-205 bg-white hover:bg-slate-50 text-[10px] px-3 py-1.5 rounded-lg text-slate-600 font-semibold transition"
              >
                Picking Speed query
              </button>
              <button
                type="submit"
                disabled={qaLoading || !qaInput.trim()}
                className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-200 text-white font-bold py-2 px-5 rounded-lg text-xs transition flex items-center gap-1"
              >
                {qaLoading ? <Loader className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                Ask AI Desk
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* AI Q&A CHAT RENDER BOX */}
      {qaOutput && (
        <div className="bg-gradient-to-r from-emerald-500/10 via-emerald-600/5 to-slate-200/40 p-5 border border-emerald-250 rounded-2xl shadow-sm space-y-3 relative overflow-hidden">
          <div className="absolute right-4 top-4 text-emerald-500/20">
            <Activity className="h-24 w-24" />
          </div>
          <div className="relative z-10 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="flex items-center gap-1 text-emerald-950 font-sans font-bold">
                🛡️ Operational Compliance Coach Guidance Response:
              </span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(qaOutput);
                  alert("AI Coach Guidance answer copied!");
                }}
                className="text-emerald-700 hover:text-emerald-900 underline text-[10px]"
              >
                Copy Response
              </button>
            </div>
            <div className="bg-white/95 border border-slate-100 p-4 rounded-xl text-slate-700 shadow-inner prose prose-sm max-w-none text-xs leading-relaxed whitespace-pre-wrap font-sans">
              {qaOutput}
            </div>
          </div>
        </div>
      )}

      {/* AI DAILY REPORT RENDERING BLOCK */}
      {aiReportResult && (
        <div className="bg-gradient-to-r from-indigo-500/10 via-indigo-600/5 to-slate-200/40 p-6 border border-indigo-250 rounded-2xl shadow-xs space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-indigo-900/10">
            <div className="flex items-center gap-2">
              <span className="p-1 text-xs bg-indigo-600 text-white rounded font-sans">AI</span>
              <h3 className="font-bold text-indigo-950 text-base">Compiled Daily Operational General Business Review</h3>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(aiReportResult);
                  alert("Full Business Report copied!");
                }}
                className="bg-white hover:bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-700 flex items-center justify-center gap-1 text-[11px] font-bold"
                title="Copy full business text"
              >
                <Copy className="h-3.5 w-3.5" /> Copy
              </button>
              <button
                onClick={() => window.print()}
                className="bg-indigo-650 hover:bg-indigo-755 text-white rounded-lg p-2 px-3 text-slate-100 flex items-center justify-center gap-1 text-[11px] font-bold"
                title="Print executive report"
              >
                <Printer className="h-3.5 w-3.5" /> Print Report
              </button>
            </div>
          </div>

          <div className="bg-white border border-slate-150 p-6 rounded-xl prose prose-slate text-xs max-w-none text-slate-700 leading-relaxed max-h-screen overflow-y-auto whitespace-pre-wrap shadow-inner font-sans">
            {aiReportResult}
          </div>
        </div>
      )}
    </div>
  );
};
