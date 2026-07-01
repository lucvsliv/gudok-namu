"use client";

import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronRight, Calendar, Pencil } from "lucide-react";
import { TreeEvergreen } from "@phosphor-icons/react";
import { Subscription } from "@/types";
import {
  CATEGORY_MAP,
  CYCLE_MAP,
  getServiceLogo,
  SERVICE_NAME_MAP,
} from "@/lib/constants";
import { useState } from "react";

interface SubscriptionCardProps {
  subscription: Subscription;
  index: number;
  onClick?: (id: number, name: string) => void;
  isReadOnly?: boolean;
  rightElement?: React.ReactNode;
  onEditName?: () => void;
  isSelected?: boolean;
}

export function SubscriptionCard({
  subscription,
  index,
  onClick,
  isReadOnly,
  rightElement,
  onEditName,
  isSelected,
}: SubscriptionCardProps) {
  const [imgError, setImgError] = useState(false);
  const logoUrl = getServiceLogo(subscription.serviceName);

  const isClickable = !isReadOnly || !!onClick;

  const cardClass = `
    bg-white dark:bg-zinc-800 border overflow-hidden shadow-none transition-all ring-0 group rounded-[35px]
    ${isSelected ? "border-primary bg-primary/5" : "border-zinc-100 dark:border-transparent"}
    ${isClickable ? "active:scale-[0.98] cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-700/50" : ""}
  `;

  const serviceName =
    SERVICE_NAME_MAP[subscription.serviceName] ||
    subscription.serviceName;

  const billingCycle =
    CYCLE_MAP[subscription.billingCycle] ||
    subscription.billingCycle;

  const category =
    CATEGORY_MAP[subscription.category] ||
    subscription.category;

  const billingDate =
    subscription.nextBillingDate?.split("-")[2];

  const renderLogo = () => {
    if (!imgError && logoUrl) {
      return (
        <img
          src={logoUrl}
          alt={subscription.serviceName}
          className="h-5 w-5 object-contain rounded-[6px]"
          onError={() => setImgError(true)}
        />
      );
    }

    return (
      <TreeEvergreen size={18} className="text-zinc-400 dark:text-zinc-500" weight="regular" />
    );
  };

  return (
    <Card
      className={cardClass}
      onClick={() =>
        isClickable &&
        onClick?.(subscription.id, subscription.serviceName)
      }
    >
      <CardContent className="py-1 px-4 flex items-center gap-3">
        {/* 로고 */}
        <div className="relative h-9 w-9 shrink-0">
          <div className="absolute inset-0 bg-zinc-50 dark:bg-zinc-800 rounded-xl group-hover:scale-105 transition-transform" />
          <div className="relative h-full w-full rounded-xl bg-white dark:bg-zinc-800 border-[0.5px] border-zinc-100 dark:border-zinc-700 flex items-center justify-center overflow-hidden">
            {renderLogo()}
          </div>
        </div>

        {/* 메인 정보 (좌측/중앙) */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1 min-w-0">
            <h4 className="font-bold text-[15px] text-zinc-900 dark:text-zinc-100 truncate tracking-tight">
              {serviceName}
            </h4>
            {subscription.status === "CANCELLED" && (
              <span className="text-[10px] font-bold text-red-500 bg-red-50 dark:bg-red-950/30 px-1.5 py-0.5 rounded-md shrink-0">
                다음달 해지 예정
              </span>
            )}
            {onEditName && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (onEditName) onEditName();
                }}
                className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-400 hover:bg-zinc-200 hover:text-primary transition-colors shrink-0"
                title="구독 이름 수정"
              >
                <Pencil size={10} />
                <span className="text-[10px] font-bold">수정</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-[11px] font-bold text-zinc-400 bg-zinc-50 dark:bg-zinc-800/50 px-1.5 py-0.5 rounded-md uppercase tracking-tight">
              {category}
            </span>
            <div className="flex items-center gap-1 text-[11px] font-medium text-zinc-400">
              <Calendar size={10} className="text-zinc-300" />
              <span>매달 {billingDate}일</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex flex-col items-end">
            <div className="flex items-center gap-1">

              <span className="font-bold text-base text-zinc-900 dark:text-zinc-100 tracking-tight pr-1">
                {subscription.amount.toLocaleString()}원
              </span>
            </div>
          </div>
          {rightElement || (!isReadOnly && (
            <ChevronRight className="h-5 w-5 text-zinc-300 group-hover:text-zinc-500 transition-colors shrink-0" strokeWidth={2.5} />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}