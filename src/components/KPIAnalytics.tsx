import React from "react";
import { DarkStorePerformanceKPIs, StaffMember, InventoryItem } from "../types";
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  Cell,
  PieChart,
  Pie
} from "recharts";
import { TrendingUp, Target, Zap, DollarSign, Award, Trophy } from "lucide-react";

interface KPIAnalyticsProps {
  kpis: DarkStorePerformanceKPIs;
  staff: StaffMember[];
  inventory: InventoryItem[];
}

export const KPIAnalytics: React.FC<KPIAnalyticsProps> = ({ kpis, staff, inventory }) => {
  
  // 1. Dispatch Performance History Data (Mock past 7 shifts)
  const dispatchHistory = [
    { name: "Mon AM", avgTime: 10.2, target: 10.0 },
    { name: "Mon PM", avgTime: 9.4, target: 10.0 },
    { name: "Tue AM", avgTime: 8.8, target: 10.0 },
    { name: "Tue PM", avgTime: 9.1, target: 10.0 },
    { name: "Wed AM", avgTime: 7.9, target: 10.0 },
    { name: "Wed PM", avgTime: 8.8, target: 10.0 },
    { name: "Current Shift", avgTime: kpis.avgDispatch, target: 10.0 },
  ];

  // 2. Staff Picking Speed Performance Data
  const staffSpeedData = staff
    .filter((s) => s.role.includes("Picker"))
    .map((s) => ({
      name: s.name,
      velocity: s.productivityScore,
    }));

  // 3. Shrinkage Loss breakdown estimation
  const lowStockVal = inventory.filter((item) => item.quantity <= item.threshold).length * 8;
  const shrinkageByCat = [
    { name: "Fresh Produce Waste", value: Math.round(kpis.shrinkage * 0.45), color: "#f43f5e" },
    { name: "Dairy Damaged Cold-chain", value: Math.round(kpis.shrinkage * 0.35), color: "#3b82f6" },
    { name: "Dry Groceries Stealing/Torn", value: Math.round(kpis.shrinkage * 0.20), color: "#eab308" },
  ];

  const highestPerformer = staff.reduce((prev, current) => {
    return (prev.productivityScore > current.productivityScore) ? prev : current;
  });

  return (
    <div className="space-y-6">
      {/* Upper Scorecards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 select-none">
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Order Handshake Accuracy</span>
            <Target className="h-4.5 w-4.5 text-indigo-500" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black font-sans text-slate-800">{kpis.accuracy}%</span>
            <span className="text-[10px] text-emerald-600 font-bold">▲ +0.2% vs standard</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Avg Dispatch Velocity</span>
            <Zap className="h-4.5 w-4.5 text-amber-500 animate-pulse" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black font-sans text-slate-800">{kpis.avgDispatch} mins</span>
            <span className="text-[10px] text-emerald-600 font-bold">▼ -1.2m optimal speed</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Store Shrinkage Cost</span>
            <DollarSign className="h-4.5 w-4.5 text-rose-500" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black font-sans text-rose-600">${kpis.shrinkage}</span>
            <span className="text-[10px] text-rose-600 font-bold">▼ -8.5% shrinkage reduction</span>
          </div>
        </div>

        <div className="bg-slate-900 text-white p-5 rounded-xl border border-slate-950 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-405 text-slate-400 text-xs font-bold uppercase tracking-wider">
            <span>Shift MVP Champion</span>
            <Trophy className="h-4 w-4 text-amber-400 animate-bounce" />
          </div>
          <div className="mt-3 flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-white text-xs">
              🎖️
            </div>
            <div>
              <div className="font-bold text-slate-100 leading-snug">{highestPerformer.name}</div>
              <div className="text-[9px] text-slate-430 text-indigo-300 font-bold">
                Picked {highestPerformer.productivityScore} SKU Items / Hr velocity
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Charts Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* LINE CHART: DISPATCH VELOCITY OVER STAGES */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-3">
          <div>
            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
              <TrendingUp className="h-4.5 w-4.5 text-indigo-600" /> Dispatch Fulfillment Pipeline Speed (min)
            </h4>
            <p className="text-[10px] text-slate-400">Tracks processing and rider handoff intervals. Lower is optimal.</p>
          </div>
          
          <div className="h-64 w-full">
            <ResponsiveContainer width="99%" height="100%">
              <LineChart data={dispatchHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} domain={[5, 12]} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#0f172a", borderRadius: "8px", border: "none" }}
                  labelStyle={{ color: "#94a3b8", fontWeight: "bold", fontSize: "11px" }}
                  itemStyle={{ color: "#38bdf8", fontSize: "11px" }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: "10px", margin: "10px" }} />
                <Line
                  name="Recorded Avg Dispatch"
                  type="monotone"
                  dataKey="avgTime"
                  stroke="#4f46e5"
                  strokeWidth={2.5}
                  activeDot={{ r: 6 }}
                />
                <Line
                  name="Fulfillment Target Threshold"
                  type="monotone"
                  dataKey="target"
                  stroke="#ef4444"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* BAR CHART: STAFF PICKING SPEEDS */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-3">
          <div>
            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
              <Award className="h-4.5 w-4.5 text-indigo-600" /> Crew Picking Velocity Speeds (SKUs / Hour)
            </h4>
            <p className="text-[10px] text-slate-400">Total items packaged and cleared by active picker/packers matches.</p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="99%" height="100%">
              <BarChart data={staffSpeedData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0f172a", borderRadius: "8px", border: "none" }}
                  itemStyle={{ color: "#38bdf8", fontSize: "11px" }}
                />
                <Bar name="Velocity (Items/Hr)" dataKey="velocity" fill="#6366f1" radius={[6, 6, 0, 0]}>
                  {staffSpeedData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 0 ? "#4f46e5" : "#818cf8"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* LOWER SHRINKAGE BREAKDOWN BLOCK */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-4 space-y-2">
          <h4 className="font-bold text-slate-800 text-sm">Inventory Wastage & Shrinkage Cost Analysis</h4>
          <p className="text-xs text-slate-500 leading-relaxed font-semibold">
            Perishables (dairy, eggs, cold-chain cuts) contribute the highest ratio of dark store shrinkage due to transport temperature failures and rapid shelf rotation windows.
          </p>
          <div className="space-y-1 pt-2 text-[10px] font-bold font-mono">
            {shrinkageByCat.map((cat, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }}></span>
                  <span className="text-slate-600">{cat.name}: ${cat.value}</span>
                </div>
            ))}
          </div>
        </div>

        {/* PIE CHART FOR VISUALS */}
        <div className="md:col-span-8 h-48 flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={shrinkageByCat}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={75}
                paddingAngle={5}
                dataKey="value"
              >
                {shrinkageByCat.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
