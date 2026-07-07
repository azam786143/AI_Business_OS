import React from "react";
import { MessageSquare, ShieldCheck, User } from "lucide-react";
import { WhatsAppMessage } from "../types";

interface WhatsAppMockProps {
  messages: WhatsAppMessage[];
  highlight: boolean;
}

export default function WhatsAppMock({ messages, highlight }: WhatsAppMockProps) {
  return (
    <div
      id="crm-whatsapp-card"
      className={`card p-6 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col h-[340px] ${
        highlight ? "pulse-highlight" : ""
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4 shrink-0">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-emerald-50/70 text-emerald-600 rounded-xl">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold uppercase tracking-widest text-[11px] text-slate-400">
              WhatsApp CRM Mock
            </h3>
          </div>
        </div>
        <span className="flex items-center gap-1 text-[9px] font-mono text-emerald-700 bg-emerald-50/70 px-2 py-0.5 rounded font-bold">
          LIVE CLIENTS
        </span>
      </div>

      {/* Mock Mobile Screen Chat Body */}
      <div className="flex-1 overflow-y-auto bg-slate-50/50 border border-slate-100/50 rounded-xl p-3 flex flex-col space-y-3 min-h-0">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 text-xs text-center py-4 font-sans">
            <MessageSquare className="w-8 h-8 text-slate-300 mb-1" />
            <p className="max-w-[180px] text-[11px]">CRM alerts will stream here when operations run.</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isClient = msg.sender === "Client";
            const isSupplier = msg.sender === "Supplier";

            return (
              <div
                key={msg.id}
                className={`flex flex-col max-w-[80%] ${
                  isSupplier ? "self-start" : "self-end"
                }`}
              >
                {/* Bubble sender identity badge */}
                <span
                  className={`text-[8px] font-bold mb-0.5 px-1 font-mono uppercase ${
                    isSupplier ? "text-indigo-600 self-start" : "text-emerald-700 self-end"
                  }`}
                >
                  {isSupplier ? "Supplier" : "Client"}
                </span>

                {/* Bubble card */}
                <div
                  className={`p-3 rounded-2xl shadow-sm text-[10px] leading-relaxed relative ${
                    isSupplier
                      ? "bg-white text-slate-800 rounded-tl-none border border-slate-100"
                      : "bg-indigo-600 text-white rounded-tr-none"
                  }`}
                >
                  <p className="leading-relaxed font-sans whitespace-pre-wrap">
                    {msg.text}
                  </p>

                  {/* Metadata and Delivery Ticks */}
                  <div
                    className={`flex items-center justify-end gap-1 mt-1 text-[8px] font-mono ${
                      isSupplier ? "text-slate-400" : "text-white/60"
                    }`}
                  >
                    <span>{msg.timestamp}</span>
                    <span className="font-mono text-[9px] font-bold">
                      {msg.status === "read" ? "✔️✔️" : "✔️"}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
