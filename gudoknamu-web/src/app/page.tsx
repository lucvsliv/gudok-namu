"use client";

import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { RefreshCw, Bell, Calendar } from "lucide-react";
import { useRouter } from "next/navigation";
import { MainHeader } from "@/components/main-header";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Subscription } from "@/types";
import { SpendingOverview } from "@/components/dashboard/spending-overview";
import { getApiHeaders } from "@/lib/utils";

export default function DashboardPage() {
  const router = useRouter();
  const [userName, setUserName] = useState("사용자");
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        try {
          setUserName(JSON.parse(storedUser).name);
          setIsCheckingAuth(false);
        } catch (e) {
          router.replace("/login");
        }
      } else {
        router.replace("/login");
      }
    }
  }, [router]);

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

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const activeSubscriptions = subscriptions?.filter(s => {
    if (s.status === 'ACTIVE') return true;
    if (s.status === 'CANCELLED' && s.updatedAt) {
      const cancelDate = new Date(s.updatedAt);
      return cancelDate.getMonth() === currentMonth && cancelDate.getFullYear() === currentYear;
    }
    return false;
  }) || [];
  const totalMonthly = activeSubscriptions.reduce((acc, sub) => acc + sub.amount, 0);

  const strictlyActiveSubscriptions = subscriptions?.filter(s => s.status === 'ACTIVE') || [];
  const nextMonthTotal = strictlyActiveSubscriptions.reduce((acc, sub) => acc + sub.amount, 0);

  const lastMonthData = monthlyStats && Array.isArray(monthlyStats) && monthlyStats.length > 0 ? monthlyStats[0] : null;
  const lastMonthTotal = lastMonthData?.totalAmount ? Number(lastMonthData.totalAmount) : 0;

  const difference = (Number(totalMonthly) || 0) - lastMonthTotal;
  const percentChange = lastMonthTotal > 0 ? ((difference / lastMonthTotal) * 100).toFixed(1) : "0";

  if (isCheckingAuth) {
    return <div className="min-h-full flex items-center justify-center bg-slate-50 dark:bg-zinc-900"></div>;
  }

  return (
    <div className="flex flex-col min-h-full">
      <MainHeader
        showLogo={true}
        largeLogo={true}
        rightElement={
          <div className="flex items-center gap-3">
            <button
              className="p-1 rounded-full hover:bg-primary/5 transition-colors flex items-center justify-center outline-none"
              onClick={() => router.push("/notifications")}
            >
              <Bell className="h-5 w-5 text-primary" />
            </button>
          </div>
        }
      />

      <main className="flex-1 px-6 pt-6 space-y-8">
        {/* 메인 타이틀 텍스트 복구 및 위치 통일 */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-1"
        >
          <h2 className="text-2xl font-black tracking-tight text-zinc-900 dark:text-white leading-tight">
            <span className="text-primary/80">{userName}</span>님의<br />
            구독을 관리하고 있어요
          </h2>
        </motion.div>



        {/* 변화량 카드 섹션 */}
        <div className="space-y-3">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <SpendingOverview totalAmount={totalMonthly} count={activeSubscriptions.length} />
          </motion.div>

          {/* 다음 달 예상 결제액 카드 */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
            className="bg-white dark:bg-zinc-800 border-none rounded-[28px] p-5 flex items-center justify-between shadow-none"
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-primary/5 flex items-center justify-center text-primary">
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-tight">다음 달 예상 지출</p>
                <p className="text-sm font-black text-zinc-900 dark:text-zinc-100">
                  다음 달에는 <span className="text-primary">{nextMonthTotal.toLocaleString()}원</span>이 결제될 것 같아요
                </p>
              </div>
            </div>
          </motion.div>

          {/* 4.1 지난 달 대비 변화량 안내 카드 (금액) */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-white dark:bg-zinc-800 border-none rounded-[28px] p-5 flex items-center justify-between shadow-none"
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-primary/5 flex items-center justify-center">
                <RefreshCw className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-[11px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-tight">지난달 대비 지출</p>
                <p className="text-sm font-black text-zinc-900 dark:text-zinc-100">
                  {difference > 0
                    ? `${Math.round(difference).toLocaleString()}원 더 결제될 예정이에요`
                    : difference < 0
                      ? `${Math.round(Math.abs(difference)).toLocaleString()}원 절약했어요`
                      : "지난달과 동일하게 결제될 예정이에요"}
                </p>
              </div>
            </div>
            <div className={`text-xs font-black ${difference > 0 ? "text-rose-500" : "text-emerald-500"}`}>
              {difference !== 0 && (difference > 0 ? "▲" : "▼")} {Math.abs(Number(percentChange))}%
            </div>
          </motion.div>

          {/* 4.2 지난 달 대비 구독 개수 변화 카드 */}
          {(() => {
            const currentCount = activeSubscriptions.length;
            const lastMonthCount = lastMonthData?.subscriptionCount !== undefined ? Number(lastMonthData.subscriptionCount) : 0;
            const countDiff = currentCount - lastMonthCount;

            return (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white dark:bg-zinc-800 border-none rounded-[28px] p-5 flex items-center justify-between shadow-none"
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-2xl bg-primary/5 flex items-center justify-center text-primary">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                      <line x1="12" y1="8" x2="12" y2="16" />
                      <line x1="8" y1="12" x2="16" y2="12" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-tight">구독 서비스 개수</p>
                    <p className="text-sm font-black text-zinc-900 dark:text-zinc-100">
                      {countDiff > 0
                        ? `새로운 서비스 ${countDiff}개를 더 발견했어요`
                        : countDiff < 0
                          ? `${Math.abs(countDiff)}개의 구독을 정리했어요`
                          : "지난달과 구독 개수가 같아요"}
                    </p>
                  </div>
                </div>
                <div className={`px-2.5 py-1 rounded-full text-[10px] font-black ${countDiff > 0 ? "bg-rose-50 text-rose-500 dark:bg-rose-500/10 dark:text-rose-400" : countDiff < 0 ? "bg-emerald-50 text-emerald-500 dark:bg-emerald-500/10 dark:text-emerald-400" : "bg-zinc-50 text-zinc-400 dark:bg-zinc-500/10 dark:text-zinc-400"}`}>
                  {countDiff > 0 ? `+${countDiff}` : countDiff < 0 ? countDiff : "평온"}
                </div>
              </motion.div>
            );
          })()}
        </div>
      </main>
    </div>
  );
}
