import React, { useState } from "react";
import { InventoryItem, AuditLog } from "../types";
import { Plus, Minus, AlertTriangle, Search, CheckCircle, ClipboardList, Sparkles, RefreshCw, Layers } from "lucide-react";

interface InventoryControlProps {
  inventory: InventoryItem[];
  onUpdateQuantity: (id: string, amount: number, notes?: string) => void;
  onAuditItem: (id: string) => void;
  onAddNewItem: (item: Omit<InventoryItem, "id" | "lastAuditDate">) => void;
  auditLogs: AuditLog[];
  onTriggerAIRestockPlan: (lowStockItems: InventoryItem[]) => void;
  aiReplenishResult: string;
  aiLoading: boolean;
}

export const InventoryControl: React.FC<InventoryControlProps> = ({
  inventory,
  onUpdateQuantity,
  onAuditItem,
  onAddNewItem,
  auditLogs,
  onTriggerAIRestockPlan,
  aiReplenishResult,
  aiLoading,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [filterLowStock, setFilterLowStock] = useState(false);
  const [demandMultiplier, setDemandMultiplier] = useState<number>(1.0);
  const [filterPredictive, setFilterPredictive] = useState(false);

  // New item modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [newCat, setNewCat] = useState<InventoryItem["category"]>("Dry Groceries");
  const [newQty, setNewQty] = useState(10);
  const [newUnit, setNewUnit] = useState("packs");
  const [newThreshold, setNewThreshold] = useState(5);
  const [newSupplier, setNewSupplier] = useState("");
  const [newBin, setNewBin] = useState("");
  const [newCold, setNewCold] = useState(false);

  // Manual Adjust states
  const [adjustingItemId, setAdjustingItemId] = useState<string | null>(null);
  const [adjustAmount, setAdjustAmount] = useState<number>(0);
  const [adjustNotes, setAdjustNotes] = useState("");

  const categories: string[] = [
    "All",
    "Fresh Produce",
    "Dairy & Eggs",
    "Beverages",
    "Frozen Food",
    "Dry Groceries",
    "Household Items",
    "Personal Care",
  ];

  // Velocity helper methods
  const getItemVelocity24h = (item: InventoryItem): number => {
    // baseline consumption per 24 hours based on category/SKU
    let baseline = 4;
    if (item.category === "Dairy & Eggs") {
      baseline = item.id === "INV-001" ? 22 : 8;
    } else if (item.category === "Fresh Produce") {
      baseline = 14;
    } else if (item.category === "Beverages") {
      baseline = item.id === "INV-009" ? 38 : 10;
    } else if (item.category === "Dry Groceries") {
      baseline = 7;
    } else if (item.category === "Frozen Food") {
      baseline = 5;
    } else if (item.category === "Household Items") {
      baseline = 4;
    } else if (item.category === "Personal Care") {
      baseline = 3;
    }
    
    return Math.round(baseline * demandMultiplier);
  };

  const getHoursUntilStockout = (item: InventoryItem): number => {
    const velocity = getItemVelocity24h(item);
    if (velocity <= 0) return 999;
    
    // velocity is per 24 hours (units/day), meaning velocity/24 is hourly consumption
    const hourlyRate = velocity / 24;
    return parseFloat((item.quantity / hourlyRate).toFixed(1));
  };

  const predictiveStockouts = inventory.filter((item) => {
    if (item.quantity === 0) return false; // already out of stock, not predictive
    const hours = getHoursUntilStockout(item);
    return hours <= 24;
  });

  const filteredInventory = inventory.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.supplier.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
    const matchesLowStock = !filterLowStock || item.quantity <= item.threshold;
    const matchesPredictive = !filterPredictive || (item.quantity > 0 && getHoursUntilStockout(item) <= 24);
    return matchesSearch && matchesCategory && matchesLowStock && matchesPredictive;
  });

  const lowStockItems = inventory.filter((item) => item.quantity <= item.threshold);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newSupplier || !newBin) return;
    onAddNewItem({
      name: newName,
      category: newCat,
      quantity: newQty,
      unit: newUnit,
      threshold: newThreshold,
      supplier: newSupplier,
      binLocation: newBin,
      coldChain: newCold,
    });
    // Reset fields
    setNewName("");
    setNewQty(10);
    setNewThreshold(5);
    setNewSupplier("");
    setNewBin("");
    setNewCold(false);
    setShowAddModal(false);
  };

  const handleManualAuditSubmit = (itemId: string) => {
    onUpdateQuantity(itemId, adjustAmount, adjustNotes || "Manual manager stock override / level-level adjustment");
    setAdjustingItemId(null);
    setAdjustAmount(0);
    setAdjustNotes("");
  };

  return (
    <div className="space-y-6">
      {/* Header Cards & Quick AI Replenishment Planner */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Statistics block */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">Inventory Status</span>
              <span className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                <Layers className="h-5 w-5" />
              </span>
            </div>
            <h3 className="text-3xl font-bold mt-4 text-slate-850">{inventory.length}</h3>
            <p className="text-sm text-slate-500 mt-2">Unique SKUs active across aisles</p>
          </div>
          <div className="pt-4 border-t border-slate-50 flex justify-between text-xs font-mono text-slate-500 mt-4">
            <span>Critical Low Thresholds: {lowStockItems.length}</span>
            <span>Cold-chain Items: {inventory.filter(i => i.coldChain).length}</span>
          </div>
        </div>

        {/* Low Stock Alerts card */}
        <div className="bg-amber-50/70 p-6 rounded-2xl border border-amber-100/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-amber-800">Understock Alerts & Repurchase</span>
              <span className="p-2 bg-amber-100/80 text-amber-800 rounded-xl">
                <AlertTriangle className="h-5 w-5" />
              </span>
            </div>
            {lowStockItems.length > 0 ? (
              <div className="mt-3 space-y-2">
                <h4 className="text-lg font-bold text-amber-900">{lowStockItems.length} SKUs require reordering</h4>
                <div className="text-xs text-amber-800 line-clamp-2">
                  Items: {lowStockItems.map((i) => i.name).join(", ")}
                </div>
              </div>
            ) : (
              <div className="mt-4 text-slate-600 text-sm font-medium flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-emerald-600" />
                All active inventory balances exceed replenishment thresholds.
              </div>
            )}
          </div>
          <div className="mt-4">
            <button
              onClick={() => onTriggerAIRestockPlan(lowStockItems)}
              disabled={lowStockItems.length === 0 || aiLoading}
              className="w-full flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 disabled:bg-amber-200 text-white font-medium py-2.5 px-4 rounded-xl text-xs transition duration-150 shadow-sm"
              id="btn-ai-replenish"
            >
              <Sparkles className="h-4 w-4" />
              {aiLoading ? "Generating AI Restock Plan..." : "Draft Restock Orders via AI"}
            </button>
          </div>
        </div>

        {/* NEW: Predictive Stockout Alerts Card */}
        <div className={`p-6 rounded-2xl border transition-all duration-300 flex flex-col justify-between ${
          predictiveStockouts.length > 0 
            ? "bg-rose-50/70 border-rose-200/80 text-rose-900" 
            : "bg-emerald-50/40 border-emerald-100 text-emerald-900"
        }`}>
          <div>
            <div className="flex items-center justify-between">
              <span className={`text-sm font-medium ${predictiveStockouts.length > 0 ? "text-rose-800" : "text-emerald-800"}`}>
                Predictive Runouts (24h)
              </span>
              <span className={`p-2 rounded-xl ${predictiveStockouts.length > 0 ? "bg-rose-100 text-rose-800" : "bg-emerald-100/80 text-emerald-850"}`}>
                <AlertTriangle className="h-5 w-5" />
              </span>
            </div>
            
            {predictiveStockouts.length > 0 ? (
              <div className="mt-3 space-y-2">
                <h4 className="text-lg font-black tracking-tight text-rose-950">{predictiveStockouts.length} SKUs At Risk</h4>
                <p className="text-[11px] text-rose-700 leading-relaxed font-medium">
                  Runout predicted within 24 hours under a <b>{demandMultiplier}x</b> demand factor.
                </p>
                <div className="text-[10px] bg-rose-100/50 text-rose-950 px-2 py-1 rounded font-mono font-bold truncate">
                  Soonest: {predictiveStockouts.slice(0, 2).map(i => `${i.name.split(" ")[0]} (${getHoursUntilStockout(i)}h)`).join(", ")}
                </div>
              </div>
            ) : (
              <div className="mt-4 text-emerald-850 text-xs font-semibold space-y-1.5">
                <div className="flex items-center gap-1.5 text-emerald-800">
                  <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Velocity stable.</span>
                </div>
                <p className="text-[10px] text-emerald-600 font-normal leading-snug">
                  All active items are projected to remain in-stock for at least 24 hours.
                </p>
              </div>
            )}
          </div>
          <div className="mt-4">
            <button
              onClick={() => setFilterPredictive(!filterPredictive)}
              className={`w-full py-2 px-3 rounded-lg text-xs font-bold transition duration-150 flex items-center justify-center gap-1.5 shadow-sm border ${
                filterPredictive
                  ? "bg-rose-600 text-white border-rose-700 hover:bg-rose-700"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
              }`}
            >
              <span>{filterPredictive ? "Show All SKUs" : "Filter Runouts"}</span>
            </button>
          </div>
        </div>

        {/* Quick Physical Stock Audit Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">Physical Stock Audit Log</span>
              <span className="p-2 bg-slate-50 text-slate-600 rounded-xl">
                <ClipboardList className="h-5 w-5" />
              </span>
            </div>
            <div className="mt-4 space-y-3">
              <h4 className="text-sm font-semibold text-slate-700">Latest manual audit logs:</h4>
              <div className="space-y-2 max-h-24 overflow-y-auto text-xs font-mono">
                {auditLogs.slice(-2).reverse().map((log) => (
                  <div key={log.id} className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                    <div className="font-semibold text-slate-800 flex justify-between">
                      <span className="truncate max-w-[120px]">{log.itemName}</span>
                      <span className="text-blue-600">{log.previousQty} → {log.newQty}</span>
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5 flex justify-between">
                      <span>By: {log.handledBy}</span>
                      <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                    </div>
                  </div>
                ))}
                {auditLogs.length === 0 && <span className="text-slate-400">No recent physical audits.</span>}
              </div>
            </div>
          </div>
          <button
            onClick={() => {
              if (inventory.length > 0) {
                // Select first random item to audit for demo
                onAuditItem(inventory[Math.floor(Math.random() * inventory.length)].id);
              }
            }}
            className="w-full mt-4 flex items-center justify-center gap-2 border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium py-2 px-4 rounded-xl text-xs transition"
          >
            <RefreshCw className="h-3.5 w-3.5 text-slate-400 animate-spin-slow" />
            Random Spot Physical Check
          </button>
        </div>
      </div>

      {/* AI RESTOCK PLAN PREVIEW BLOCK */}
      {aiReplenishResult && (
        <div className="bg-gradient-to-r from-amber-500/10 via-amber-600/5 to-slate-200/40 border border-amber-200/70 p-6 rounded-2xl shadow-sm relative overflow-hidden transition-all duration-300">
          <div className="absolute right-4 top-4 text-amber-500/20">
            <Sparkles className="h-32 w-32" />
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 bg-amber-500 text-white rounded-lg">
                <Sparkles className="h-4 w-4" />
              </div>
              <h3 className="font-bold text-amber-950 text-base">Gemini Pro AI Procurement & Replenishment Plan</h3>
              <span className="text-[10px] bg-amber-200 text-amber-900 border border-amber-300 px-2 py-0.5 rounded-full font-mono font-medium">Draft Strategy Ready</span>
            </div>
            
            <div className="bg-white/95 border border-slate-100 p-4 rounded-xl prose prose-sm max-w-none text-slate-700 shadow-inner max-h-96 overflow-y-auto leading-relaxed whitespace-pre-wrap font-sans text-xs">
              {aiReplenishResult}
            </div>

            <div className="flex justify-end gap-3 mt-4 text-xs font-medium">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(aiReplenishResult);
                  alert("Procurement plan copied to clipboard!");
                }}
                className="bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 py-2 px-4 rounded-xl transition shadow-sm"
              >
                Copy to Clipboard
              </button>
              <button
                onClick={() => window.print()}
                className="bg-amber-600 text-white hover:bg-amber-700 py-2 px-4 rounded-xl transition shadow-sm"
              >
                Print PO Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SEARCH AND CONTROLS */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
        {/* Predictive Stockout Simulator Panel */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-250 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h4 className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-indigo-600 animate-pulse" /> 
              <span>Predictive Stockout Simulation Dashboard</span>
            </h4>
            <p className="text-[10px] text-slate-500 leading-snug">
              Stress-test dark-store inventory by dynamically scaling consumption. Highlight SKUs likely to run out within 24 hours.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 select-none">
            <span className="text-[10px] uppercase font-mono font-bold text-slate-450 tracking-wider mr-1">Demand Multiplier:</span>
            {[
              { label: "Quiet (0.5x)", val: 0.5 },
              { label: "Normal (1.0x)", val: 1.0 },
              { label: "Rush hour (1.8x)", val: 1.8 },
              { label: "Festive Blitz (3.0x)", val: 3.0 },
            ].map((cfg) => (
              <button
                key={cfg.val}
                type="button"
                onClick={() => setDemandMultiplier(cfg.val)}
                className={`py-1.5 px-2.5 rounded-lg text-[10px] font-bold transition duration-150 border uppercase ${
                  demandMultiplier === cfg.val
                    ? "bg-indigo-600 text-white border-indigo-750 font-extrabold shadow-sm"
                    : "bg-white text-slate-650 hover:bg-slate-100 border-slate-200"
                }`}
              >
                {cfg.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="h-4.5 w-4.5" />
            </span>
            <input
              type="text"
              placeholder="Search SKUs by name, barcode ID, or category..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 text-slate-800 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              id="search-inventory"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              className="bg-white border border-slate-200 px-3 py-2.5 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              id="filter-category"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <label className="flex items-center gap-2 cursor-pointer bg-slate-50 px-3 py-2.5 rounded-xl border border-slate-200 select-none text-xs text-slate-700 hover:bg-slate-100/50 transition">
              <input
                type="checkbox"
                checked={filterLowStock}
                onChange={(e) => setFilterLowStock(e.target.checked)}
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                id="checkbox-low-stock"
              />
              <span className="font-semibold text-rose-600 flex items-center gap-1">
                <AlertTriangle className="h-3.5 w-3.5" /> Out of stock / Low alerts
              </span>
            </label>

            <button
              onClick={() => setShowAddModal(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 px-4 rounded-xl text-xs transition flex items-center gap-1.5 shadow-sm"
              id="btn-add-sku"
            >
              <Plus className="h-4 w-4" /> Add SKU
            </button>
          </div>
        </div>

        {/* INVENTORY TABLE */}
        <div className="overflow-x-auto border border-slate-100 rounded-xl">
          <table className="min-w-full divide-y divide-slate-100 text-left">
            <thead className="bg-slate-50 font-semibold text-slate-700 text-xs">
              <tr>
                <th className="px-5 py-3.5">SKU ID & Location</th>
                <th className="px-5 py-3.5">Item Name</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5 text-center">In-Stock Qty</th>
                <th className="px-5 py-3.5">Standard Supplier</th>
                <th className="px-5 py-3.5 text-center">Cold Chain</th>
                <th className="px-5 py-3.5 text-right font-medium text-slate-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-600 bg-white">
              {filteredInventory.map((item) => {
                const isUnderstock = item.quantity <= item.threshold;
                return (
                  <tr
                    key={item.id}
                    className={`hover:bg-slate-50/50 transition duration-150 ${
                      isUnderstock ? "bg-rose-50/20" : ""
                    }`}
                  >
                    <td className="px-5 py-4 font-mono">
                      <span className="font-semibold text-slate-800">{item.id}</span>
                      <div className="text-[10px] text-slate-400 mt-0.5">{item.binLocation}</div>
                    </td>
                    <td className="px-5 py-4 font-medium text-slate-900">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-slate-950">{item.name}</span>
                        {item.quantity > 0 && getHoursUntilStockout(item) <= 24 ? (
                          <span className="inline-flex items-center gap-1 text-[9px] bg-rose-600 text-white px-2 py-0.5 rounded font-mono font-bold animate-pulse uppercase select-none">
                            ⚠️ Runout in {getHoursUntilStockout(item)}h
                          </span>
                        ) : null}
                        {item.quantity === 0 && (
                          <span className="inline-flex items-center gap-1 text-[9px] bg-slate-900 text-slate-200 px-2 py-0.5 rounded font-mono font-bold uppercase select-none">
                            OUT OF STOCK
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-[10px] text-slate-500 font-medium font-sans">
                        <span>Audited: {item.lastAuditDate}</span>
                        <span className="text-slate-205 font-mono">|</span>
                        <span>Velocity: <strong className="text-slate-700">{getItemVelocity24h(item)}/day</strong></span>
                        <span className="text-slate-205 font-mono">|</span>
                        <span>Depletes in: <strong className={item.quantity === 0 ? "text-slate-400 font-bold" : getHoursUntilStockout(item) <= 24 ? "text-rose-600 font-bold animate-pulse" : "text-slate-600"}>
                          {item.quantity === 0 ? "Expired" : getHoursUntilStockout(item) > 100 ? "Stable (>72h)" : `${getHoursUntilStockout(item)} hours`}
                        </strong></span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="px-2 py-1 bg-slate-100 text-slate-700 rounded-full font-medium text-[10px]">
                        {item.category}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-center">
                      {adjustingItemId === item.id ? (
                        <div className="flex items-center justify-center gap-1.5 max-w-[120px] mx-auto bg-slate-50 p-1.5 rounded-lg border border-slate-200">
                          <input
                            type="number"
                            className="bg-white border border-slate-200 text-center w-14 rounded p-1 text-xs font-bold"
                            value={adjustAmount}
                            onChange={(e) => setAdjustAmount(parseInt(e.target.value) || 0)}
                          />
                          <button
                            onClick={() => handleManualAuditSubmit(item.id)}
                            className="bg-emerald-600 text-white rounded p-1 hover:bg-emerald-700"
                            title="Save Manual Audit"
                          >
                            <span className="text-[10px] font-bold px-1">Save</span>
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center gap-2">
                          <span
                            className={`font-mono text-sm font-bold ${
                              isUnderstock ? "text-rose-600" : "text-emerald-700"
                            }`}
                          >
                            {item.quantity}
                          </span>
                          <span className="text-slate-400 text-[10px]">{item.unit}</span>
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-4 font-medium text-slate-500">{item.supplier}</td>
                    <td className="px-5 py-4 text-center">
                      {item.coldChain ? (
                        <span className="inline-flex items-center gap-1 text-[10px] text-blue-600 bg-blue-50 px-2 py-0.5 border border-blue-100 rounded-md font-semibold font-mono">
                          ❄️ Cold Chained
                        </span>
                      ) : (
                        <span className="text-slate-300 font-mono">-</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {adjustingItemId === item.id ? (
                          <div className="flex flex-col gap-1 items-end w-full max-w-[200px]">
                            <input
                              type="text"
                              placeholder="Reason (damage, audit)"
                              className="w-full bg-slate-50 border border-slate-200 rounded p-1 text-[10px]"
                              value={adjustNotes}
                              onChange={(e) => setAdjustNotes(e.target.value)}
                            />
                            <button
                              onClick={() => setAdjustingItemId(null)}
                              className="text-slate-400 hover:text-slate-600 text-[10px] underline"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <>
                            <button
                              onClick={() => {
                                onUpdateQuantity(item.id, 10, "Manual manager quick restocking");
                              }}
                              className="p-1 px-2 border border-slate-200 hover:bg-slate-50 text-indigo-600 hover:text-indigo-850 rounded-lg flex items-center gap-0.5"
                              title="Restock +10"
                            >
                              <Plus className="h-3 w-3" /> <span className="text-[10px] font-semibold">+10</span>
                            </button>
                            <button
                              onClick={() => {
                                onUpdateQuantity(item.id, -1, "Outbound dispatch manual correction");
                              }}
                              className="p-1 border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-slate-800 rounded-lg"
                              title="Decrease -1 (shrinkage)"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <button
                              onClick={() => {
                                setAdjustingItemId(item.id);
                                setAdjustAmount(item.quantity);
                              }}
                              className="p-1 border border-indigo-200 bg-indigo-50/50 hover:bg-indigo-50 text-indigo-700 hover:text-indigo-900 rounded-lg text-[10px] font-semibold px-2"
                              title="Set Exact Audit Level"
                            >
                              Manual Audit
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredInventory.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-slate-400">
                    No active SKUs found matches current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* NEW SKU MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800 text-base">Register New SKU</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4 text-xs font-semibold text-slate-700">
              <div className="space-y-1">
                <label className="block text-slate-600 font-semibold mb-1">Item SKU Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Premium Avocado Box (3x)"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-slate-800"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-slate-600 font-semibold mb-1">Category</label>
                  <select
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none"
                    value={newCat}
                    onChange={(e) => setNewCat(e.target.value as any)}
                  >
                    {categories.slice(1).map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-slate-600 font-semibold mb-1 font-mono text-slate-500">Bin Location</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Aisle-2, Shelf C3"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={newBin}
                    onChange={(e) => setNewBin(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Initial Qty</label>
                  <input
                    type="number"
                    min="0"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5"
                    value={newQty}
                    onChange={(e) => setNewQty(parseInt(e.target.value) || 0)}
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Unit</label>
                  <input
                    type="text"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5"
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-rose-600 font-semibold mb-1">Alert Threshold</label>
                  <input
                    type="number"
                    min="1"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5"
                    value={newThreshold}
                    onChange={(e) => setNewThreshold(parseInt(e.target.value) || 5)}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-slate-600 font-semibold mb-1">Preferred Vendor Supplier</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Lakeside Wholesale Co"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5"
                  value={newSupplier}
                  onChange={(e) => setNewSupplier(e.target.value)}
                />
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-3 select-none">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newCold}
                    onChange={(e) => setNewCold(e.target.checked)}
                    className="rounded border-slate-300 text-blue-600"
                  />
                  <span className="text-sm font-semibold text-blue-600 flex items-center gap-1">❄️ Cold-chain critical SKU</span>
                </label>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="bg-slate-100 text-slate-700 font-semibold py-2 px-4 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-indigo-600 text-white hover:bg-indigo-700 font-bold py-2 px-4 rounded-lg"
                  >
                    Save SKU
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
