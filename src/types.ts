/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface InventoryItem {
  id: string;
  name: string;
  category: "Fresh Produce" | "Dairy & Eggs" | "Beverages" | "Frozen Food" | "Dry Groceries" | "Household Items" | "Personal Care";
  quantity: number;
  unit: string;
  threshold: number; // Minimum qty before alert
  supplier: string;
  lastAuditDate: string;
  coldChain: boolean; // Indicates if temperature monitoring is critical
  binLocation: string; // Shelf, aisle code (e.g., Aisle-2, Bin-B)
}

export type OrderType = "inbound" | "outbound";

export type OrderStatus = "pending" | "received" | "picking" | "packed" | "dispatched" | "completed";

export interface OrderItem {
  itemId: string;
  itemName: string;
  quantity: number;
}

export interface DarkStoreOrder {
  id: string;
  type: OrderType;
  status: OrderStatus;
  items: OrderItem[];
  timestamp: string;
  courierName?: string;
  picker?: string;
  originOrDestination: string; // e.g. "Vendor: Fresh Farms" or "Customer: Apt 4B"
  instructions?: string;
}

export type StaffRole = "Store Manager" | "Inbound Receiver" | "Picker & Packer" | "Courier Captain" | "Compliance Marshal";

export interface StaffMember {
  id: string;
  name: string;
  role: StaffRole;
  status: "Active" | "Break" | "Off Duty";
  contact: string;
  productivityScore: number; // calculated order velocity or items/hour
  rating: number; // customer feedback or internal evaluation
}

export interface ShiftSchedule {
  id: string;
  staffId: string;
  staffName: string;
  role: StaffRole;
  day: string; // e.g. "Tomorrow"
  timeSlot: "Morning (06:00 - 14:00)" | "Evening (14:00 - 22:00)" | "Night (22:00 - 06:00)";
  assignedTask: string;
}

export interface AuditLog {
  id: string;
  itemId: string;
  itemName: string;
  type: "audit" | "replenished" | "damaged" | "outbound" | "inbound";
  previousQty: number;
  newQty: number;
  timestamp: string;
  handledBy: string;
  notes?: string;
}

export interface ComplianceCheck {
  id: string;
  name: string;
  category: "Cold-chain Temp Check" | "Hygiene & Sanitization" | "Pest Audit" | "Food Safety Certification" | "Regulatory Compliance";
  status: "Passed" | "Action Required" | "Pending Review";
  lastChecked: string;
  inspectedBy: string;
  details: string;
}

export interface DarkStorePerformanceKPIs {
  ordersCount: number;
  accuracy: number; // percentage (e.g., 99.4)
  avgDispatch: number; // minutes (e.g., 9.2)
  shrinkage: number; // total expense lost due to damage or theft (e.g. $240)
  hygieneRating: number; // 1-5 score (e.g., 4.8)
}
