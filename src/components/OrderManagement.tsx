import React, { useState } from "react";
import { DarkStoreOrder, OrderStatus, InventoryItem, StaffMember } from "../types";
import { 
  ArrowDownLeft, 
  ArrowUpRight, 
  Clock, 
  Truck, 
  CheckCircle,
  PackageCheck,
  PackageOpen,
  User,
  Plus,
  Compass,
  AlertCircle
} from "lucide-react";

interface OrderManagementProps {
  orders: DarkStoreOrder[];
  staff: StaffMember[];
  inventory: InventoryItem[];
  onUpdateOrderStatus: (id: string, nextStatus: OrderStatus) => void;
  onAssignPickerAndCourier: (id: string, pickerName: string, courierName: string) => void;
  onAddNewManualOrder: (order: Omit<DarkStoreOrder, "id" | "timestamp">) => void;
}

export const OrderManagement: React.FC<OrderManagementProps> = ({
  orders,
  staff,
  inventory,
  onUpdateOrderStatus,
  onAssignPickerAndCourier,
  onAddNewManualOrder,
}) => {
  const [activeTab, setActiveTab] = useState<"all" | "outbound" | "inbound">("all");
  const [showNewOrderModal, setShowNewOrderModal] = useState(false);

  // New manual order form state
  const [newType, setNewType] = useState<"outbound" | "inbound">("outbound");
  const [newDest, setNewDest] = useState("");
  const [newInstructions, setNewInstructions] = useState("");
  const [selectedItems, setSelectedItems] = useState<{ itemId: string; quantity: number }[]>([]);
  const [currentItemSelect, setCurrentItemSelect] = useState("");
  const [currentItemQty, setCurrentItemQty] = useState(1);

  // Assignment states per order in rows
  const [assigningOrderId, setAssigningOrderId] = useState<string | null>(null);
  const [tempPicker, setTempPicker] = useState("");
  const [tempCourier, setTempCourier] = useState("");

  const filteredOrders = orders.filter((o) => {
    if (activeTab === "all") return true;
    return o.type === activeTab;
  });

  const getStatusStyle = (status: OrderStatus) => {
    switch (status) {
      case "pending":
        return { bg: "bg-amber-100/70 text-amber-800 border-amber-200", label: "Pending" };
      case "received":
        return { bg: "bg-teal-50 text-teal-800 border-teal-100", label: "Received" };
      case "picking":
        return { bg: "bg-blue-50 text-blue-800 border-blue-100", label: "In Picking" };
      case "packed":
        return { bg: "bg-purple-50 text-purple-800 border-purple-100", label: "Packed" };
      case "dispatched":
        return { bg: "bg-indigo-50 text-indigo-800 border-indigo-100 animate-pulse", label: "Dispatched & Live" };
      case "completed":
        return { bg: "bg-emerald-50 text-emerald-800 border-emerald-100", label: "Delivered" };
    }
  };

  const handleAddItemToForm = () => {
    if (!currentItemSelect) return;
    const existing = selectedItems.find((i) => i.itemId === currentItemSelect);
    if (existing) {
      setSelectedItems(
        selectedItems.map((i) =>
          i.itemId === currentItemSelect ? { ...i, quantity: i.quantity + currentItemQty } : i
        )
      );
    } else {
      setSelectedItems([...selectedItems, { itemId: currentItemSelect, quantity: currentItemQty }]);
    }
    setCurrentItemSelect("");
    setCurrentItemQty(1);
  };

  const handleRemoveItemFromForm = (itemId: string) => {
    setSelectedItems(selectedItems.filter((i) => i.itemId !== itemId));
  };

  const handleManualOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedItems.length === 0 || !newDest) return;

    const formattedItems = selectedItems.map((formItem) => {
      const dbItem = inventory.find((it) => it.id === formItem.itemId);
      return {
        itemId: formItem.itemId,
        itemName: dbItem ? dbItem.name : "Unknown Item",
        quantity: formItem.quantity,
      };
    });

    onAddNewManualOrder({
      type: newType,
      status: "pending",
      originOrDestination: newDest,
      instructions: newInstructions,
      items: formattedItems,
    });

    // Reset Form
    setNewDest("");
    setNewInstructions("");
    setSelectedItems([]);
    setShowNewOrderModal(false);
  };

  const handleApplyAssignment = (orderId: string) => {
    onAssignPickerAndCourier(orderId, tempPicker, tempCourier);
    setAssigningOrderId(null);
    setTempPicker("");
    setTempCourier("");
  };

  return (
    <div className="space-y-6">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex items-center gap-3">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Unfulfilled Queue</div>
            <div className="text-xl font-bold text-slate-800">
              {orders.filter((o) => o.status !== "completed").length} orders
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex items-center gap-3">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
            <PackageCheck className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">In-Progress Picking</div>
            <div className="text-xl font-bold text-slate-800">
              {orders.filter((o) => o.status === "picking" || o.status === "packed").length} orders
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex items-center gap-3">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
            <Truck className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Dispatched (transit)</div>
            <div className="text-xl font-bold text-slate-800">
              {orders.filter((o) => o.status === "dispatched").length} riders out
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex items-center gap-3">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
            <CheckCircle className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Operations Success</div>
            <div className="text-xl font-bold text-slate-800">
              {orders.filter((o) => o.status === "completed").length} fulfilled
            </div>
          </div>
        </div>
      </div>

      {/* Main Panel */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
        {/* Navigation Tab and Manual Order Button */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-150 pb-4">
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl w-fit self-start">
            <button
              onClick={() => setActiveTab("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-tight transition ${
                activeTab === "all" ? "bg-white text-slate-800 shadow-xs" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              All Directives
            </button>
            <button
              onClick={() => setActiveTab("outbound")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-tight transition flex items-center gap-1 ${
                activeTab === "outbound" ? "bg-white text-rose-800 shadow-xs" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <ArrowUpRight className="h-3.5 w-3.5 text-rose-500" /> Outbound Delivery
            </button>
            <button
              onClick={() => setActiveTab("inbound")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-tight transition flex items-center gap-1 ${
                activeTab === "inbound" ? "bg-white text-emerald-800 shadow-xs" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <ArrowDownLeft className="h-3.5 w-3.5 text-emerald-500" /> Inbound Restock
            </button>
          </div>

          <button
            onClick={() => {
              setSelectedItems([]);
              setShowNewOrderModal(true);
            }}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="h-4 w-4" /> Create Manual Order
          </button>
        </div>

        {/* Orders Layout */}
        <div className="space-y-4">
          {filteredOrders.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-sm">
              No active dark store orders fit the selection.
            </div>
          ) : (
            filteredOrders.map((order) => {
              const statusStyle = getStatusStyle(order.status);
              const isOutbound = order.type === "outbound";

              return (
                <div
                  key={order.id}
                  className="border border-slate-150 rounded-xl hover:border-slate-300 transition duration-150 shadow-xs bg-white overflow-hidden text-xs"
                >
                  {/* Item top card status bar */}
                  <div className="bg-slate-50 border-b border-slate-100 p-4 flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={`p-1.5 rounded-lg ${
                          isOutbound ? "bg-rose-50 text-rose-600" : "bg-emerald-50 text-emerald-600"
                        }`}
                      >
                        {isOutbound ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownLeft className="h-4 w-4" />}
                      </span>
                      <span className="font-mono font-bold text-slate-800 text-sm">{order.id}</span>
                      <span className="text-slate-400 font-medium">|</span>
                      <span className="text-slate-500 font-mono text-[11px]">
                        {new Date(order.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span
                        className={`px-2.5 py-1 text-[10px] font-bold rounded-full border ${statusStyle.bg}`}
                      >
                        {statusStyle.label}
                      </span>
                      
                      {/* Flow status forwarders */}
                      <div className="flex items-center gap-1">
                        {order.status === "pending" && (
                          <button
                            onClick={() => onUpdateOrderStatus(order.id, order.type === "inbound" ? "received" : "picking")}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-2.5 py-1 rounded-lg text-[10px] transition"
                          >
                            {order.type === "inbound" ? "Accept Delivery" : "Start Picking"}
                          </button>
                        )}
                        {order.status === "picking" && (
                          <button
                            onClick={() => onUpdateOrderStatus(order.id, "packed")}
                            className="bg-purple-600 hover:bg-purple-700 text-white font-bold px-2.5 py-1 rounded-lg text-[10px] transition"
                          >
                            Mark Packed
                          </button>
                        )}
                        {order.status === "packed" && (
                          <button
                            onClick={() => onUpdateOrderStatus(order.id, "dispatched")}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-2.5 py-1 rounded-lg text-[10px] transition"
                          >
                            Hand off to Courier
                          </button>
                        )}
                        {order.status === "dispatched" && (
                          <button
                            onClick={() => onUpdateOrderStatus(order.id, "completed")}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-2.5 py-1 rounded-lg text-[10px] transition"
                          >
                            Complete Delivery
                          </button>
                        )}
                        {order.status === "received" && (
                          <button
                            onClick={() => onUpdateOrderStatus(order.id, "completed")}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-2.5 py-1 rounded-lg text-[10px] transition"
                          >
                            Stock Shelves & Close
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-4 grid grid-cols-1 md:grid-cols-12 gap-4">
                    {/* Items List */}
                    <div className="md:col-span-4 space-y-2">
                      <div className="text-slate-400 font-bold uppercase text-[9px] tracking-wider mb-1 flex items-center gap-1">
                        <PackageOpen className="h-3.5 w-3.5" /> Order Manifest List
                      </div>
                      <div className="bg-slate-50/50 p-2.5 rounded-lg border border-slate-100 max-h-32 overflow-y-auto space-y-1.5">
                        {order.items.map((it, i) => (
                          <div key={i} className="flex justify-between font-medium text-slate-700 text-xs">
                            <span className="truncate pr-2">{it.itemName}</span>
                            <span className="font-mono text-slate-500 font-bold bg-slate-200/60 px-1.5 py-0.2 rounded">
                              x{it.quantity}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Metadata column */}
                    <div className="md:col-span-4 space-y-3">
                      <div>
                        <div className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">
                          {isOutbound ? "Destination Address" : "Incoming Vendor"}
                        </div>
                        <div className="font-semibold text-slate-800 mt-0.5 text-sm">
                          {order.originOrDestination}
                        </div>
                      </div>

                      {order.instructions && (
                        <div>
                          <div className="text-slate-400 font-bold uppercase text-[9px] tracking-wider flex items-center gap-0.5">
                            <AlertCircle className="h-3 w-3 text-slate-400" /> Instructions
                          </div>
                          <div className="text-[10px] italic text-slate-650 mt-0.5 mt-0.5">
                            "{order.instructions}"
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Duty Assignments & Actions */}
                    <div className="md:col-span-4 bg-slate-50 p-3.5 rounded-xl border border-slate-100 space-y-2 flex flex-col justify-between">
                      {assigningOrderId === order.id ? (
                        <div className="space-y-2 text-[11px]">
                          <div className="font-bold text-indigo-900">Assign Operational Staff</div>
                          <div>
                            <label className="block text-slate-500 text-[10px] mb-1">Select Picker/Receiver:</label>
                            <select
                              value={tempPicker}
                              onChange={(e) => setTempPicker(e.target.value)}
                              className="w-full bg-white border border-slate-200 p-1 rounded font-medium focus:ring-1 focus:ring-indigo-500"
                            >
                              <option value="">-- No Assignment --</option>
                              {staff.filter(s => s.role.includes("Picker") || s.role.includes("Receiver")).map(s => (
                                <option key={s.id} value={s.name}>{s.name} ({s.role})</option>
                              ))}
                            </select>
                          </div>
                          {isOutbound && (
                            <div>
                              <label className="block text-slate-500 text-[10px] mb-1">Select Dispatch Rider:</label>
                              <select
                                value={tempCourier}
                                onChange={(e) => setTempCourier(e.target.value)}
                                className="w-full bg-white border border-slate-200 p-1 rounded font-medium focus:ring-1 focus:ring-indigo-500"
                              >
                                <option value="">-- No Assignment --</option>
                                {staff.filter(s => s.role.includes("Courier")).map(s => (
                                  <option key={s.id} value={s.name}>{s.name}</option>
                                ))}
                              </select>
                            </div>
                          )}
                          <div className="flex gap-2 justify-end pt-1">
                            <button
                              onClick={() => setAssigningOrderId(null)}
                              className="text-slate-500 hover:text-slate-700 underline text-[10px] font-medium"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handleApplyAssignment(order.id)}
                              className="bg-indigo-600 hover:bg-indigo-700 text-white px-2 py-1 rounded text-[10px] font-bold shadow-xs"
                            >
                              Assign Crew
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-1.5 h-full flex flex-col justify-between">
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5 text-[11px]">
                              <User className="h-3.5 w-3.5 text-slate-500" />
                              <span className="text-slate-400">Picker:</span>{" "}
                              <span className="font-bold text-slate-700">{order.picker || "Vacant"}</span>
                            </div>
                            {isOutbound && (
                              <div className="flex items-center gap-1.5 text-[11px]">
                                <Truck className="h-3.5 w-3.5 text-slate-500" />
                                <span className="text-slate-400">Courier:</span>{" "}
                                <span className="font-bold text-slate-700">{order.courierName || "Vacant"}</span>
                              </div>
                            )}
                          </div>

                          <button
                            onClick={() => {
                              setAssigningOrderId(order.id);
                              setTempPicker(order.picker || "");
                              setTempCourier(order.courierName || "");
                            }}
                            className="w-full mt-2 border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-700 font-semibold py-1 rounded-lg text-[10px] text-center"
                          >
                            Change Assignment
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* NEW ORDER MODAL */}
      {showNewOrderModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800 text-base">Register Direct New Order</h3>
              <button
                onClick={() => setShowNewOrderModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleManualOrderSubmit} className="space-y-4 text-xs font-semibold text-slate-700">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-600 mb-1">Order Direction</label>
                  <select
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none"
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as any)}
                  >
                    <option value="outbound">Outbound Delivery (Customer)</option>
                    <option value="inbound">Inbound Replenishment (Supplier)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 mb-1">
                    {newType === "outbound" ? "Customer Address Details" : "Vendor Contact Name"}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={newType === "outbound" ? "e.g., 442 Pine Ave" : "e.g., Lakeside Dairy"}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    value={newDest}
                    onChange={(e) => setNewDest(e.target.value)}
                  />
                </div>
              </div>

              {/* Items inclusion manager */}
              <div className="bg-slate-50 p-4 border border-slate-200 rounded-xl space-y-3">
                <div className="text-slate-700 font-bold">Incorporate Items Form</div>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <select
                      className="w-full bg-white border border-slate-200 p-2 rounded-lg"
                      value={currentItemSelect}
                      onChange={(e) => setCurrentItemSelect(e.target.value)}
                    >
                      <option value="">-- Choose active SKU stock --</option>
                      {inventory.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.id} - {item.name} ({item.quantity} in-stock)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="w-20">
                    <input
                      type="number"
                      min="1"
                      className="w-full bg-white border border-slate-200 p-2 rounded-lg text-center"
                      value={currentItemQty}
                      onChange={(e) => setCurrentItemQty(parseInt(e.target.value) || 1)}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddItemToForm}
                    className="bg-indigo-600 text-white rounded-lg px-3 py-2 text-xs font-bold font-sans hover:bg-indigo-700"
                  >
                    Add
                  </button>
                </div>

                {/* Form Added Items List */}
                <div className="my-2 border border-slate-200/60 rounded-md bg-white p-2 max-h-28 overflow-y-auto space-y-1">
                  {selectedItems.map((selected, i) => {
                    const match = inventory.find((it) => it.id === selected.itemId);
                    return (
                      <div key={i} className="flex justify-between items-center text-[11px] font-medium text-slate-800">
                        <span>
                          {match?.name || "Unknown SKU"} <span className="text-slate-400">({selected.itemId})</span>
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="font-bold">x{selected.quantity}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveItemFromForm(selected.itemId)}
                            className="text-red-500 hover:text-red-700 font-bold text-[10px]"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  {selectedItems.length === 0 && (
                    <span className="text-slate-405 text-[10px]">No items selected for this order.</span>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Operational Instructions (Optional)</label>
                <textarea
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none"
                  rows={2}
                  placeholder="e.g. Temperature-sensitive transport required. Hand to manager."
                  value={newInstructions}
                  onChange={(e) => setNewInstructions(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowNewOrderModal(false)}
                  className="bg-slate-100 text-slate-700 py-2 px-4 rounded-lg font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={selectedItems.length === 0}
                  className="bg-indigo-650 hover:bg-indigo-755 disabled:bg-slate-200 text-white px-5 py-2 rounded-lg font-bold transition shadow-xs"
                >
                  Dispatch Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
