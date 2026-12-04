"use client";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatNumber, formatPrice } from "@/lib/utils";

export function SalesChart({ data }: { data: { day: string; total: number; orders: number }[] }) {
  const rows = data.map((d) => ({ ...d, label: new Date(d.day).toLocaleDateString("ar-EG-u-nu-latn", { day: "numeric", month: "short" }) }));
  return (
    <div className="h-72 w-full" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={rows} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
          <defs>
            <linearGradient id="sales" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#c8a15a" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#c8a15a" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#e3e5e8" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#6b717d" }} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={24} />
          <YAxis tick={{ fontSize: 11, fill: "#6b717d" }} tickLine={false} axisLine={false} width={56} tickFormatter={(v: number) => (v >= 1000 ? `${formatNumber(Math.round(v / 1000))}k` : formatNumber(v))} />
          <Tooltip
            formatter={(value, name) => (name === "total" ? [formatPrice(Number(value)), "المبيعات"] : [String(value), "الطلبات"])}
            labelStyle={{ color: "#16181d", fontWeight: 600 }}
            contentStyle={{ borderRadius: 10, border: "1px solid #e3e5e8", direction: "rtl", fontFamily: "inherit" }}
          />
          <Area type="monotone" dataKey="total" stroke="#a9843f" strokeWidth={2} fill="url(#sales)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
