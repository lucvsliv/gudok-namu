"use client";

import { motion } from "framer-motion";
import { MainHeader } from "@/components/main-header";
import { ChartPieSlice, CaretRight } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { getApiHeaders } from "@/lib/utils";
import { Subscription } from "@/types";
import { CATEGORY_MAP } from "@/lib/constants";
import { useRouter } from "next/navigation";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

export default function CategoryStatsPage() {
  const router = useRouter();
  
  const { data: subscriptions, isLoading } = useQuery<Subscription[]>({
    queryKey: ["subscriptions"],
    queryFn: async () => {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/subscriptions`, {
        headers: getApiHeaders()
      });
      return response.data;
    },
  });

  const categoryColors: Record<string, string> = {
    "Entertainment": "bg-purple-500",
    "Shopping": "bg-blue-500",
    "Utilities": "bg-emerald-500",
    "Food": "bg-orange-500",
    "Music": "bg-pink-500",
    "Education": "bg-yellow-500",
    "Other": "bg-zinc-400"
  };

  const categoryHex: Record<string, string> = {
    "Entertainment": "#a855f7",
    "Shopping": "#3b82f6",
    "Utilities": "#10b981",
    "Food": "#f97316",
    "Music": "#ec4899",
    "Education": "#eab308",
    "Other": "#a1a1aa"
  };

  const categoryMap = subscriptions?.reduce((acc, sub) => {
    const cat = sub.category || "Other";
    const amount = sub.amount;
    acc[cat] = (acc[cat] || 0) + amount;
    return acc;
  }, {} as Record<string, number>) || {};

  const totalAmount = Object.values(categoryMap).reduce((a, b) => a + b, 0);

  const categories = Object.entries(categoryMap)
    .map(([key, amount]) => ({
      name: CATEGORY_MAP[key] || key,
      amount,
      color: categoryColors[key] || "bg-zinc-400",
      hex: categoryHex[key] || "#a1a1aa"
    }))
    .sort((a, b) => b.amount - a.amount);

  return (
    <div className="flex flex-col min-h-full">
      <MainHeader
        showBackButton={true}
        showLogo={false}
        title="카테고리별 통계"
        icon={<ChartPieSlice size={24} weight="regular" className="text-primary" />}
      />

      <main className="flex-1 px-6 pt-6 space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-1"
        >
          <h2 className="text-2xl font-black tracking-tight text-zinc-900 dark:text-zinc-100 leading-tight">
            어떤 분야에<br />
            가장 많이 <span className="text-primary/80">지출</span>했을까요?
          </h2>
        </motion.div>

        {categories.length > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="h-[220px] w-full pt-2"
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categories}
                  dataKey="amount"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={100}
                  paddingAngle={4}
                  stroke="none"
                >
                  {categories.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.hex} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: number) => [`${value.toLocaleString()}원`, "지출"]}
                  contentStyle={{ borderRadius: '16px', border: 'none', backgroundColor: '#18181b', color: '#fff', fontWeight: 'bold' }}
                  itemStyle={{ color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        <section className="space-y-3 pt-4">
          {categories.map((cat, idx) => (
            <motion.div
              key={cat.name}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="p-5 rounded-[28px] bg-white dark:bg-zinc-800 border border-none flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                <div className={`h-12 w-12 rounded-[20px] ${cat.color} bg-opacity-10 flex items-center justify-center`}>
                  <div className={`h-3 w-3 rounded-full ${cat.color}`} />
                </div>
                <span className="font-bold text-[15px]">{cat.name}</span>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="font-black text-[15px]">{cat.amount.toLocaleString()}원</span>
                <span className="text-xs font-bold text-zinc-400">
                  {totalAmount > 0 ? ((cat.amount / totalAmount) * 100).toFixed(1) : 0}%
                </span>
              </div>
            </motion.div>
          ))}
          {categories.length === 0 && !isLoading && (
             <div className="py-20 flex flex-col items-center justify-center text-center">
               <div className="h-16 w-16 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mb-4">
                 <ChartPieSlice size={32} className="text-zinc-300" weight="fill" />
               </div>
               <p className="text-sm font-bold text-zinc-400">지출 내역이 없습니다.</p>
             </div>
          )}
        </section>
      </main>
    </div>
  );
}
