import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { ShieldAlert, Sparkles, X, TrendingUp, Calendar, ArrowRight } from "lucide-react";

interface SurvivalOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SurvivalOverlay({ isOpen, onClose }: SurvivalOverlayProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-md"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: "spring", duration: 0.5 }}
            className="relative bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden border border-slate-100 z-10"
          >
            {/* Top decorative gradient bar */}
            <div className="h-2 bg-gradient-to-r from-amber-400 via-rose-500 to-indigo-600" />

            <div className="p-6 sm:p-8">
              {/* Close Button */}
              <button
                onClick={onClose}
                className="absolute top-5 right-5 p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
                aria-label="Close dialog"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Title Header */}
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-2xl">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded font-mono font-bold tracking-wider uppercase">
                      AI Runways Forecast
                    </span>
                    <span className="flex items-center gap-1 text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-mono font-bold">
                      <Sparkles className="w-2.5 h-2.5" /> High Risk
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-slate-800 text-2xl mt-1">
                    Operational Runway: Can I Survive?
                  </h3>
                </div>
              </div>

              {/* Pitch/Concept description */}
              <p className="text-slate-600 text-sm mb-6 leading-relaxed">
                AI Business OS scanned current stock burn rates and billing trends. Without inventory changes or pending collections, the workspace runs out of key items or hits financial stagnation. Here is your immediate AI action report:
              </p>

              {/* The 3 Beautiful Stats Callouts */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                {/* Stat 1: timeline exhaust in 6 Days */}
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-100/50 flex flex-col justify-between">
                  <span className="text-xs font-semibold text-rose-700 font-mono">
                    ⚠️ TIME EXHAUST
                  </span>
                  <div className="mt-3">
                    <p className="text-3xl font-display font-extrabold text-rose-900 font-mono">
                      6 Days
                    </p>
                    <p className="text-[11px] text-rose-600 mt-1">
                      Critical stock depletion on current run rates.
                    </p>
                  </div>
                </div>

                {/* Stat 2: order 120 Shirts */}
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-100/50 flex flex-col justify-between">
                  <span className="text-xs font-semibold text-amber-700 font-mono">
                    🛒 RECOMMENDED ORDER
                  </span>
                  <div className="mt-3">
                    <p className="text-3xl font-display font-extrabold text-amber-900 font-mono">
                      120 Shirts
                    </p>
                    <p className="text-[11px] text-amber-600 mt-1">
                      Purchase orders to lock down holiday sales.
                    </p>
                  </div>
                </div>

                {/* Stat 3: projected 1.8 Lakh profit */}
                <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-100/50 flex flex-col justify-between">
                  <span className="text-xs font-semibold text-indigo-700 font-mono">
                    📈 PROJECTED PROFIT
                  </span>
                  <div className="mt-3">
                    <p className="text-3xl font-display font-extrabold text-indigo-950 font-mono">
                      ₹1.8L
                    </p>
                    <p className="text-[11px] text-indigo-600 mt-1">
                      Forecasted monthly earnings upon restocking.
                    </p>
                  </div>
                </div>
              </div>

              {/* Recommendation Action block */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 font-mono">
                  💡 AI STRATEGIC ACTIONABLE INSIGHTS
                </h4>
                <ul className="space-y-2 text-xs text-slate-600">
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-600 font-bold font-mono">1.</span>
                    <span><strong>Pre-order Restocking:</strong> Bulk restock Shirts immediately from Vendor B to unlock a bulk 12% logistics rebate.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-600 font-bold font-mono">2.</span>
                    <span><strong>Invoice Collections:</strong> Auto-remind Aman & Rohan regarding outstanding balances to boost cashflow liquidity.</span>
                  </li>
                </ul>
              </div>

              {/* Footer CTA */}
              <div className="mt-6 flex justify-end">
                <button
                  onClick={onClose}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs px-5 py-2.5 rounded-xl transition-colors flex items-center gap-1.5 shadow-md shadow-indigo-100"
                >
                  Dismiss Analysis
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
