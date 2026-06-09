import { useState, useEffect } from "react";
import { 
  InventoryItem, 
  DarkStoreOrder, 
  StaffMember, 
  ShiftSchedule, 
  AuditLog, 
  ComplianceCheck, 
  DarkStorePerformanceKPIs 
} from "./types";
import { 
  INITIAL_INVENTORY, 
  INITIAL_ORDERS, 
  INITIAL_STAFF, 
  INITIAL_SHIFTS, 
  INITIAL_COMPLIANCE, 
  INITIAL_AUDIT_LOGS, 
  INITIAL_KPIS 
} from "./data";
import { InventoryControl } from "./components/InventoryControl";
import { OrderManagement } from "./components/OrderManagement";
import { StaffManagement } from "./components/StaffManagement";
import { HygieneCompliance } from "./components/HygieneCompliance";
import { KPIAnalytics } from "./components/KPIAnalytics";
import { AICopilot } from "./components/AICopilot";

import { 
  Layers, 
  Truck, 
  Users, 
  ShieldCheck, 
  BarChart3, 
  Sparkles, 
  Store, 
  Activity, 
  Clock, 
  AlertOctagon, 
  Info,
  RotateCcw
} from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<"inventory" | "orders" | "staff" | "compliance" | "analytics" | "ai">("inventory");

  // State elements
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [orders, setOrders] = useState<DarkStoreOrder[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [shifts, setShifts] = useState<ShiftSchedule[]>([]);
  const [compliance, setCompliance] = useState<ComplianceCheck[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [kpis, setKpis] = useState<DarkStorePerformanceKPIs>(INITIAL_KPIS);

  // AI loading / results states
  const [aiReplenishResult, setAiReplenishResult] = useState("");
  const [aiScheduleResult, setAiScheduleResult] = useState("");
  const [aiReportResult, setAiReportResult] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const savedInventory = localStorage.getItem("ds_inventory");
    const savedOrders = localStorage.getItem("ds_orders");
    const savedStaff = localStorage.getItem("ds_staff");
    const savedShifts = localStorage.getItem("ds_shifts");
    const savedCompliance = localStorage.getItem("ds_compliance");
    const savedAudits = localStorage.getItem("ds_audits");
    const savedKpis = localStorage.getItem("ds_kpis");

    setInventory(savedInventory ? JSON.parse(savedInventory) : INITIAL_INVENTORY);
    setOrders(savedOrders ? JSON.parse(savedOrders) : INITIAL_ORDERS);
    setStaff(savedStaff ? JSON.parse(savedStaff) : INITIAL_STAFF);
    setShifts(savedShifts ? JSON.parse(savedShifts) : INITIAL_SHIFTS);
    setCompliance(savedCompliance ? JSON.parse(savedCompliance) : INITIAL_COMPLIANCE);
    setAuditLogs(savedAudits ? JSON.parse(savedAudits) : INITIAL_AUDIT_LOGS);
    setKpis(savedKpis ? JSON.parse(savedKpis) : INITIAL_KPIS);
  }, []);

  // Sync back to localStorage helpers
  const saveInventory = (data: InventoryItem[]) => {
    setInventory(data);
    localStorage.setItem("ds_inventory", JSON.stringify(data));
  };

  const saveOrders = (data: DarkStoreOrder[]) => {
    setOrders(data);
    localStorage.setItem("ds_orders", JSON.stringify(data));
  };

  const saveStaff = (data: StaffMember[]) => {
    setStaff(data);
    localStorage.setItem("ds_staff", JSON.stringify(data));
  };

  const saveShifts = (data: ShiftSchedule[]) => {
    setShifts(data);
    localStorage.setItem("ds_shifts", JSON.stringify(data));
  };

  const saveCompliance = (data: ComplianceCheck[]) => {
    setCompliance(data);
    localStorage.setItem("ds_compliance", JSON.stringify(data));
  };

  const saveAudits = (data: AuditLog[]) => {
    setAuditLogs(data);
    localStorage.setItem("ds_audits", JSON.stringify(data));
  };

  const saveKpis = (data: DarkStorePerformanceKPIs) => {
    setKpis(data);
    localStorage.setItem("ds_kpis", JSON.stringify(data));
  };

  // State manipulation Handlers

  // 1. Update SKU Stock levels (audit adjustments)
  const handleUpdateQuantity = (id: string, amount: number, notes?: string) => {
    const target = inventory.find((i) => i.id === id);
    if (!target) return;

    const previousQty = target.quantity;
    // Prevent underflow
    const newQty = Math.max(0, previousQty + amount);

    const updatedInv = inventory.map((item) =>
      item.id === id 
        ? { ...item, quantity: newQty, lastAuditDate: new Date().toISOString().split("T")[0] } 
        : item
    );
    saveInventory(updatedInv);

    // Create physical audit entry
    const newAuditLog: AuditLog = {
      id: `AUD-${Math.floor(Math.random() * 900) + 100}`,
      itemId: id,
      itemName: target.name,
      type: amount < 0 ? "damaged" : "replenished",
      previousQty,
      newQty,
      timestamp: new Date().toISOString(),
      handledBy: "Store Manager",
      notes: notes || "Spot physical adjustment",
    };
    saveAudits([...auditLogs, newAuditLog]);

    // Recalculate KPI metrics (Accuracy & Shrinkage)
    if (amount < 0) {
      const addedShrinkage = Math.abs(amount) * 8.5; // weight price cost $8.50 per unit
      saveKpis({
        ...kpis,
        shrinkage: parseFloat((kpis.shrinkage + addedShrinkage).toFixed(2)),
      });
    }
  };

  // 2. Perform Single Item Audit Spot Check
  const handleAuditItem = (id: string) => {
    const target = inventory.find((i) => i.id === id);
    if (!target) return;

    const updatedInv = inventory.map((item) =>
      item.id === id ? { ...item, lastAuditDate: new Date().toISOString().split("T")[0] } : item
    );
    saveInventory(updatedInv);

    const newAuditLog: AuditLog = {
      id: `AUD-${Math.floor(Math.random() * 900) + 100}`,
      itemId: id,
      itemName: target.name,
      type: "audit",
      previousQty: target.quantity,
      newQty: target.quantity,
      timestamp: new Date().toISOString(),
      handledBy: "Store Manager",
      notes: "Verified physical bin matches virtual stock tracker record perfectly.",
    };
    saveAudits([...auditLogs, newAuditLog]);
  };

  // 3. Register New SKU Stock
  const handleAddNewItem = (itemProps: Omit<InventoryItem, "id" | "lastAuditDate">) => {
    const newId = `INV-${String(inventory.length + 1).padStart(3, "0")}`;
    const newItem: InventoryItem = {
      ...itemProps,
      id: newId,
      lastAuditDate: new Date().toISOString().split("T")[0],
    };
    saveInventory([...inventory, newItem]);

    const newAuditLog: AuditLog = {
      id: `AUD-${Math.floor(Math.random() * 900) + 100}`,
      itemId: newId,
      itemName: itemProps.name,
      type: "inbound",
      previousQty: 0,
      newQty: itemProps.quantity,
      timestamp: new Date().toISOString(),
      handledBy: "Store Manager",
      notes: "Newly integrated SKU registered on location aisles.",
    };
    saveAudits([...auditLogs, newAuditLog]);
  };

  // 4. Update Order Fulfillment Steps (SLA Tracking)
  const handleUpdateOrderStatus = (id: string, nextStatus: DarkStoreOrder["status"]) => {
    const updated = orders.map((order) => {
      if (order.id === id) {
        // Decrease stock on handoff if outbound is dispatched
        if (nextStatus === "dispatched" && order.type === "outbound") {
          order.items.forEach((ordItem) => {
            const dbItem = inventory.find((it) => it.id === ordItem.itemId);
            if (dbItem) {
              const prev = dbItem.quantity;
              dbItem.quantity = Math.max(0, dbItem.quantity - ordItem.quantity);
              
              // Log outbound physical reduction
              const outLog: AuditLog = {
                id: `AUD-${Math.floor(Math.random() * 900) + 100}`,
                itemId: ordItem.itemId,
                itemName: ordItem.itemName,
                type: "outbound",
                previousQty: prev,
                newQty: dbItem.quantity,
                timestamp: new Date().toISOString(),
                handledBy: order.picker || "SLA Dispatch Engine",
                notes: `Outbound delivery ord: ${order.id}`,
              };
              saveAudits([...auditLogs, outLog]);
            }
          });
          saveInventory([...inventory]);
        }

        // Increase stock if inbound replenishment is received and shelves stocked
        if (nextStatus === "completed" && order.type === "inbound") {
          order.items.forEach((ordItem) => {
            const dbItem = inventory.find((it) => it.id === ordItem.itemId);
            if (dbItem) {
              const prev = dbItem.quantity;
              dbItem.quantity = dbItem.quantity + ordItem.quantity;
              
              const inLog: AuditLog = {
                id: `AUD-${Math.floor(Math.random() * 900) + 100}`,
                itemId: ordItem.itemId,
                itemName: ordItem.itemName,
                type: "inbound",
                previousQty: prev,
                newQty: dbItem.quantity,
                timestamp: new Date().toISOString(),
                handledBy: order.picker || "SLA Inbound team",
                notes: `Vendor replenishment arrival: ${order.id}`,
              };
              saveAudits([...auditLogs, inLog]);
            }
          });
          saveInventory([...inventory]);
        }

        return { ...order, status: nextStatus };
      }
      return order;
    });
    saveOrders(updated);

    // Increment KPIs if successfully completed
    if (nextStatus === "completed") {
      saveKpis({
        ...kpis,
        ordersCount: kpis.ordersCount + 1,
        accuracy: parseFloat(Math.min(99.9, kpis.accuracy + 0.05).toFixed(2)),
      });
    }
  };

  // 5. Setup Order assignments
  const handleAssignPickerAndCourier = (id: string, pickerName: string, courierName: string) => {
    const updated = orders.map((o) =>
      o.id === id ? { ...o, picker: pickerName || undefined, courierName: courierName || undefined } : o
    );
    saveOrders(updated);
  };

  // 6. Manual Client Order Dispatch
  const handleAddNewManualOrder = (orderProps: Omit<DarkStoreOrder, "id" | "timestamp">) => {
    const newId = orderProps.type === "outbound" 
      ? `ORD-${Math.floor(Math.random() * 1000) + 9000}` 
      : `ORD-${Math.floor(Math.random() * 1000) + 8000}`;
    const newOrder: DarkStoreOrder = {
      ...orderProps,
      id: newId,
      timestamp: new Date().toISOString(),
    };
    saveOrders([...orders, newOrder]);
  };

  // 7. Add Staff members
  const handleAddStaffMember = (newStaffProps: Omit<StaffMember, "id" | "rating" | "productivityScore">) => {
    const newId = `STF-${String(staff.length + 1).padStart(2, "0")}`;
    const score = newStaffProps.role.includes("Courier") ? 19.5 : 101.5;
    const newMember: StaffMember = {
      ...newStaffProps,
      id: newId,
      productivityScore: score,
      rating: 4.8,
    };
    saveStaff([...staff, newMember]);
  };

  // 8. Set crew status (On Break / Active / Off)
  const handleUpdateStaffStatus = (id: string, nextStatus: StaffMember["status"]) => {
    const updated = staff.map((s) => (s.id === id ? { ...s, status: nextStatus } : s));
    saveStaff(updated);
  };

  // 9. Book manual shifts
  const handleAddNewShift = (shiftProps: Omit<ShiftSchedule, "id">) => {
    const newId = `SF-${String(shifts.length + 1).padStart(3, "0")}`;
    const newShift: ShiftSchedule = {
      ...shiftProps,
      id: newId,
    };
    saveShifts([...shifts, newShift]);
  };

  // 10. Toggle safety check pass states
  const handleToggleCheckStatus = (id: string, nextStatus: ComplianceCheck["status"]) => {
    const updated = compliance.map((c) =>
      c.id === id ? { ...c, status: nextStatus, lastChecked: new Date().toISOString() } : c
    );
    saveCompliance(updated);

    // Dynamically adjust hygiene KPI score rating
    const safeCount = updated.filter((c) => c.status === "Passed").length;
    const calculation = parseFloat((1 + (4 * (safeCount / updated.length))).toFixed(1));
    saveKpis({
      ...kpis,
      hygieneRating: calculation,
    });
  };

  // 11. Custom Compliance log
  const handleAddNewComplianceLog = (item: Omit<ComplianceCheck, "id" | "lastChecked">) => {
    const newId = `CMP-${String(compliance.length + 1).padStart(2, "0")}`;
    const newCheck: ComplianceCheck = {
      ...item,
      id: newId,
      lastChecked: new Date().toISOString(),
    };
    saveCompliance([...compliance, newCheck]);
  };

  // --- AI Co-pilot Trigger Actions ---

  // Action: Replenish Planning Suggestions (Gemini API)
  const handleTriggerAIRestockPlan = async (lowStockItems: InventoryItem[]) => {
    setAiLoading(true);
    setAiReplenishResult("");
    try {
      const res = await fetch("/api/ai/copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "replenish",
          payload: { items: lowStockItems },
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setAiReplenishResult(data.result);
      } else {
        alert(data.error || "Procurement failure. Ensure GEMINI_API_KEY is configured.");
      }
    } catch (err: any) {
      alert(`AI Procurement error: ${err.message}`);
    } finally {
      setAiLoading(false);
    }
  };

  // Action: Workforce Optimization Schedule Plan (Gemini API)
  const handleTriggerAISchedule = async (workload: "High" | "Normal" | "Low", focusArea: string) => {
    setAiLoading(true);
    setAiScheduleResult("");
    try {
      const res = await fetch("/api/ai/copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "schedule",
          payload: { staff, workloadLevel: workload, focusArea },
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setAiScheduleResult(data.result);
      } else {
        alert(data.error || "Rota balancing failed. Please try again.");
      }
    } catch (err: any) {
      alert(`AI scheduling connection failed: ${err.message}`);
    } finally {
      setAiLoading(false);
    }
  };

  // Action: Compile Daily Executive Business Report (Gemini API)
  const handleTriggerAIDailyReport = async (payload: any) => {
    setAiLoading(true);
    setAiReportResult("");
    try {
      const res = await fetch("/api/ai/copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "report",
          payload: {
            ...payload,
            inventoryCount: inventory.length,
            auditLog: auditLogs.slice(-3),
            compliance: compliance.slice(-3),
          },
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setAiReportResult(data.result);
      } else {
        alert(data.error || "Report compiling failed.");
      }
    } catch (err: any) {
      alert(`AI report error: ${err.message}`);
    } finally {
      setAiLoading(false);
    }
  };

  // Quick reset local storage back to seed data to let operators retry freely!
  const handleResetToSeeds = () => {
    if (confirm("Reset operations database to initial factory values? All local overrides will clear.")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="flex h-screen w-full bg-slate-100 font-sans text-slate-800 overflow-hidden antialiased">
      
      {/* Left Sidebar from the Design Theme */}
      <aside className="w-56 bg-slate-900 text-slate-100 flex flex-col shrink-0 border-r border-slate-950 select-none">
        <div className="p-4 border-b border-slate-700">
          <h1 className="text-lg font-bold tracking-tight text-blue-400">DARKSTORE.OS</h1>
          <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold font-mono">Ops Command Center</p>
        </div>
        
        <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
          {/* Inventory tab */}
          <button
            onClick={() => setActiveTab("inventory")}
            className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded transition duration-150 ${
              activeTab === "inventory"
                ? "bg-blue-600 text-white font-semibold"
                : "text-slate-300 hover:bg-slate-800 hover:text-white"
            }`}
          >
            <Layers className="h-4 w-4 shrink-0 text-slate-400" />
            <span>Inventory Control</span>
            {inventory.filter(i => i.quantity <= i.threshold).length > 0 && (
              <span className="ml-auto w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
            )}
          </button>

          {/* Orders / Dispatch Tab */}
          <button
            onClick={() => setActiveTab("orders")}
            className={`w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded transition duration-150 ${
              activeTab === "orders"
                ? "bg-blue-600 text-white font-semibold"
                : "text-slate-300 hover:bg-slate-800 hover:text-white"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Truck className="h-4 w-4 shrink-0 text-slate-400" />
              <span>Order Processing</span>
            </span>
            {orders.filter(o => o.status !== "completed").length > 0 && (
              <span className="bg-slate-800 text-slate-200 text-[9px] px-1.5 py-0.2 rounded font-bold font-mono">
                {orders.filter(o => o.status !== "completed").length}
              </span>
            )}
          </button>

          {/* Staff Tab */}
          <button
            onClick={() => setActiveTab("staff")}
            className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded transition duration-150 ${
              activeTab === "staff"
                ? "bg-blue-600 text-white font-semibold"
                : "text-slate-300 hover:bg-slate-800 hover:text-white"
            }`}
          >
            <Users className="h-4 w-4 shrink-0 text-slate-400" />
            <span>Staff & Scheduling</span>
          </button>

          {/* Compliance Tab */}
          <button
            onClick={() => setActiveTab("compliance")}
            className={`w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded transition duration-150 ${
              activeTab === "compliance"
                ? "bg-blue-600 text-white font-semibold"
                : "text-slate-300 hover:bg-slate-800 hover:text-white"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-slate-400" />
              <span>Safety & Hygiene</span>
            </span>
            {compliance.filter(c => c.status === "Action Required").length > 0 ? (
              <span className="bg-rose-950 text-rose-300 text-[9px] px-1.5 py-0.2 rounded-full font-bold">
                ALERT
              </span>
            ) : null}
          </button>

          {/* Analytics Overview Tab */}
          <button
            onClick={() => setActiveTab("analytics")}
            className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded transition duration-150 ${
              activeTab === "analytics"
                ? "bg-blue-600 text-white font-semibold"
                : "text-slate-300 hover:bg-slate-800 hover:text-white"
            }`}
          >
            <BarChart3 className="h-4 w-4 shrink-0 text-slate-400" />
            <span>Dashboard Overview</span>
          </button>

          {/* AI Copilot Tab */}
          <button
            onClick={() => setActiveTab("ai")}
            className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded transition duration-150 ${
              activeTab === "ai"
                ? "bg-indigo-700 text-white font-semibold"
                : "text-indigo-400 hover:bg-slate-850 hover:text-white"
            }`}
          >
            <Sparkles className="h-4 w-4 shrink-0 text-indigo-400 animate-pulse" />
            <span>Gemini Ops Desk</span>
          </button>
        </nav>

        {/* Shift User Info Profile at bottom */}
        <div className="p-4 bg-slate-800 border-t border-slate-700 mt-auto shadow-inner select-none">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-slate-600 border border-slate-500 flex items-center justify-center text-xs font-black text-white font-sans shrink-0">
              DK
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold leading-none text-white truncate">Dipak Kumar</p>
              <p className="text-[10px] text-slate-400 mt-1 truncate">Shift Lead • Floor A</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <main className="flex-1 flex flex-col min-w-0 bg-slate-100 overflow-hidden">
        
        {/* Top Header from the Design Theme */}
        <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 select-none">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-900">Store 3000 - Active</span>
            </div>
            <div className="h-6 w-px bg-slate-200"></div>
            <div className="flex items-center gap-4 text-xs">
              <span className="text-slate-500">Staffing: <b className="text-slate-900">{staff.filter(s => s.status === "Active").length}/{staff.length} Active</b></span>
              <span className="text-slate-500">Picking Rate: <b className="text-slate-900">84 items/hr</b></span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {/* Dynamic Status / Restocks badging from design theme */}
            {inventory.filter(i => i.quantity <= i.threshold).length > 0 ? (
              <div className="bg-orange-50 border border-orange-100 text-orange-700 text-[10px] font-bold px-2 py-1 rounded">
                {inventory.filter(i => i.quantity <= i.threshold).length} URGENT RESTOCKS
              </div>
            ) : (
              <div className="bg-emerald-50 border border-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-1 rounded">
                COLD CHAIN STABLE
              </div>
            )}

            <button
              onClick={handleResetToSeeds}
              className="text-xs bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 rounded font-medium transition duration-150 flex items-center gap-1.5"
            >
              <RotateCcw className="h-3 w.3" />
              <span>Reset Data</span>
            </button>
          </div>
        </header>

        {/* Tab views switcher page contents with scroll containment */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {activeTab === "inventory" && (
            <InventoryControl 
              inventory={inventory} 
              onUpdateQuantity={handleUpdateQuantity}
              onAuditItem={handleAuditItem}
              onAddNewItem={handleAddNewItem}
              auditLogs={auditLogs}
              onTriggerAIRestockPlan={handleTriggerAIRestockPlan}
              aiReplenishResult={aiReplenishResult}
              aiLoading={aiLoading}
            />
          )}

          {activeTab === "orders" && (
            <OrderManagement 
              orders={orders} 
              staff={staff}
              inventory={inventory}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              onAssignPickerAndCourier={handleAssignPickerAndCourier}
              onAddNewManualOrder={handleAddNewManualOrder}
            />
          )}

          {activeTab === "staff" && (
            <StaffManagement 
              staff={staff}
              shifts={shifts}
              onAddStaffMember={handleAddStaffMember}
              onUpdateStaffStatus={handleUpdateStaffStatus}
              onAddNewShift={handleAddNewShift}
              onTriggerAISchedule={handleTriggerAISchedule}
              aiScheduleResult={aiScheduleResult}
              aiLoading={aiLoading}
            />
          )}

          {activeTab === "compliance" && (
            <HygieneCompliance 
              checks={compliance}
              onToggleCheckStatus={handleToggleCheckStatus}
              onAddNewComplianceLog={handleAddNewComplianceLog}
            />
          )}

          {activeTab === "analytics" && (
            <KPIAnalytics 
              kpis={kpis} 
              staff={staff}
              inventory={inventory}
            />
          )}

          {activeTab === "ai" && (
            <AICopilot 
              inventory={inventory}
              orders={orders}
              auditLogs={auditLogs}
              compliance={compliance}
              kpis={kpis}
              onGenerateDailyReport={handleTriggerAIDailyReport}
              aiReportResult={aiReportResult}
              aiLoading={aiLoading}
            />
          )}
        </div>
      </main>
    </div>
  );
}
