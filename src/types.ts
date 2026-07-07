export interface Invoice {
  id: string;
  customer: string;
  amount: number;
  status: "Pending" | "Paid";
  timestamp: string;
}

export interface WhatsAppMessage {
  id: string;
  sender: "Supplier" | "Client" | "OS";
  text: string;
  timestamp: string;
  status: "sent" | "delivered" | "read";
}

export interface AppState {
  shirtsStock: number;
  jeansStock: number;
  totalProfit: number;
  pendingInvoices: number;
  dailyInvoiceTotal: number;
  invoices: Invoice[];
  whatsappMessages: WhatsAppMessage[];
}

export interface ParseResult {
  action: "stock_in" | "sale" | "query";
  item: string;
  qty: number;
  inventory_change: number;
  invoice: { customer: string; amount: number } | null;
  whatsapp_message: string | null;
  profit_change: number;
  alert: string | null;
}
