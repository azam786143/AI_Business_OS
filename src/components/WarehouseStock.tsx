import React from "react";
import { Shirt, Package, AlertTriangle, CheckCircle2 } from "lucide-react";

interface WarehouseStockProps {
  shirtsStock: number;
  jeansStock: number;
  highlight: boolean;
}

export default function WarehouseStock({
  shirtsStock,
  jeansStock,
  highlight,
}: WarehouseStockProps) {
  const maxShirts = 120;
  const maxJeans = 80;

  const shirtsPercent = Math.min(Math.round((shirtsStock / maxShirts) * 100), 100);
  const jeansPercent = Math.min(Math.round((jeansStock / maxJeans) * 100), 100);

  return (
    <div
      id="warehouse-stock-card"
      className={`card p-6 shadow-sm hover:shadow-md transition-all duration-300 ${
        highlight ? "pulse-highlight" : ""
      }`}
    >
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-indigo-50/70 text-indigo-600 rounded-xl">
            <Package className="w-5 h-5" />
          </div>
          <h3 className="font-display font-bold text-slate-800 text-base tracking-tight uppercase tracking-wider text-[11px] text-slate-400">
            Warehouse Inventory
          </h3>
        </div>
        <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-2.5 py-1 rounded font-medium">
          ACTIVE
        </span>
      </div>

      <div className="space-y-6">
        {/* Casual Shirts Gauge */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-sm">
            <div className="flex items-center gap-2 text-slate-700 font-medium">
              <Shirt className="w-4 h-4 text-slate-400" />
              <span className="font-medium text-slate-800">Casual Shirts</span>
            </div>
            <span className="font-mono text-indigo-600 font-bold">
              {shirtsStock} <span className="text-slate-400 font-normal">/ {maxShirts}</span>
            </span>
          </div>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${shirtsPercent}%` }}
            />
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[10px] text-slate-400 font-mono">Capacity: {shirtsPercent}%</span>
            {shirtsStock < 20 ? (
              <span className="flex items-center gap-1 text-[10px] font-mono font-medium text-amber-600">
                <AlertTriangle className="w-3 h-3" /> Reorder Soon
              </span>
            ) : (
              <span className="flex items-center gap-1 text-[10px] font-mono font-medium text-emerald-600">
                <CheckCircle2 className="w-3 h-3" /> Healthy Stock
              </span>
            )}
          </div>
        </div>

        {/* Denim Jeans Gauge */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-sm">
            <div className="flex items-center gap-2 text-slate-700 font-medium">
              <div className="w-4 h-4 flex items-center justify-center font-bold text-xs text-slate-400">
                👖
              </div>
              <span className="font-medium text-slate-800">Denim Jeans</span>
            </div>
            <span className="font-mono text-indigo-600 font-bold">
              {jeansStock} <span className="text-slate-400 font-normal">/ {maxJeans}</span>
            </span>
          </div>
          <div className="progress-bar">
            <div
              className="progress-fill bg-teal-600"
              style={{ width: `${jeansPercent}%` }}
            />
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[10px] text-slate-400 font-mono">Capacity: {jeansPercent}%</span>
            {jeansStock < 15 ? (
              <span className="flex items-center gap-1 text-[10px] font-mono font-medium text-amber-600">
                <AlertTriangle className="w-3 h-3" /> Reorder Soon
              </span>
            ) : (
              <span className="flex items-center gap-1 text-[10px] font-mono font-medium text-emerald-600">
                <CheckCircle2 className="w-3 h-3" /> Healthy Stock
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
