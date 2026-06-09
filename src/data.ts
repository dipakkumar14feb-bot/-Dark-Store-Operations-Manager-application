import { InventoryItem, DarkStoreOrder, StaffMember, ShiftSchedule, AuditLog, ComplianceCheck, DarkStorePerformanceKPIs } from "./types";

// Initial set of dark store inventory items
export const INITIAL_INVENTORY: InventoryItem[] = [
  {
    id: "INV-001",
    name: "Organic Whole Milk 1L",
    category: "Dairy & Eggs",
    quantity: 45,
    unit: "bottles",
    threshold: 15,
    supplier: "Lakeside Creamery Ltd",
    lastAuditDate: "2026-06-08",
    coldChain: true,
    binLocation: "Cold-Aisle 1, Shelf B2",
  },
  {
    id: "INV-002",
    name: "Hass Avocados (Pack of 3)",
    category: "Fresh Produce",
    quantity: 6,
    unit: "packs",
    threshold: 12, // LOW STOCK - triggers alert
    supplier: "Global Fresh Imports",
    lastAuditDate: "2026-06-07",
    coldChain: false,
    binLocation: "Aisle-3, Bin C1",
  },
  {
    id: "INV-003",
    name: "Farm Fresh Eggs (Dozen)",
    category: "Dairy & Eggs",
    quantity: 12,
    unit: "cartons",
    threshold: 15, // LOW STOCK - triggers alert
    supplier: "Lakeside Creamery Ltd",
    lastAuditDate: "2026-06-08",
    coldChain: true,
    binLocation: "Cold-Aisle 1, Shelf A4",
  },
  {
    id: "INV-004",
    name: "Premium Greek Yogurt Strawberries 500g",
    category: "Dairy & Eggs",
    quantity: 28,
    unit: "tubs",
    threshold: 10,
    supplier: "Zenith Foods Co.",
    lastAuditDate: "2026-06-08",
    coldChain: true,
    binLocation: "Cold-Aisle 1, Shelf C5",
  },
  {
    id: "INV-005",
    name: "Craft IPA Beer 6-pack",
    category: "Beverages",
    quantity: 34,
    unit: "packs",
    threshold: 8,
    supplier: "Golden Brewery Partners",
    lastAuditDate: "2026-06-05",
    coldChain: false, // cool is good but not critical cold-chain
    binLocation: "Aisle-2, Shelf D1",
  },
  {
    id: "INV-006",
    name: "Sour Sourdough Loaf 400g",
    category: "Dry Groceries",
    quantity: 4,
    unit: "loaves",
    threshold: 10, // LOW STOCK
    supplier: "Rise & Bake Wholesale",
    lastAuditDate: "2026-06-08",
    coldChain: false,
    binLocation: "Aisle-4, Bin A1",
  },
  {
    id: "INV-007",
    name: "Multivitamin Fizzy Tablets (20pk)",
    category: "Personal Care",
    quantity: 19,
    unit: "tubes",
    threshold: 5,
    supplier: "HealthPharm Distribution",
    lastAuditDate: "2026-06-01",
    coldChain: false,
    binLocation: "Aisle-5, Shelf F2",
  },
  {
    id: "INV-008",
    name: "Premium Frozen French Fries 1kg",
    category: "Frozen Food",
    quantity: 22,
    unit: "bags",
    threshold: 8,
    supplier: "Zenith Foods Co.",
    lastAuditDate: "2026-06-06",
    coldChain: true,
    binLocation: "Deep-Freezer Zone A",
  },
  {
    id: "INV-009",
    name: "Sparkling Lemon Water 330ml",
    category: "Beverages",
    quantity: 110,
    unit: "cans",
    threshold: 30,
    supplier: "SpringSource Corp",
    lastAuditDate: "2026-06-08",
    coldChain: false,
    binLocation: "Aisle-2, Shelf A1",
  },
  {
    id: "INV-010",
    name: "Antibacterial Surface Wipes (80pk)",
    category: "Household Items",
    quantity: 3,
    unit: "packs",
    threshold: 10, // LOW STOCK
    supplier: "CleanSafe Solutions",
    lastAuditDate: "2026-06-04",
    coldChain: false,
    binLocation: "Aisle-6, Shelf B3",
  },
  {
    id: "INV-011",
    name: "Double Chocolate Chip Cookies 200g",
    category: "Dry Groceries",
    quantity: 40,
    unit: "packs",
    threshold: 12,
    supplier: "Rise & Bake Wholesale",
    lastAuditDate: "2026-06-08",
    coldChain: false,
    binLocation: "Aisle-4, Bin C3",
  },
];

// Initial dark store orders
export const INITIAL_ORDERS: DarkStoreOrder[] = [
  {
    id: "ORD-9201",
    type: "outbound",
    status: "picking",
    originOrDestination: "Customer: Apt 12C, Pine Towers",
    timestamp: "2026-06-09T14:15:00Z",
    picker: "Jordan K.",
    courierName: "FlashRider - Sam P.",
    instructions: "Leave at door if buzzer does not pick up.",
    items: [
      { itemId: "INV-001", itemName: "Organic Whole Milk 1L", quantity: 2 },
      { itemId: "INV-002", itemName: "Hass Avocados (Pack of 3)", quantity: 1 },
      { itemId: "INV-009", itemName: "Sparkling Lemon Water 330ml", quantity: 6 },
    ],
  },
  {
    id: "ORD-9202",
    type: "outbound",
    status: "pending",
    originOrDestination: "Customer: 442 Oak Boulevard",
    timestamp: "2026-06-09T14:22:00Z",
    instructions: "Ring bell. Urgent cold items.",
    items: [
      { itemId: "INV-004", itemName: "Premium Greek Yogurt Strawberries 500g", quantity: 2 },
      { itemId: "INV-008", itemName: "Premium Frozen French Fries 1kg", quantity: 1 },
    ],
  },
  {
    id: "ORD-9203",
    type: "outbound",
    status: "dispatched",
    originOrDestination: "Customer: Suite 302, Nexus hub",
    timestamp: "2026-06-09T13:55:00Z",
    picker: "Nisha R.",
    courierName: "E-Wheeler - Lee W.",
    items: [
      { itemId: "INV-005", itemName: "Craft IPA Beer 6-pack", quantity: 1 },
      { itemId: "INV-011", itemName: "Double Chocolate Chip Cookies 200g", quantity: 2 },
    ],
  },
  {
    id: "ORD-8511",
    type: "inbound",
    status: "received",
    originOrDestination: "Vendor: Lakeside Creamery Ltd",
    timestamp: "2026-06-09T09:30:00Z",
    picker: "Marcus V. (Receiver)",
    instructions: "Weekly fresh dairy replenishment batch.",
    items: [
      { itemId: "INV-001", itemName: "Organic Whole Milk 1L", quantity: 50 },
      { itemId: "INV-003", itemName: "Farm Fresh Eggs (Dozen)", quantity: 20 },
    ],
  },
  {
    id: "ORD-8512",
    type: "inbound",
    status: "pending",
    originOrDestination: "Vendor: Rise & Bake Wholesale",
    timestamp: "2026-06-09T14:10:00Z",
    instructions: "Sourdough loaves and cookies. ETA 15:30.",
    items: [
      { itemId: "INV-006", itemName: "Sour Sourdough Loaf 400g", quantity: 20 },
      { itemId: "INV-011", itemName: "Double Chocolate Chip Cookies 200g", quantity: 15 },
    ],
  },
];

// Dark Store Staff list
export const INITIAL_STAFF: StaffMember[] = [
  {
    id: "STF-01",
    name: "Marcus V.",
    role: "Inbound Receiver",
    status: "Active",
    contact: "+1 (555) 102-3940",
    productivityScore: 94.5,
    rating: 4.9,
  },
  {
    id: "STF-02",
    name: "Jordan K.",
    role: "Picker & Packer",
    status: "Active",
    contact: "+1 (555) 203-4951",
    productivityScore: 112.0, // items per hour picking speed
    rating: 4.8,
  },
  {
    id: "STF-03",
    name: "Nisha R.",
    role: "Picker & Packer",
    status: "Active",
    contact: "+1 (555) 304-5962",
    productivityScore: 105.2,
    rating: 4.7,
  },
  {
    id: "STF-04",
    name: "Sam P.",
    role: "Courier Captain",
    status: "Active",
    contact: "+1 (555) 405-6973",
    productivityScore: 18.2, // average delivery min velocity
    rating: 4.9,
  },
  {
    id: "STF-05",
    name: "Lee W.",
    role: "Courier Captain",
    status: "Break",
    contact: "+1 (555) 506-7984",
    productivityScore: 21.0,
    rating: 4.6,
  },
  {
    id: "STF-06",
    name: "Clara M.",
    role: "Compliance Marshal",
    status: "Active",
    contact: "+1 (555) 607-8995",
    productivityScore: 98.0,
    rating: 5.0,
  }
];

// Tomorrow's shift proposals
export const INITIAL_SHIFTS: ShiftSchedule[] = [
  {
    id: "SF-001",
    staffId: "STF-01",
    staffName: "Marcus V.",
    role: "Inbound Receiver",
    day: "Tomorrow",
    timeSlot: "Morning (06:00 - 14:00)",
    assignedTask: "Receive bakery inbound delivery & calibrate milk dock temperatures.",
  },
  {
    id: "SF-002",
    staffId: "STF-02",
    staffName: "Jordan K.",
    role: "Picker & Packer",
    day: "Tomorrow",
    timeSlot: "Morning (06:00 - 14:00)",
    assignedTask: "Lead picker for peak morning express slots.",
  },
  {
    id: "SF-003",
    staffId: "STF-03",
    staffName: "Nisha R.",
    role: "Picker & Packer",
    day: "Tomorrow",
    timeSlot: "Evening (14:00 - 22:00)",
    assignedTask: "General packing, packing quality checkpoints, and dry stock counts.",
  },
  {
    id: "SF-004",
    staffId: "STF-04",
    staffName: "Sam P.",
    role: "Courier Captain",
    day: "Tomorrow",
    timeSlot: "Morning (06:00 - 14:00)",
    assignedTask: "Primary dispatch rider, handling Zone A and B deliveries.",
  }
];

// Compliance and food safety audit checklists
export const INITIAL_COMPLIANCE: ComplianceCheck[] = [
  {
    id: "CMP-01",
    name: "Cold-chain Storage Temperature Log",
    category: "Cold-chain Temp Check",
    status: "Passed",
    lastChecked: "2026-06-09T12:00:00Z",
    inspectedBy: "Clara M.",
    details: "Checked Freezer Zone A (-18.2°C) and Milk Cold-Store B (2.4°C). Under safety standard threshold.",
  },
  {
    id: "CMP-02",
    name: "Fresh Produce Expiry & Rotation check",
    category: "Food Safety Certification",
    status: "Action Required",
    lastChecked: "2026-06-09T08:30:00Z",
    inspectedBy: "Jordan K.",
    details: "Avocados nearing critical over-ripe threshold. Urgent marking down or composting required.",
  },
  {
    id: "CMP-03",
    name: "Picking Bench Sanitization & Cleaning",
    category: "Hygiene & Sanitization",
    status: "Passed",
    lastChecked: "2026-06-09T14:00:00Z",
    inspectedBy: "Clara M.",
    details: "Bins, packing benches, and scanner terminals sanitized using FDA-approved wipes.",
  },
  {
    id: "CMP-04",
    name: "Aisle Obstruction & Fire Safety Check",
    category: "Regulatory Compliance",
    status: "Passed",
    lastChecked: "2026-06-08T18:00:00Z",
    inspectedBy: "Marcus V.",
    details: "Emergency exits cleared of dry-groceries delivery box overflows.",
  },
];

// Performance KPIs
export const INITIAL_KPIS: DarkStorePerformanceKPIs = {
  ordersCount: 142,
  accuracy: 99.3,
  avgDispatch: 8.8, // standard dispatch velocity in minutes (excellent ultra-fast-commerce standard!)
  shrinkage: 185.5, // USD value lost this week
  hygieneRating: 4.8,
};

// Initial Stock Audit log
export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: "AUD-101",
    itemId: "INV-001",
    itemName: "Organic Whole Milk 1L",
    type: "replenished",
    previousQty: 10,
    newQty: 60,
    timestamp: "2026-06-09T09:35:00Z",
    handledBy: "Marcus V.",
    notes: "Replenished from Lakeside creamery delivery.",
  },
  {
    id: "AUD-102",
    itemId: "INV-002",
    itemName: "Hass Avocados (Pack of 3)",
    type: "damaged",
    previousQty: 8,
    newQty: 6,
    timestamp: "2026-06-09T10:15:00Z",
    handledBy: "Clara M.",
    notes: "Discarded 2 packs due to transport damage bruising.",
  },
  {
    id: "AUD-103",
    itemId: "INV-006",
    itemName: "Sour Sourdough Loaf 400g",
    type: "audit",
    previousQty: 4,
    newQty: 4,
    timestamp: "2026-06-09T11:45:00Z",
    handledBy: "Jordan K.",
    notes: "Manual physical inventory check matched digital records.",
  }
];
