import React, { useState } from "react";
import { ComplianceCheck } from "../types";
import { CheckCircle, AlertTriangle, HelpCircle, Shield, Plus, ThermometerSun, CalendarCheck, ClipboardCheck } from "lucide-react";

interface HygieneComplianceProps {
  checks: ComplianceCheck[];
  onToggleCheckStatus: (id: string, nextStatus: ComplianceCheck["status"]) => void;
  onAddNewComplianceLog: (log: Omit<ComplianceCheck, "id" | "lastChecked">) => void;
}

export const HygieneCompliance: React.FC<HygieneComplianceProps> = ({
  checks,
  onToggleCheckStatus,
  onAddNewComplianceLog,
}) => {
  const [showAddLogModal, setShowAddLogModal] = useState(false);

  // Form states
  const [newName, setNewName] = useState("");
  const [newCat, setNewCat] = useState<ComplianceCheck["category"]>("Hygiene & Sanitization");
  const [newStatus, setNewStatus] = useState<ComplianceCheck["status"]>("Passed");
  const [newInspector, setNewInspector] = useState("");
  const [newDetails, setNewDetails] = useState("");

  const categories: ComplianceCheck["category"][] = [
    "Cold-chain Temp Check",
    "Hygiene & Sanitization",
    "Pest Audit",
    "Food Safety Certification",
    "Regulatory Compliance",
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newInspector || !newDetails) return;

    onAddNewComplianceLog({
      name: newName,
      category: newCat,
      status: newStatus,
      inspectedBy: newInspector,
      details: newDetails,
    });

    // Reset Form
    setNewName("");
    setNewInspector("");
    setNewDetails("");
    setNewStatus("Passed");
    setShowAddLogModal(false);
  };

  const statusIcons = (status: ComplianceCheck["status"]) => {
    switch (status) {
      case "Passed":
        return <CheckCircle className="h-5 w-5 text-emerald-600" />;
      case "Action Required":
        return <AlertTriangle className="h-5 w-5 text-rose-600" />;
      case "Pending Review":
        return <HelpCircle className="h-5 w-5 text-amber-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Overview Stats Block & Guidelines */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-500">Overall Standards Health</span>
            <span className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <Shield className="h-4.5 w-4.5" />
            </span>
          </div>
          <div className="pt-2">
            <h4 className="text-2xl font-bold font-sans text-slate-800">Operational Level: Safe</h4>
            <p className="text-xs text-slate-400 mt-1">
              Passed {checks.filter((c) => c.status === "Passed").length} / {checks.length} critical checkpoints this shift.
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-500">Cold Chain Sensors</span>
            <span className="p-2 bg-blue-50 text-blue-600 rounded-xl">
              <ThermometerSun className="h-4.5 w-4.5" />
            </span>
          </div>
          <div className="pt-2">
            <h4 className="text-2xl font-bold font-sans text-blue-800">100% Calibrated</h4>
            <p className="text-xs text-slate-400 mt-1">
              Primary freezers Zone A/B logging constant values of -18°C. Safe threshold bounds.
            </p>
          </div>
        </div>

        <div className="bg-emerald-800 text-white p-5 rounded-2xl shadow-sm space-y-2 flex flex-col justify-between">
          <div>
            <h4 className="font-bold text-sm tracking-tight flex items-center gap-1.5">
              <span>📋</span> Food Safety & FMCG Regulation Rulebook
            </h4>
            <p className="text-[11px] text-emerald-100 leading-relaxed mt-2.5">
              Ensure all cold-store logs are audited every 4 hours. Fresh perishables must be rotated using FIFO (First In First Out) methodology. Strict allergen segregation applies.
            </p>
          </div>
          <p className="text-[10px] text-emerald-250 italic text-emerald-200">
            Current Certified Officer: Clara M. (Compliance Marshal)
          </p>
        </div>
      </div>

      {/* Main Checklist panel */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
        {/* Title Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-150 pb-4 select-none">
          <div>
            <h4 className="font-bold text-slate-800 text-base flex items-center gap-2">
              <CalendarCheck className="h-5 w-5 text-emerald-700" /> Compliance Checkpoints & Hygiene Audits
            </h4>
            <p className="text-xs text-slate-400">Track and respond to active health and safety logs.</p>
          </div>

          <button
            onClick={() => setShowAddLogModal(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="h-4 w-4" /> Register Audit Log
          </button>
        </div>

        {/* Checkpoint list */}
        <div className="space-y-4">
          {checks.map((check) => (
            <div
              key={check.id}
              className="border border-slate-150 p-4 rounded-xl hover:border-slate-300 transition duration-150 bg-white grid grid-cols-1 md:grid-cols-12 gap-4 items-start"
            >
              <div className="md:col-span-1 py-1">
                {statusIcons(check.status)}
              </div>

              <div className="md:col-span-8 space-y-1.5">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h5 className="font-bold text-slate-850 text-sm">{check.name}</h5>
                  <span className="px-2 py-0.5 bg-slate-100 text-slate-600 font-bold font-mono text-[9px] rounded uppercase border border-slate-205">
                    {check.category}
                  </span>
                </div>

                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {check.details}
                </p>

                <div className="flex items-center gap-4 text-[10px] text-slate-400 font-medium">
                  <span>Inspector: <strong className="text-slate-600">{check.inspectedBy}</strong></span>
                  <span>|</span>
                  <span>LastChecked: <strong className="text-slate-600">{new Date(check.lastChecked).toLocaleString()}</strong></span>
                </div>
              </div>

              {/* Status adjust button panels */}
              <div className="md:col-span-3 flex flex-col gap-2 items-end justify-center h-full">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Fast Action:</span>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => onToggleCheckStatus(check.id, "Passed")}
                    disabled={check.status === "Passed"}
                    className="p-1 px-2.5 text-[10px] font-bold border border-emerald-250 bg-emerald-50 text-emerald-800 rounded-lg hover:bg-emerald-100 disabled:opacity-40"
                  >
                    Pass
                  </button>
                  <button
                    onClick={() => onToggleCheckStatus(check.id, "Action Required")}
                    disabled={check.status === "Action Required"}
                    className="p-1 px-2.5 text-[10px] font-bold border border-rose-250 bg-rose-50 text-rose-800 rounded-lg hover:bg-rose-100 disabled:opacity-40"
                  >
                    Flag Action
                  </button>
                  <button
                    onClick={() => onToggleCheckStatus(check.id, "Pending Review")}
                    disabled={check.status === "Pending Review"}
                    className="p-1 px-2.5 text-[10px] font-bold border border-amber-250 bg-amber-50 text-amber-800 rounded-lg hover:bg-amber-100 disabled:opacity-40"
                  >
                    Hold
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* REGISTER COMPLIANCE LOG MODAL */}
      {showAddLogModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in font-medium">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-100 space-y-4 text-xs font-semibold text-slate-700">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800 text-sm">Create Fresh Compliance Log</h3>
              <button onClick={() => setShowAddLogModal(false)} className="text-slate-450 hover:text-slate-600">✕</button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block mb-1">Checkpoint / Task Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Back Door Lock Check or Vegetable Fridge Sensor Calibration"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium text-slate-800"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1">Checklist Category</label>
                  <select
                    className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    value={newCat}
                    onChange={(e) => setNewCat(e.target.value as any)}
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block mb-1">Initial Status Flag</label>
                  <select
                    className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as any)}
                  >
                    <option value="Passed">🟢 Pass (Safe)</option>
                    <option value="Pending Review">🟡 Hold (Requires verification)</option>
                    <option value="Action Required">🔴 Action Critical (Faulted)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block mb-1">Inspected By (Staff Lead)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Clara M. or Jordan K."
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  value={newInspector}
                  onChange={(e) => setNewInspector(e.target.value)}
                />
              </div>

              <div>
                <label className="block mb-1">Detailed Findings & Observations</label>
                <textarea
                  required
                  rows={3}
                  placeholder="e.g. Calibrated sensor manually using standard thermometer. Temperature returned value of -18.2 °C."
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none"
                  value={newDetails}
                  onChange={(e) => setNewDetails(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddLogModal(false)}
                  className="bg-slate-100 text-slate-700 py-1.5 px-4 rounded-lg font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white py-1.5 px-4 rounded-lg font-bold"
                >
                  Log Standards Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
