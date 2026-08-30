"use client";

import { motion } from "framer-motion";
import {
  ChartPieSlice,
  TrendUp,
  Wallet,
  ArrowUpRight,
  CaretRight,
  MagicWand
} from "@phosphor-icons/react";
import { MainHeader } from "@/components/main-header";
import { ChartBar } from "@phosphor-icons/react";
import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { getApiHeaders } from "@/lib/utils";
import { Subscription } from "@/types";
import { CATEGORY_MAP } from "@/lib/constants";

export default function StatsPage() {
  const router = useRouter();
  const [userName, setUserName] = useState("주환");

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        if (parsed.name) setUserName(parsed.name);
      } catch (e) {
        console.error("Failed to parse user from localStorage", e);
      }
    }
  }, []);

  const { data: subscriptions, isLoading } = useQuery<Subscription[]>({
    queryKey: ["subscriptions"],
    queryFn: async () => {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/subscriptions`, {
        headers: getApiHeaders()
      });
      return response.data;
    },
  });

  const { data: monthlyStats } = useQuery<any[]>({
    queryKey: ["monthlyStats"],
    queryFn: async () => {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/stats/monthly`, {
        headers: getApiHeaders()
      });
      return response.data;
    },
  });

  const krwTotal = subscriptions?.reduce((acc, sub) => acc + sub.amount, 0) || 0;
  const totalMonthly = krwTotal;

  // Use the most recent past month's data as lastMonthTotal
  const lastMonthData = monthlyStats && Array.isArray(monthlyStats) && monthlyStats.length > 0 ? monthlyStats[0] : null;
  const lastMonthTotal = lastMonthData?.totalAmount ? Number(lastMonthData.totalAmount) : 0;

  const difference = (Number(totalMonthly) || 0) - lastMonthTotal;
  const percentChange = lastMonthTotal > 0 ? ((difference / lastMonthTotal) * 100).toFixed(1) : "0";
  const isIncreased = difference >= 0;

  const categoryColors: Record<string, string> = {
    "Entertainment": "bg-purple-500",
    "Shopping": "bg-blue-500",
    "Utilities": "bg-emerald-500",
    "Food": "bg-orange-500",
    "Music": "bg-pink-500",
    "Education": "bg-yellow-500",
    "Other": "bg-zinc-400"
  };

  const categoryMap = subscriptions?.reduce((acc: any, sub) => {
    const cat = sub.category || "Other";
    const amount = sub.amount;
    acc[cat] = (acc[cat] || 0) + amount;
    return acc;
  }, {} as Record<string, number>) || {};

  const categories = Object.entries(categoryMap)
    .map(([key, amount]) => ({
      name: CATEGORY_MAP[key] || key,
      amount,
      color: categoryColors[key] || "bg-zinc-400"
    }))
    .sort((a, b) => b.amount - a.amount);

  const chartData = useMemo(() => {
    const data = [];
    if (Array.isArray(monthlyStats)) {
      const pastMonths = [...monthlyStats].reverse().slice(-5);
      pastMonths.forEach(stat => {
        data.push({
          name: `${stat.month}월`,
          amount: Number(stat.totalAmount),
          isCurrent: false
        });
      });
    }
    const currentMonth = new Date().getMonth() + 1;
    data.push({
      name: `${currentMonth}월(현재)`,
      amount: totalMonthly,
      isCurrent: true
    });
    return data;
  }, [monthlyStats, totalMonthly]);

  return (
    <div className="flex flex-col min-h-full">
      <MainHeader
        showBackButton={false}
        showLogo={false}
        title="소비 통계"
        icon={<ChartBar size={24} weight="regular" className="text-primary" />}
      />

      <main className="flex-1 px-6 pt-6 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-1"
        >
          <h2 className="text-2xl font-black tracking-tight text-zinc-900 dark:text-zinc-100 leading-tight">
            <span className="text-primary/80">{userName}</span>님의 소비를<br />
            분석해봤어요
          </h2>
        </motion.div>

        <div className="flex flex-col gap-3">
          {/* Combined Chart & Total Spending Card */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="p-5 rounded-[28px] bg-white dark:bg-zinc-800 border-none flex flex-col gap-3"
          >
            {/* Total Spending Info */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-zinc-400 font-bold text-sm">
                  <Wallet size={16} weight="fill" className="text-primary" />
                  이번 달 총 지출
                </div>
                <div className={`flex items-center gap-1 font-bold text-[10px] px-2 py-0.5 rounded-full ${isIncreased ? "text-rose-500 bg-rose-50 dark:bg-rose-500/10 dark:text-rose-400" : "text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 dark:text-emerald-400"}`}>
                  <TrendUp size={10} weight="bold" className={isIncreased ? "" : "rotate-180"} />
                  {Math.abs(Number(percentChange))}%
                </div>
              </div>
              <div className="pt-1">
                <span className="text-2xl font-black tracking-tighter">{totalMonthly.toLocaleString()}원</span>
              </div>
              <p className="text-[13px] text-muted-foreground font-medium">
                지난달보다 {Math.round(Math.abs(difference)).toLocaleString()}원 더 {isIncreased ? "지출하고 있어요" : "아꼈어요"}
              </p>
            </div>

            {/* Chart */}
            <div className="h-[120px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: '#A1A1AA', fontWeight: 'bold' }}
                    dy={10}
                  />
                  <YAxis hide />
                  <Tooltip
                    cursor={{ fill: 'transparent' }}
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold px-3 py-2 rounded-xl shadow-xl">
                            {Number(payload[0].value).toLocaleString()}원
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="amount" radius={[6, 6, 6, 6]} maxBarSize={40}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.isCurrent ? 'hsl(var(--primary))' : 'hsl(var(--primary) / 0.15)'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Category Button */}
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            onClick={() => router.push('/stats/category')}
            whileTap={{ scale: 0.98 }}
            className="w-full p-5 rounded-[28px] bg-white dark:bg-zinc-800 border-none flex items-center justify-between"
          >
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-[20px] bg-primary/10 flex items-center justify-center">
                <ChartPieSlice size={24} weight="fill" className="text-primary" />
              </div>
              <div className="flex flex-col items-start">
                <span className="font-bold text-[15px] text-zinc-900 dark:text-zinc-100">카테고리별 통계</span>
                <span className="text-[12px] font-medium text-zinc-400 mt-0.5">분야별 지출 내역을 자세히 확인하세요</span>
              </div>
            </div>
            <CaretRight size={20} className="text-zinc-300 dark:text-zinc-600" />
          </motion.button>
          {/* Peer Comparison Button */}
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            onClick={() => router.push('/stats/compare')}
            whileTap={{ scale: 0.98 }}
            className="w-full p-5 rounded-[28px] bg-white dark:bg-zinc-800 border-none flex items-center justify-between"
          >
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-[20px] bg-primary/10 flex items-center justify-center">
                <TrendUp size={24} weight="bold" className="text-primary" />
              </div>
              <div className="flex flex-col items-start">
                <span className="font-bold text-[15px] text-zinc-900 dark:text-zinc-100">내 구독료는 전국 몇 등?</span>
                <span className="text-[12px] font-medium text-zinc-400 mt-0.5">또래 평균과 소비 패턴을 비교해보세요</span>
              </div>
            </div>
            <CaretRight size={20} className="text-zinc-300 dark:text-zinc-600" />
          </motion.button>
        </div>
      </main>
    </div>
  );
}
