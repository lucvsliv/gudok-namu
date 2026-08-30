"use client";

import { motion } from "framer-motion";
import { MainHeader } from "@/components/main-header";
import { TrendUp, Trophy, Users, ChartLineUp } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { getApiHeaders } from "@/lib/utils";
import { Subscription } from "@/types";
import { useState, useEffect } from "react";
import { AreaChart, Area, XAxis, YAxis, ReferenceLine, ResponsiveContainer } from "recharts";

export default function CompareStatsPage() {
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

  const { data: compareStats, isLoading: isStatsLoading } = useQuery<{ nationalAverage: number, peerAverage: number }>({
    queryKey: ["compareStats"],
    queryFn: async () => {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/stats/compare`, {
        headers: getApiHeaders()
      });
      return response.data;
    },
  });

  // Calculate user total
  const userTotal = subscriptions?.reduce((acc, sub) => acc + sub.amount, 0) || 0;

  const nationalAverage = compareStats?.nationalAverage !== undefined ? compareStats.nationalAverage : 28500;
  const peerAverage = compareStats?.peerAverage !== undefined ? compareStats.peerAverage : 35200;

  const percentAgainstNational = nationalAverage > 0 ? ((userTotal - nationalAverage) / nationalAverage * 100).toFixed(0) : 0;
  const percentAgainstPeers = peerAverage > 0 ? ((userTotal - peerAverage) / peerAverage * 100).toFixed(0) : 0;

  const generateDistribution = (mean: number, stdDev: number) => {
    const data = [];
    for (let i = 0; i <= 40; i++) {
      const x = Math.max(0, mean - 3 * stdDev + (i / 40) * 6 * stdDev);
      const y = Math.exp(-0.5 * Math.pow((x - mean) / stdDev, 2));
      data.push({ x, y });
    }
    // ensure userTotal is plottable even if it's far out
    data.push({ x: userTotal, y: Math.exp(-0.5 * Math.pow((userTotal - mean) / stdDev, 2)) });
    return data.sort((a, b) => a.x - b.x);
  };

  const peerDist = generateDistribution(peerAverage, 15000);
  const nationalDist = generateDistribution(nationalAverage, 12000);

  // Calculate mock percentile rank (higher spend = higher top percentage like top 10%)
  // If user spends more than peer average, they are in the top % 
  let percentile = 50;
  if (userTotal > peerAverage * 2) percentile = 5;
  else if (userTotal > peerAverage * 1.5) percentile = 15;
  else if (userTotal > peerAverage) percentile = 30;
  else if (userTotal > peerAverage * 0.8) percentile = 45;
  else if (userTotal > peerAverage * 0.5) percentile = 70;
  else percentile = 90;

  return (
    <div className="flex flex-col min-h-full">
      <MainHeader
        showBackButton={true}
        showLogo={false}
        title="전체 통계"
        icon={<Trophy size={24} weight="regular" className="text-primary" />}
      />

      <main className="flex-1 px-6 pt-6 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-1"
        >
          <h2 className="text-2xl font-black tracking-tight text-zinc-900 dark:text-zinc-100 leading-tight">
            <span className="text-primary/80">{userName}</span>님의 구독료는<br />
            전국 상위 <span className="text-primary/80">{percentile}%</span>입니다
          </h2>
          <p className="text-zinc-500 font-medium text-sm pt-2">
            나와 비슷한 연령대의 사람들과 비교해봤어요.
          </p>
        </motion.div>



        <section className="space-y-4">
          <div className="space-y-3">
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="p-5 rounded-[28px] bg-white dark:bg-zinc-800 border-none flex flex-col gap-3"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                  <Users size={20} weight="fill" />
                </div>
                <div className="flex flex-col">
                  <span className="font-bold text-[15px]">2030 또래 그룹 비교</span>
                  <span className="text-xs font-medium text-zinc-400">나와 비슷한 연령대의 평균 구독료</span>
                </div>
              </div>
              <div className="bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl p-4 mt-1">
                <div className="h-[90px] w-full mt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={peerDist} margin={{ top: 25, right: 10, left: 10, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorPeer" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <Area type="monotone" dataKey="y" stroke="hsl(var(--primary))" strokeOpacity={0.4} strokeWidth={2} fillOpacity={1} fill="url(#colorPeer)" isAnimationActive={true} />
                      <ReferenceLine segment={[{x: peerAverage, y: 0}, {x: peerAverage, y: 1.0}]} stroke="#a1a1aa" strokeDasharray="3 3" label={{ position: 'top', value: '평균', fill: '#a1a1aa', fontSize: 10, fontWeight: 'bold' }} />
                      <ReferenceLine segment={[{x: userTotal, y: 0}, {x: userTotal, y: 1.2}]} stroke="hsl(var(--primary))" strokeWidth={2} label={{ position: 'top', value: '나', fill: 'hsl(var(--primary))', fontSize: 12, fontWeight: 'bold' }} />
                      <XAxis dataKey="x" hide type="number" domain={['dataMin', 'dataMax']} />
                      <YAxis hide domain={[0, 1.2]} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex justify-between items-center mt-3 px-2">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-zinc-400"></div>
                    <span className="text-[11px] font-bold text-zinc-500">평균: {peerAverage.toLocaleString()}원</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-primary"></div>
                    <span className="text-[11px] font-bold text-primary">나: {userTotal.toLocaleString()}원</span>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="p-5 rounded-[28px] bg-white dark:bg-zinc-800 border-none flex flex-col gap-3"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                  <ChartLineUp size={20} weight="fill" />
                </div>
                <div className="flex flex-col">
                  <span className="font-bold text-[15px]">전체 사용자 평균 비교</span>
                  <span className="text-xs font-medium text-zinc-400">구독나무 전체 사용자의 평균 구독료</span>
                </div>
              </div>
              <div className="bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl p-4 mt-1">
                <div className="h-[90px] w-full mt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={nationalDist} margin={{ top: 25, right: 10, left: 10, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorNat" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <Area type="monotone" dataKey="y" stroke="hsl(var(--primary))" strokeOpacity={0.4} strokeWidth={2} fillOpacity={1} fill="url(#colorNat)" isAnimationActive={true} />
                      <ReferenceLine segment={[{x: nationalAverage, y: 0}, {x: nationalAverage, y: 1.0}]} stroke="#a1a1aa" strokeDasharray="3 3" label={{ position: 'top', value: '평균', fill: '#a1a1aa', fontSize: 10, fontWeight: 'bold' }} />
                      <ReferenceLine segment={[{x: userTotal, y: 0}, {x: userTotal, y: 1.2}]} stroke="hsl(var(--primary))" strokeWidth={2} label={{ position: 'top', value: '나', fill: 'hsl(var(--primary))', fontSize: 12, fontWeight: 'bold' }} />
                      <XAxis dataKey="x" hide type="number" domain={['dataMin', 'dataMax']} />
                      <YAxis hide domain={[0, 1.2]} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex justify-between items-center mt-3 px-2">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-zinc-400"></div>
                    <span className="text-[11px] font-bold text-zinc-500">평균: {nationalAverage.toLocaleString()}원</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-primary"></div>
                    <span className="text-[11px] font-bold text-primary">나: {userTotal.toLocaleString()}원</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      </main>
    </div>
  );
}
