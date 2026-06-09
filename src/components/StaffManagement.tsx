import React, { useState } from "react";
import { StaffMember, ShiftSchedule, StaffRole } from "../types";
import { Users, Calendar, Sparkles, Smile, Star, Phone, Activity, UserPlus, Plus } from "lucide-react";

interface StaffManagementProps {
  staff: StaffMember[];
  shifts: ShiftSchedule[];
  onAddStaffMember: (newStaff: Omit<StaffMember, "id" | "rating" | "productivityScore">) => void;
  onUpdateStaffStatus: (id: string, nextStatus: StaffMember["status"]) => void;
  onAddNewShift: (shift: Omit<ShiftSchedule, "id">) => void;
  onTriggerAISchedule: (workload: "High" | "Normal" | "Low", focusArea: string) => void;
  aiScheduleResult: string;
  aiLoading: boolean;
}

export const StaffManagement: React.FC<StaffManagementProps> = ({
  staff,
  shifts,
  onAddStaffMember,
  onUpdateStaffStatus,
  onAddNewShift,
  onTriggerAISchedule,
  aiScheduleResult,
  aiLoading,
}) => {
  const [showAddStaffModal, setShowAddStaffModal] = useState(false);
  const [showAddShiftModal, setShowAddShiftModal] = useState(false);

  // New staff inputs
  const [newStaffName, setNewStaffName] = useState("");
  const [newStaffRole, setNewStaffRole] = useState<StaffRole>("Picker & Packer");
  const [newStaffContact, setNewStaffContact] = useState("");

  // New manual shift inputs
  const [selectedStaffId, setSelectedStaffId] = useState("");
  const [newShiftTimeSlot, setNewShiftTimeSlot] = useState<ShiftSchedule["timeSlot"]>("Morning (06:00 - 14:00)");
  const [newShiftTask, setNewShiftTask] = useState("");

  // AI Schedule options
  const [aiWorkload, setAiWorkload] = useState<"High" | "Normal" | "Low">("Normal");
  const [aiFocus, setAiFocus] = useState("Rapid Dispatch & Ingress Packing");

  const roles: StaffRole[] = [
    "Store Manager",
    "Inbound Receiver",
    "Picker & Packer",
    "Courier Captain",
    "Compliance Marshal",
  ];

  const handleAddStaffSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStaffName || !newStaffContact) return;
    onAddStaffMember({
      name: newStaffName,
      role: newStaffRole,
      status: "Active",
      contact: newStaffContact,
    });
    setNewStaffName("");
    setNewStaffContact("");
    setShowAddStaffModal(false);
  };

  const handleManualShiftSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStaffId || !newShiftTask) return;
    const worker = staff.find((s) => s.id === selectedStaffId);
    if (!worker) return;

    onAddNewShift({
      staffId: worker.id,
      staffName: worker.name,
      role: worker.role,
      day: "Tomorrow",
      timeSlot: newShiftTimeSlot,
      assignedTask: newShiftTask,
    });

    setNewShiftTask("");
    setShowAddShiftModal(false);
  };

  return (
    <div className="space-y-6">
      {/* AI Manpower Optimizer Panel */}
      <div className="bg-gradient-to-br from-indigo-900 to-indigo-950 text-white p-6 rounded-2xl border border-indigo-950 shadow-md">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1 bg-indigo-500/25 border border-indigo-400/20 px-2.5 py-1 rounded-lg text-xs font-bold text-indigo-200">
              <Sparkles className="h-3.5 w-3.5" /> AI Optimal Workforce Scheduler
            </div>
            <h3 className="text-xl font-bold font-sans tracking-tight">Gemini Copilot Manpower Planner & Shift Allocator</h3>
            <p className="text-xs text-indigo-200 leading-relaxed">
              Synthesize an optimized manpower schedule using predictive reasoning. Evaluates active crew ratings, roles, and historical productivity weights matching tomorrow's workload level.
            </p>

            {/* Selector Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3">
              <div>
                <label className="block text-[10px] text-indigo-300 font-bold mb-1">Expected Operational Volume</label>
                <select
                  value={aiWorkload}
                  onChange={(e) => setAiWorkload(e.target.value as any)}
                  className="w-full bg-indigo-950 border border-indigo-800 text-white p-2 rounded-lg text-xs focus:ring-1 focus:ring-indigo-400 focus:outline-none"
                >
                  <option value="Low">Low (Restocking & Safety Audit-focused)</option>
                  <option value="Normal">Normal (Standard Operations Balance)</option>
                  <option value="High">High (Express Outbound Dispatch Rush)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] text-indigo-300 font-bold mb-1">Shift Key Core Focus Area</label>
                <input
                  type="text"
                  value={aiFocus}
                  onChange={(e) => setAiFocus(e.target.value)}
                  placeholder="e.g. Cold Chain Sanitation Audit"
                  className="w-full bg-indigo-950 border border-indigo-800 text-white p-2 rounded-lg text-xs placeholder-indigo-400 focus:ring-1 focus:ring-indigo-400 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 min-w-[200px] justify-center h-full">
            <button
              onClick={() => onTriggerAISchedule(aiWorkload, aiFocus)}
              disabled={aiLoading}
              className="bg-white hover:bg-slate-100 font-bold text-indigo-900 text-xs py-3 px-4 rounded-xl transition duration-150 flex items-center justify-center gap-1.5 shadow-sm disabled:bg-indigo-300 disabled:text-indigo-800"
              id="btn-ai-schedule"
            >
              <Sparkles className="h-4 w-4 text-indigo-600 animate-pulse" />
              {aiLoading ? "Optimizing Rotas..." : "Auto-Generate AI Schedule"}
            </button>
            <div className="text-[10px] text-indigo-305 text-center text-indigo-300">
              Uses current staff roster ({staff.length} registered)
            </div>
          </div>
        </div>

        {/* AI Schedule Output Render Block */}
        {aiScheduleResult && (
          <div className="mt-6 bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/10 space-y-3">
            <div className="flex items-center justify-between text-xs pb-1 border-b border-white/10">
              <span className="font-semibold text-white">AI-Optimized Schedule Recommendations Log</span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(aiScheduleResult);
                  alert("AI Optimal schedule copied to clipboard!");
                }}
                className="text-[10px] font-semibold text-indigo-200 hover:text-white underline"
              >
                Copy Markdown
              </button>
            </div>
            <div className="text-xs text-indigo-100 whitespace-pre-wrap leading-relaxed max-h-80 overflow-y-auto font-mono bg-indigo-950/40 p-3 rounded-lg border border-indigo-900">
              {aiScheduleResult}
            </div>
          </div>
        )}
      </div>

      {/* Roster & Scheduled Shifts Divide */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 select-none">
        {/* Active Staff Roster Register */}
        <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <Users className="h-4.5 w-4.5 text-indigo-600" /> Active Crew Register ({staff.length})
            </h4>
            <button
              onClick={() => setShowAddStaffModal(true)}
              className="border border-slate-200 hover:bg-slate-50 text-slate-700 hover:text-slate-900 font-semibold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1 transition"
              id="btn-register-staff"
            >
              <UserPlus className="h-3.5 w-3.5 text-slate-400" /> Register Crew
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {staff.map((member) => (
              <div key={member.id} className="py-3 flex items-center justify-between gap-4 text-xs font-semibold">
                <div className="flex items-start gap-2.5">
                  <div className="p-2.5 bg-slate-100 text-slate-700 font-bold rounded-lg uppercase flex items-center justify-center w-10 h-10 border border-slate-150">
                    {member.name.substring(0, 2)}
                  </div>
                  <div>
                    <h5 className="text-slate-900 text-sm">{member.name}</h5>
                    <div className="text-[10px] text-slate-450 text-slate-500 font-medium mt-0.5">{member.role}</div>
                  </div>
                </div>

                <div className="text-center">
                  <div className="text-slate-400 text-[9px] uppercase tracking-wider font-bold">Velocity Score</div>
                  <div className="flex items-center gap-1 text-slate-700 mt-0.5">
                    <Activity className="h-3.5 w-3.5 text-indigo-500" />
                    <span className="font-mono">{member.productivityScore}</span>
                    <span className="text-[9px] text-slate-450 text-slate-400">
                      {member.role.includes("Courier") ? "min" : "SKU/hr"}
                    </span>
                  </div>
                </div>

                <div className="text-center">
                  <div className="text-slate-400 text-[9px] uppercase tracking-wider font-bold">Manager Rating</div>
                  <div className="flex items-center justify-center gap-0.5 text-amber-500 mt-0.5">
                    <Star className="h-3.5 w-3.5 fill-amber-500" />
                    <span className="font-mono text-slate-700">{member.rating}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={member.status}
                    onChange={(e) => onUpdateStaffStatus(member.id, e.target.value as any)}
                    className={`p-1.5 rounded-lg border text-[10px] font-bold ${
                      member.status === "Active"
                        ? "bg-emerald-50 text-emerald-800 border-emerald-100"
                        : member.status === "Break"
                        ? "bg-amber-50 text-amber-800 border-amber-100"
                        : "bg-slate-50 text-slate-800 border-slate-100"
                    }`}
                  >
                    <option value="Active">🟢 Active Duty</option>
                    <option value="Break">🟡 On Break</option>
                    <option value="Off Duty">🔴 Off Duty</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Scheduled Shift Grid */}
        <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <Calendar className="h-4.5 w-4.5 text-indigo-600" /> Manpower Shifts ({shifts.length})
            </h4>
            <button
              onClick={() => setShowAddShiftModal(true)}
              className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1 transition"
            >
              <Plus className="h-3.5 w-3.5" /> Book Shift
            </button>
          </div>

          <div className="space-y-3">
            {shifts.map((shift) => (
              <div key={shift.id} className="p-3 border border-slate-150 rounded-xl hover:border-slate-350 transition duration-150">
                <div className="flex justify-between items-center bg-slate-50/55 p-1 rounded-lg">
                  <span className="font-bold text-xs text-slate-804">{shift.staffName}</span>
                  <span className="text-[10px] font-mono text-indigo-700">{shift.timeSlot}</span>
                </div>
                <div className="mt-2 text-xs font-medium text-slate-600">
                  <span className="text-slate-400 font-bold uppercase text-[9px] tracking-wider block">Assigned Duty Tasks</span>
                  <p className="mt-0.5 leading-relaxed">{shift.assignedTask}</p>
                </div>
              </div>
            ))}

            {shifts.length === 0 && <p className="text-slate-400 text-xs text-center py-6">No manual shifts planned.</p>}
          </div>
        </div>
      </div>

      {/* REGISTER CREW MODAL */}
      {showAddStaffModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in font-medium">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl border border-slate-100 space-y-4 text-xs font-semibold text-slate-700">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800 text-sm">Register Crew Member</h3>
              <button onClick={() => setShowAddStaffModal(false)} className="text-slate-450 hover:text-slate-600">✕</button>
            </div>
            <form onSubmit={handleAddStaffSubmit} className="space-y-4">
              <div>
                <label className="block mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Jane Cooper"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  value={newStaffName}
                  onChange={(e) => setNewStaffName(e.target.value)}
                />
              </div>

              <div>
                <label className="block mb-1">Core Operational Role</label>
                <select
                  className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-lg focus:outline-none"
                  value={newStaffRole}
                  onChange={(e) => setNewStaffRole(e.target.value as any)}
                >
                  {roles.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block mb-1">Contact Phone</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., +1 (555) 019-2834"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  value={newStaffContact}
                  onChange={(e) => setNewStaffContact(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddStaffModal(false)}
                  className="bg-slate-100 text-slate-700 py-1.5 px-4 rounded-lg font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-indigo-650 hover:bg-indigo-755 text-white py-1.5 px-4 rounded-lg font-bold"
                >
                  Register Crew
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BOOK SHIFT MODAL */}
      {showAddShiftModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in font-medium">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl border border-slate-100 space-y-4 text-xs font-semibold text-slate-700">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800 text-sm">Create Manual Shift Task</h3>
              <button onClick={() => setShowAddShiftModal(false)} className="text-slate-450 hover:text-slate-600">✕</button>
            </div>
            <form onSubmit={handleManualShiftSubmit} className="space-y-4">
              <div>
                <label className="block mb-1">Select Available Crew</label>
                <select
                  required
                  value={selectedStaffId}
                  onChange={(e) => setSelectedStaffId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-lg focus:outline-none"
                >
                  <option value="">-- Choose Staff Member --</option>
                  {staff.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.role})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block mb-1">Shift Time Window</label>
                <select
                  className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-lg focus:outline-none"
                  value={newShiftTimeSlot}
                  onChange={(e) => setNewShiftTimeSlot(e.target.value as any)}
                >
                  <option value="Morning (06:00 - 14:00)">Morning (06:00 - 14:00)</option>
                  <option value="Evening (14:00 - 22:00)">Evening (14:00 - 22:00)</option>
                  <option value="Night (22:00 - 06:00)">Night (22:00 - 06:00)</option>
                </select>
              </div>

              <div>
                <label className="block mb-1">Core Operational Directive</label>
                <textarea
                  required
                  rows={3}
                  placeholder="e.g. Receive high priority bakery suppliers. Audit freezer cold chain sensors."
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none"
                  value={newShiftTask}
                  onChange={(e) => setNewShiftTask(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddShiftModal(false)}
                  className="bg-slate-100 text-slate-700 py-1.5 px-4 rounded-lg font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-indigo-650 hover:bg-indigo-755 text-white py-1.5 px-4 rounded-lg font-bold"
                >
                  Book Shift
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
