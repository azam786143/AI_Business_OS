import React from "react";
import { TrendingUp, Coins, Calendar } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

interface ProfitChartProps {
  totalProfit: number;
  dailyTrend: { day: string; profit: number }[];
  highlight: boolean;
}

export default function ProfitChart({
  totalProfit,
  dailyTrend,
  highlight,
}: ProfitChartProps) {
  // Format Indian Rupees currency format
  const formatRupees = (val: number) => {
    return "₹" + val.toLocaleString();
  };

  return (
    <div
      id="financial-profit-card"
      className={`card p-6 shadow-sm hover:shadow-md transition-all duration-300 ${
        highlight ? "pulse-highlight" : ""
      }`}
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-display font-bold uppercase tracking-widest text-[11px] text-slate-400">
          Profit & Forecasting
        </h3>
        <span className="text-teal-600 text-[10px] font-bold flex items-center gap-1">
          <TrendingUp className="w-3 h-3" />
          +8.4%
        </span>
      </div>

      {/* Main Stat Callout */}
      <div className="mb-6">
        <p className="text-4xl font-display font-bold font-mono tracking-tighter text-slate-900">
          {formatRupees(totalProfit)}
        </p>
        <p className="text-xs text-slate-400 mt-1">Total Account Profit (Net)</p>
      </div>

      {/* Chart Container */}
      <div className="h-40 w-full mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={dailyTrend} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
            <XAxis
              dataKey="day"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#94A3B8", fontSize: 9, fontFamily: "JetBrains Mono" }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#94A3B8", fontSize: 8, fontFamily: "JetBrains Mono" }}
              tickFormatter={(val) => `₹${val}`}
            />
            <Tooltip
              cursor={{ fill: "rgba(79, 70, 229, 0.03)" }}
              contentStyle={{
                background: "#ffffff",
                border: "1px solid rgba(0, 0, 0, 0.05)",
                borderRadius: "12px",
                boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.05)",
                fontFamily: "Inter, sans-serif",
                fontSize: "11px",
              }}
              formatter={(value: any) => [formatRupees(value), "Profit"]}
            />
            <Bar dataKey="profit" radius={[3, 3, 0, 0]} maxBarSize={16}>
              {dailyTrend.map((entry, index) => {
                const isToday = index === dailyTrend.length - 1;
                return (
                  <Cell
                    key={`cell-${index}`}
                    fill={isToday ? "#4F46E5" : "#E2E8F0"}
                    fillOpacity={1}
                  />
                );
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="flex justify-between items-center mt-3 text-[10px] text-slate-400 font-mono">
        <span className="flex items-center gap-1">
          <Calendar className="w-3 h-3" /> Baseline: ₹40,000
        </span>
        <span className="text-slate-500 font-medium font-mono">Today (Active bar in Solid Indigo)</span>
      </div>
    </div>
  );
}
