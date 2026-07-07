import React, { useState, useEffect, useRef } from "react";
import {
  Mic,
  MicOff,
  Sparkles,
  RefreshCw,
  Send,
  HelpCircle,
  Play,
  FileCode,
  ShieldCheck,
  AlertCircle,
  TrendingUp,
  Volume2
} from "lucide-react";
import { AppState, Invoice, WhatsAppMessage, ParseResult } from "./types";
import WarehouseStock from "./components/WarehouseStock";
import InvoiceLedger from "./components/InvoiceLedger";
import WhatsAppMock from "./components/WhatsAppMock";
import ProfitChart from "./components/ProfitChart";
import SurvivalOverlay from "./components/SurvivalOverlay";

// Baseline Initial State
const BASELINE_STATE: AppState = {
  shirtsStock: 50,
  jeansStock: 30,
  totalProfit: 40000,
  pendingInvoices: 0,
  dailyInvoiceTotal: 8500,
  invoices: [
    {
      id: "INV-2901",
      customer: "Aman (Demo Client)",
      amount: 7500,
      status: "Paid",
      timestamp: "09:30 AM",
    },
    {
      id: "INV-2900",
      customer: "Walk-in Retail",
      amount: 1000,
      status: "Paid",
      timestamp: "08:15 AM",
    },
  ],
  whatsappMessages: [
    {
      id: "msg-1",
      sender: "Supplier",
      text: "Supplier alert: Received 25 Casual Shirts. Stock refreshed.",
      timestamp: "08:20 AM",
      status: "read",
    },
    {
      id: "msg-2",
      sender: "OS",
      text: "Order confirmation: Aman ordered 5 jeans totaling ₹7500.",
      timestamp: "09:32 AM",
      status: "read",
    },
  ],
};

const INITIAL_DAILY_TREND = [
  { day: "Mon", profit: 2400 },
  { day: "Tue", profit: 4500 },
  { day: "Wed", profit: 3200 },
  { day: "Thu", profit: 5100 },
  { day: "Fri", profit: 4600 },
  { day: "Sat", profit: 6200 },
  { day: "Today", profit: 8500 },
];

export default function App() {
  // Load initial state from local storage or use baseline
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem("ai_business_os_state");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return BASELINE_STATE;
      }
    }
    return BASELINE_STATE;
  });

  const [dailyTrend, setDailyTrend] = useState<{ day: string; profit: number }[]>(() => {
    const savedTrend = localStorage.getItem("ai_business_os_trend");
    if (savedTrend) {
      try {
        return JSON.parse(savedTrend);
      } catch (e) {
        return INITIAL_DAILY_TREND;
      }
    }
    return INITIAL_DAILY_TREND;
  });

  // Highlight State for glow animations
  const [highlights, setHighlights] = useState({
    stock: false,
    invoice: false,
    whatsapp: false,
    profit: false,
  });

  // UI state
  const [inputText, setInputText] = useState("");
  const [transcription, setTranscription] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [lastParseResult, setLastParseResult] = useState<any>(null);
  const [parseSource, setParseSource] = useState<string>("");
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [showSurvival, setShowSurvival] = useState(false);

  // Speech Recognition reference
  const recognitionRef = useRef<any>(null);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem("ai_business_os_state", JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    localStorage.setItem("ai_business_os_trend", JSON.stringify(dailyTrend));
  }, [dailyTrend]);

  // Speech Recognition setup
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = true;
      rec.lang = "en-IN"; // India english for currency/rupees affinity

      rec.onstart = () => {
        setIsListening(true);
        setSpeechError(null);
        setTranscription("Listening... speak your business sentence now.");
      };

      rec.onresult = (event: any) => {
        let interim = "";
        let final = "";
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            final += event.results[i][0].transcript;
          } else {
            interim += event.results[i][0].transcript;
          }
        }
        if (final) {
          setTranscription(final);
          setInputText(final);
        } else if (interim) {
          setTranscription(interim);
        }
      };

      rec.onerror = (event: any) => {
        console.error("Speech Recognition Error:", event.error);
        if (event.error === "not-allowed") {
          setSpeechError("Microphone permission denied. Try text-input or click rehearsals!");
        } else {
          setSpeechError(`Voice input error: ${event.error}.`);
        }
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    } else {
      setSpeechError("SpeechRecognition not supported in this browser. Fallon typing!");
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      setSpeechError("Speech API not loaded. Use typing or rehearsals!");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      try {
        recognitionRef.current.start();
      } catch (err: any) {
        console.error("Recognition start failed", err);
        recognitionRef.current.stop();
      }
    }
  };

  // Pulse Glow Helper
  const triggerHighlights = (affected: {
    stock?: boolean;
    invoice?: boolean;
    whatsapp?: boolean;
    profit?: boolean;
  }) => {
    setHighlights((prev) => ({
      stock: affected.stock ?? prev.stock,
      invoice: affected.invoice ?? prev.invoice,
      whatsapp: affected.whatsapp ?? prev.whatsapp,
      profit: affected.profit ?? prev.profit,
    }));

    // Reset after 1.2s (duration of CSS .pulse-highlight)
    setTimeout(() => {
      setHighlights((prev) => ({
        stock: affected.stock ? false : prev.stock,
        invoice: affected.invoice ? false : prev.invoice,
        whatsapp: affected.whatsapp ? false : prev.whatsapp,
        profit: affected.profit ? false : prev.profit,
      }));
    }, 1200);
  };

  // Submit parsed results to State Machine
  const executeOperationalData = (data: ParseResult) => {
    const timestampStr = new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });

    if (data.action === "stock_in") {
      // Stock In restock
      setState((prev) => {
        const isShirts = data.item.toLowerCase().includes("shirt");
        const nextShirts = isShirts ? prev.shirtsStock + data.qty : prev.shirtsStock;
        const nextJeans = !isShirts ? prev.jeansStock + data.qty : prev.jeansStock;

        // Generate supplier CRM notification
        const newMsg: WhatsAppMessage = {
          id: "msg-" + Date.now(),
          sender: "Supplier",
          text: data.whatsapp_message || `Refreshed stock: Received ${data.qty} of ${data.item}. ✔️✔️`,
          timestamp: timestampStr,
          status: "read",
        };

        return {
          ...prev,
          shirtsStock: nextShirts,
          jeansStock: nextJeans,
          whatsappMessages: [newMsg, ...prev.whatsappMessages.slice(0, 15)],
        };
      });

      triggerHighlights({ stock: true, whatsapp: true });
    } else if (data.action === "sale") {
      // Sale Order processed
      setState((prev) => {
        const isShirts = data.item.toLowerCase().includes("shirt");
        const nextShirts = isShirts
          ? Math.max(0, prev.shirtsStock - data.qty)
          : prev.shirtsStock;
        const nextJeans = !isShirts
          ? Math.max(0, prev.jeansStock - data.qty)
          : prev.jeansStock;

        // Billed amounts
        const invoiceAmount = data.invoice ? data.invoice.amount : 0;
        const profitGained = data.profit_change || 0;

        // Generate Invoice item
        const newInvoice: Invoice = {
          id: `INV-${Math.floor(1000 + Math.random() * 9000)}`,
          customer: data.invoice ? data.invoice.customer : "Client Order",
          amount: invoiceAmount,
          status: "Pending", // Starts as pending so user can interactively mark paid!
          timestamp: timestampStr,
        };

        // WhatsApp confirm
        const newMsg: WhatsAppMessage = {
          id: "msg-" + Date.now(),
          sender: "Client",
          text: data.whatsapp_message || `Order confirmed! Billed ₹${invoiceAmount.toLocaleString()} to client. ✔️✔️`,
          timestamp: timestampStr,
          status: "delivered",
        };

        return {
          ...prev,
          shirtsStock: nextShirts,
          jeansStock: nextJeans,
          totalProfit: prev.totalProfit + profitGained,
          dailyInvoiceTotal: prev.dailyInvoiceTotal + invoiceAmount,
          pendingInvoices: prev.pendingInvoices + invoiceAmount,
          invoices: [newInvoice, ...prev.invoices.slice(0, 15)],
          whatsappMessages: [newMsg, ...prev.whatsappMessages.slice(0, 15)],
        };
      });

      // Update today's trend value as well
      setDailyTrend((prevTrend) => {
        return prevTrend.map((t) => {
          if (t.day === "Today") {
            return { ...t, profit: t.profit + (data.profit_change || 0) };
          }
          return t;
        });
      });

      triggerHighlights({ stock: true, invoice: true, whatsapp: true, profit: true });
    } else if (data.action === "query") {
      // Query / predictive survival trigger
      setShowSurvival(true);
    }
  };

  // POST Request to Backend Express Service
  const handleParseSentence = async (sentence: string) => {
    if (!sentence.trim()) return;
    setIsParsing(true);
    setSpeechError(null);

    try {
      const response = await fetch("/api/parse-transaction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sentence }),
      });

      if (!response.ok) {
        throw new Error(`HTTP Error Status: ${response.status}`);
      }

      const resBody = await response.json();
      if (resBody.success && resBody.data) {
        setLastParseResult(resBody.data);
        setParseSource(resBody.source === "gemini" ? "Gemini 3.5 Flash" : "Local Smart Fallback");
        executeOperationalData(resBody.data);
      } else {
        throw new Error(resBody.error || "Malformed API payload received");
      }
    } catch (err: any) {
      console.warn("Express API failed, running local backup parser inside client directly.", err);
      // Native client-side fallback parser for zero-connectivity/no-key scenarios
      const fallbackResult = localClientParse(sentence);
      setLastParseResult(fallbackResult);
      setParseSource("Local Smart Client Fallback");
      executeOperationalData(fallbackResult);
    } finally {
      setIsParsing(false);
    }
  };

  // Client-Side Backup Parser (Ensures absolute reliability even in iframe/missing key states)
  const localClientParse = (sentence: string): ParseResult => {
    const text = sentence.toLowerCase().trim();

    let action: "stock_in" | "sale" | "query" = "query";
    let item = "General Goods";
    let qty = 0;
    let inventory_change = 0;
    let invoice: { customer: string; amount: number } | null = null;
    let whatsapp_message: string | null = null;
    let profit_change = 0;
    let alert = "";

    // 1. "can i survive this month" or matches "survive", "survival", "forecast"
    if (
      text.includes("survive") ||
      text.includes("survival") ||
      text.includes("month") ||
      text.includes("forecast") ||
      text.includes("business")
    ) {
      return {
        action: "query",
        item: "none",
        qty: 0,
        inventory_change: 0,
        invoice: null,
        whatsapp_message: null,
        profit_change: 0,
        alert: "Financial survival check requested.",
      };
    }

    // Extract quantity from text
    const qtyMatch = text.match(/\d+/);
    qty = qtyMatch ? parseInt(qtyMatch[0]) : 0;

    // Detect item
    if (text.includes("shirt")) {
      item = "Casual Shirts";
    } else if (text.includes("jean")) {
      item = "Denim Jeans";
    }

    // Check specific pre-tested rehearsals
    if (text.includes("received") && text.includes("shirt")) {
      action = "stock_in";
      item = "Casual Shirts";
      qty = qty || 25;
      inventory_change = qty;
      whatsapp_message = `Supplier Alert: Successfully processed ${qty} Casual Shirts. Warehouse stock is updated. ✔️✔️`;
      alert = `Restocked ${qty} Casual Shirts into warehouse inventory.`;
    } else if ((text.includes("ordered") || text.includes("order")) && text.includes("jean")) {
      action = "sale";
      item = "Denim Jeans";
      qty = qty || 5;
      inventory_change = -qty;
      const amount = qty * 1500; // ₹7,500
      invoice = { customer: "Rohan Sharma (Demo Client)", amount };
      profit_change = qty * 600; // ₹3,000
      whatsapp_message = `Order Confirmation: Hello Rohan Sharma, thank you for ordering ${qty} Denim Jeans! Total: ₹${amount.toLocaleString()}. Dispatched within 24h. ✔️✔️`;
      alert = `Processed sale of ${qty} Denim Jeans. Profit: +₹${profit_change.toLocaleString()}. Invoice generated.`;
    } else {
      // General heuristics
      const isStockIn =
        text.includes("received") ||
        text.includes("restock") ||
        text.includes("add") ||
        text.includes("purchase") ||
        text.includes("buy") ||
        text.includes("supplier");

      if (isStockIn) {
        action = "stock_in";
        qty = qty || 10;
        inventory_change = qty;
        whatsapp_message = `Supplier Alert: Restocked ${qty} units of ${item} successfully. Stock status updated. ✔️`;
        alert = `Restocked ${qty} ${item} into inventory.`;
      } else {
        // Assume Sale
        action = "sale";
        qty = qty || 1;
        inventory_change = -qty;
        const price = item === "Casual Shirts" ? 1000 : 1500;
        const profit = item === "Casual Shirts" ? 400 : 600;
        const amount = qty * price;
        profit_change = qty * profit;
        invoice = { customer: "Walk-in Customer", amount };
        whatsapp_message = `Order Receipt: Thank you for purchasing ${qty} units of ${item}! Billed: ₹${amount.toLocaleString()}. ✔️`;
        alert = `Processed sale of ${qty} ${item}. Revenue: ₹${amount.toLocaleString()}. Profit: +₹${profit_change.toLocaleString()}.`;
      }
    }

    return {
      action,
      item,
      qty,
      inventory_change,
      invoice,
      whatsapp_message,
      profit_change,
      alert,
    };
  };

  // Collect Invoice Action Handler
  const handlePayInvoice = (id: string) => {
    setState((prev) => {
      const invoiceToPay = prev.invoices.find((inv) => inv.id === id);
      if (!invoiceToPay) return prev;

      const updatedInvoices = prev.invoices.map((inv) => {
        if (inv.id === id) {
          return { ...inv, status: "Paid" as const };
        }
        return inv;
      });

      return {
        ...prev,
        pendingInvoices: Math.max(0, prev.pendingInvoices - invoiceToPay.amount),
        invoices: updatedInvoices,
      };
    });

    triggerHighlights({ invoice: true });
  };

  // Reset State Utility
  const handleResetState = () => {
    localStorage.removeItem("ai_business_os_state");
    localStorage.removeItem("ai_business_os_trend");
    setState(BASELINE_STATE);
    setDailyTrend(INITIAL_DAILY_TREND);
    setLastParseResult(null);
    setParseSource("");
    setTranscription("");
    setInputText("");
    setSpeechError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50/70 font-sans text-slate-800 antialiased selection:bg-indigo-100 selection:text-indigo-900 pb-12">
      {/* Navbar header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-100 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600 text-white rounded-2xl shadow-md shadow-indigo-100">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-xl text-slate-900 tracking-tight flex items-center gap-1.5">
                AI Business OS
                <span className="text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full font-mono font-semibold">
                  Demo
                </span>
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                Conversational business engine & real-time operational dashboard
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleResetState}
              className="flex items-center gap-1.5 text-xs text-slate-500 bg-slate-100 hover:bg-slate-200/80 px-4 py-2 rounded-xl transition-all duration-200 font-medium"
              title="Wipe local storage and return to starting state"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reset OS Memory
            </button>
            <span className="text-xs font-mono text-slate-400 font-medium border border-slate-200/80 bg-white px-3 py-2 rounded-xl flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-500" />
              Secure Sandbox
            </span>
          </div>
        </div>
      </header>

      {/* Main double column arrangement */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Input triggers, text forms, rehearsal guidelines */}
          <div className="lg:col-span-5 space-y-6">
            <div className="card p-6 shadow-sm flex flex-col space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-slate-800 text-base tracking-tight uppercase tracking-wider text-[11px] text-slate-400">
                  Voice & Command Hub
                </h2>
                <span className="text-[9px] uppercase font-mono text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded font-bold">
                  Hands-Free
                </span>
              </div>

              {/* Listening Ripple Microphone Trigger */}
              <div className="flex flex-col items-center justify-center py-6 bg-slate-50/50 rounded-2xl border border-slate-100 relative overflow-hidden">
                {isListening && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-24 h-24 rounded-full bg-indigo-500/15 animate-ripple absolute" />
                    <div className="w-36 h-36 rounded-full bg-indigo-500/10 animate-ripple absolute delay-300" />
                    <div className="w-48 h-48 rounded-full bg-indigo-500/5 animate-ripple absolute delay-700" />
                  </div>
                )}

                <div className="mic-ripple mb-6">
                  <button
                    onClick={toggleListening}
                    className={`w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 shadow-lg relative z-10 ${
                      isListening
                        ? "bg-rose-500 hover:bg-rose-600 text-white shadow-rose-200 hover:scale-105"
                        : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-100 hover:scale-105"
                    }`}
                    aria-label={isListening ? "Stop voice input" : "Start voice input"}
                  >
                    {isListening ? (
                      <MicOff className="w-6 h-6 animate-pulse" />
                    ) : (
                      <Mic className="w-6 h-6" />
                    )}
                  </button>
                </div>

                <h2 className="font-display text-sm font-semibold text-slate-800 text-center relative z-10">
                  {isListening ? "Listening for Input..." : "Listening Enabled"}
                </h2>
                <p className="text-slate-400 text-xs px-8 text-center mt-1 relative z-10 leading-relaxed">
                  Speak naturally to update inventory, create invoices, or query stats.
                </p>
              </div>

              {/* Transcription & Speech bubble */}
              {(transcription || speechError) && (
                <div
                  className={`p-4 rounded-2xl text-xs flex gap-2.5 items-start border ${
                    speechError
                      ? "bg-rose-50/50 border-rose-100 text-rose-800"
                      : "bg-indigo-50/40 border-indigo-100/50 text-indigo-950"
                  }`}
                >
                  {speechError ? (
                    <AlertCircle className="w-4.5 h-4.5 text-rose-500 shrink-0 mt-0.5" />
                  ) : (
                    <Volume2 className="w-4.5 h-4.5 text-indigo-500 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <span className="font-mono text-[9px] uppercase font-bold text-slate-400 tracking-wider">
                      {speechError ? "Voice Warning" : "Live Transcription"}
                    </span>
                    <p className="font-medium mt-0.5 italic text-slate-700">"{speechError || transcription}"</p>
                  </div>
                </div>
              )}

              {/* Custom elegant keyboard text input fallback */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleParseSentence(inputText);
                }}
                className="space-y-2"
              >
                <div className="relative">
                  <input
                    id="command-text-field"
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Type command manually..."
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium text-slate-900 placeholder:text-slate-400"
                  />
                  <button
                    type="submit"
                    disabled={isParsing || !inputText.trim()}
                    className="absolute right-2 top-2 p-1.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors disabled:opacity-45"
                    aria-label="Send command"
                  >
                    {isParsing ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Rehearsal Scripts Dark Card */}
            <div className="card bg-slate-900 border-none p-6">
              <h3 className="text-white font-display font-semibold mb-4 text-sm">Rehearsal Scripts</h3>
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => {
                    setInputText("Today we received 25 shirts");
                    handleParseSentence("Today we received 25 shirts");
                  }}
                  className="w-full text-left p-3 rounded-lg bg-white/5 border border-white/10 text-slate-300 text-xs hover:bg-white/10 transition-colors font-medium"
                >
                  "Today we received 25 shirts"
                </button>
                <button
                  onClick={() => {
                    setInputText("Customer ordered 5 jeans");
                    handleParseSentence("Customer ordered 5 jeans");
                  }}
                  className="w-full text-left p-3 rounded-lg bg-white/5 border border-white/10 text-slate-300 text-xs hover:bg-white/10 transition-colors font-medium"
                >
                  "Customer ordered 5 jeans"
                </button>
                <button
                  onClick={() => {
                    setInputText("Can I survive this month?");
                    handleParseSentence("Can I survive this month?");
                  }}
                  className="w-full text-left p-3 rounded-lg bg-white/5 border border-white/10 text-amber-400 font-medium text-xs hover:bg-white/10 transition-colors"
                >
                  "Can I survive this month?"
                </button>
              </div>
              <button
                onClick={handleResetState}
                className="mt-6 text-slate-500 text-[10px] uppercase font-bold tracking-widest flex items-center justify-center gap-1.5 mx-auto hover:text-white transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Reset Application State
              </button>
            </div>

            {/* Diagnostic Logs Panel */}
            {lastParseResult && (
              <div className="bg-slate-900 rounded-2xl p-5 text-white font-mono text-[11px] shadow-sm space-y-3 border border-slate-800">
                <div className="flex items-center justify-between text-[10px] border-b border-slate-800 pb-2">
                  <span className="text-slate-400 font-mono">⚡ OPERATIONAL DIAGNOSTICS</span>
                  <span className="bg-indigo-500 text-white px-2 py-0.5 rounded-md font-mono text-[9px] font-bold">
                    {parseSource}
                  </span>
                </div>
                <div className="space-y-1">
                  <p className="text-emerald-400 font-mono">
                    &gt; parsed_action: <span className="text-white font-mono">"{lastParseResult.action}"</span>
                  </p>
                  <p className="text-emerald-400 font-mono">
                    &gt; target_item: <span className="text-white font-mono">"{lastParseResult.item}"</span>
                  </p>
                  <p className="text-emerald-400 font-mono">
                    &gt; qty: <span className="text-white font-mono">{lastParseResult.qty}</span>
                  </p>
                  <p className="text-emerald-400 font-mono">
                    &gt; profit_change: <span className="text-white font-mono">₹{lastParseResult.profit_change || 0}</span>
                  </p>
                  <p className="text-slate-400 font-mono">
                    &gt; raw_alert: "{lastParseResult.alert}"
                  </p>
                </div>
                <div className="border-t border-slate-800/80 pt-2">
                  <span className="text-[10px] text-slate-500 font-mono">JSON Payload Response:</span>
                  <pre className="bg-slate-950 p-2.5 rounded-xl text-[10px] overflow-x-auto text-indigo-200 mt-1 font-mono leading-relaxed max-h-36">
                    {JSON.stringify(lastParseResult, null, 2)}
                  </pre>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Responsive Grid Dashboard (4 distinct operations cards) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Grid Container */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Card 1: Inventory Stocks */}
              <WarehouseStock
                shirtsStock={state.shirtsStock}
                jeansStock={state.jeansStock}
                highlight={highlights.stock}
              />

              {/* Card 2: Revenue Profits and trend */}
              <ProfitChart
                totalProfit={state.totalProfit}
                dailyTrend={dailyTrend}
                highlight={highlights.profit}
              />

              {/* Card 3: Invoices Ledger list */}
              <InvoiceLedger
                invoices={state.invoices}
                pendingTotal={state.pendingInvoices}
                dailyTotal={state.dailyInvoiceTotal}
                onPayInvoice={handlePayInvoice}
                highlight={highlights.invoice}
              />

              {/* Card 4: WhatsApp Messages list */}
              <WhatsAppMock messages={state.whatsappMessages} highlight={highlights.whatsapp} />
            </div>
          </div>
        </div>
      </main>

      {/* Survival overlay prediction runway details */}
      <SurvivalOverlay isOpen={showSurvival} onClose={() => setShowSurvival(false)} />
    </div>
  );
}
