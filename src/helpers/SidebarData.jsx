import {
  Monitor,
  FileText,
  Package,
  FileSpreadsheet,
  Wallet,
  FileMinus,
  Truck,
  Receipt,
  Table2,
  ChartNoAxesColumn,
  Clock,
  Briefcase,
  ShoppingCart,
  Activity,
  Workflow,
  User,
  MessageSquare,
  Sun,
} from "lucide-react";

export const SidebarData = [
  {
    group: "counter",
    items: [
      { path: "pos", icon: <Monitor size={20} />, label: "POS" },
      { path: "invoices", icon: <FileText size={20} />, label: "Invoices" },
      { path: "products-stock", icon: <Package size={20} />, label: "Products & stock" },
      { path: "quotes", icon: <FileSpreadsheet size={20} />, label: "Quotes" },
      { path: "payments", icon: <Wallet size={20} />, label: "Payments" },
      { path: "credit-notes", icon: <FileMinus size={20} />, label: "Credit notes" },
      { path: "challans", icon: <Truck size={20} />, label: "Challans" },
      { path: "expenses", icon: <Receipt size={20} />, label: "Expenses" },
      { path: "ledger", icon: <Table2 size={20} />, label: "Ledger" },
      { path: "job-profit", icon: <ChartNoAxesColumn size={20} />, label: "Job profit" },
      { path: "ageing-gst", icon: <Clock size={20} />, label: "Ageing & GST" },
    ],
  },
  {
    group: "production",
    items: [
      { path: "job-orders", icon: <Briefcase size={20} />, label: "Job orders" },
      { path: "purchase", icon: <ShoppingCart size={20} />, label: "Purchase" },
    ],
  },
  {
    group: "admin",
    items: [
      { path: "sales-iq", icon: <Activity size={20} />, label: "Sales IQ" },
      { path: "business-flow", icon: <Workflow size={20} />, label: "Business flow" },
      { path: "reports", icon: <ChartNoAxesColumn size={20} />, label: "Reports" },
    ],
  },
  {
    group: "back-office",
    items: [
      { path: "customers", icon: <User size={20} />, label: "Customers" },
      { path: "vendors", icon: <Truck size={20} />, label: "Vendors" },
      { path: "comm-centre", icon: <MessageSquare size={20} />, label: "Comm centre" },
      // { path: "settings", icon: <Sun size={20} />, label: "Settings" },
    ],
  },
];