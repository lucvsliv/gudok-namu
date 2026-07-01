"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { CreditCard, Calendar, Coins } from "@phosphor-icons/react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";

interface SpendingOverviewProps {
  totalAmount: number;
  count: number;
}

export function SpendingOverview({ totalAmount, count }: SpendingOverviewProps) {
  const router = useRouter();

  return (
    <Card
      className="relative overflow-hidden border-none shadow-none bg-primary text-white rounded-[28px] transition-transform duration-300"
    >
      <div className="absolute top-0 right-0 p-12 opacity-10 translate-x-4 -translate-y-4 pointer-events-none">
        <CreditCard size={128} weight="fill" className="rotate-12 text-white" />
      </div>

      <CardHeader className="relative z-10 flex flex-row items-start justify-between">
        <div>
          <CardDescription className="text-white/60 font-bold tracking-tight uppercase text-[14px] pt-3 pl-2 flex items-center gap-1.5">
            이번 달 총 결제 예정액
            <Coins size={16} weight="fill" />
          </CardDescription>
          <div className="flex items-center mt-2 mb-0 pl-2">
            <CardTitle className="text-[35px] font-bold tracking-normal text-white">
              {totalAmount.toLocaleString()}원
            </CardTitle>
          </div>
        </div>
      </CardHeader>

      <CardContent className="relative z-10">
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center gap-3 bg-white/10 py-2 px-3 rounded-2xl backdrop-blur-md border border-white/10">
            <div className="p-1.5 rounded-lg bg-white/10">
              <CreditCard size={16} weight="fill" />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] opacity-60 font-bold uppercase">이용 중</span>
              <span className="text-sm font-black">{count}개 서비스</span>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-white/10 py-2 px-3 rounded-2xl backdrop-blur-md border border-white/10">
            <div className="p-1.5 rounded-lg bg-white/10">
              <Calendar size={16} weight="fill" />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] opacity-60 font-bold uppercase">다음 결제</span>
              <span className="text-sm font-black">5월 15일</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
