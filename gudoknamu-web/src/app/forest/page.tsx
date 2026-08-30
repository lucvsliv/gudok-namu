"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MainHeader } from "@/components/main-header";
import { Button } from "@/components/ui/button";
import { TreeEvergreen, Users, CaretRight, Plus, Leaf } from "@phosphor-icons/react";
import axios from "axios";
import { getApiHeaders } from "@/lib/utils";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface Group {
  id: number;
  ownerName: string;
  serviceName: string;
  totalPrice: number;
  costPerMember: number;
  maxMembers: number;
  currentMembers: number;
  status: string;
}

import { getServiceLogo } from "@/lib/constants";

function GroupCard({ group, index, onClick }: { group: Group, index: number, onClick: () => void }) {
  const [imgError, setImgError] = useState(false);
  const logoUrl = getServiceLogo(group.serviceName);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      onClick={onClick}
      className="bg-white dark:bg-zinc-800 rounded-[24px] p-4 border-none cursor-pointer hover:border-primary transition-colors active:scale-[0.98] flex items-center justify-between group"
    >
      <div className="flex items-center gap-3">
        {/* 구독 카드 스타일의 로고 */}
        <div className="relative h-11 w-11 shrink-0">
          <div className="absolute inset-0 bg-zinc-50 dark:bg-zinc-800 rounded-xl group-hover:scale-105 transition-transform" />
          <div className="relative h-full w-full rounded-[16px] bg-white dark:bg-zinc-800 border-[0.5px] border-zinc-100 dark:border-zinc-700 flex items-center justify-center overflow-hidden">
            {!imgError && logoUrl ? (
              <img 
                src={logoUrl} 
                alt={group.serviceName} 
                className="w-full h-full object-contain p-2"
                onError={() => setImgError(true)}
              />
            ) : (
              <TreeEvergreen size={22} className="text-zinc-400 dark:text-zinc-500" weight="regular" />
            )}
          </div>
        </div>

        <div className="flex flex-col justify-center">
          <h3 className="font-bold text-[15px] text-zinc-900 dark:text-white leading-tight mb-1">{group.serviceName}</h3>
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-zinc-500 font-semibold">{group.ownerName}님</span>
            <div className="w-1 h-1 rounded-full bg-zinc-300 dark:bg-zinc-600"></div>
            <span className="flex items-center gap-1 text-[11px] font-bold text-zinc-500">
              <Users size={12} weight="bold" />
              {group.currentMembers}/{group.maxMembers}
            </span>
          </div>
        </div>
      </div>

      <div className="text-right flex items-center gap-3">
        <div className="flex flex-col items-end">
          <div className="text-[10px] text-zinc-400 font-bold leading-none mb-1">1인당</div>
          <div className="font-black text-primary text-[15px] flex items-center gap-1 leading-none">
            <Leaf size={14} weight="fill" />
            {group.costPerMember.toLocaleString()}
          </div>
        </div>
        <CaretRight size={16} weight="bold" className="text-zinc-300" />
      </div>
    </motion.div>
  );
}

export default function ForestPage() {
  const router = useRouter();
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedService, setSelectedService] = useState<string | null>(null);

  useEffect(() => {
    fetchGroups();
  }, []);

  const fetchGroups = async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
      const res = await axios.get(`${apiUrl}/api/groups`, { headers: getApiHeaders() });
      if (Array.isArray(res.data)) {
        setGroups(res.data);
      } else {
        console.error("API did not return an array", res.data);
        setGroups([]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const uniqueServices = Array.from(new Set(groups.map((g) => g.serviceName)));

  const displayedGroups = selectedService
    ? groups.filter((g) => g.serviceName === selectedService)
    : groups;

  return (
    <div className="flex flex-col min-h-full pb-6">
      <MainHeader title="구독 숲" showLogo={false} icon={<TreeEvergreen size={26} className="text-primary" weight="regular" />} />

      <div className="pt-6 pb-2 space-y-5">
        <motion.div 
          className="px-6 flex justify-between items-end"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div>
            <h2 className="text-2xl font-black text-zinc-900 dark:text-white mb-1 tracking-tight leading-tight">
              다함께 구독 숲을<br />가꾸어보세요
            </h2>
            <p className="text-zinc-500 font-medium text-sm">같이 구독하고 비용을 1/N로 아껴보세요.</p>
          </div>
          <Button
            onClick={() => router.push("/forest/create")}
            className="h-12 px-4 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-bold gap-2 active:scale-95 transition-all shadow-none"
          >
            <TreeEvergreen size={20} weight="bold" />
            나무 심기
          </Button>
        </motion.div>

        {/* Filter Chips */}
        {uniqueServices.length > 0 && (
          <motion.div 
            className="px-6 w-full overflow-x-auto no-scrollbar py-1"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="flex items-center gap-2 w-max">
              <button
                onClick={() => setSelectedService(null)}
                className={cn(
                  "px-4 py-2 rounded-full text-[13px] font-bold transition-colors",
                  selectedService === null
                    ? "bg-primary text-white dark:bg-white dark:text-black"
                    : "bg-white text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                )}
              >
                전체보기
              </button>
              {uniqueServices.map((service) => (
                <button
                  key={service}
                  onClick={() => setSelectedService(service)}
                  className={cn(
                    "px-4 py-2 rounded-full text-[13px] font-bold transition-colors",
                    selectedService === service
                      ? "bg-primary text-white dark:bg-white dark:text-black"
                      : "bg-white text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                  )}
                >
                  {service}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        <div className="px-6">
          {loading ? null : displayedGroups.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center bg-zinc-50 dark:bg-zinc-800/50 rounded-[32px] border-none">
              <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mb-4">
                <TreeEvergreen size={32} className="text-zinc-400" />
              </div>
              <h3 className="font-bold text-lg mb-1">
                {selectedService ? "해당 서비스의 나무가 없어요" : "아직 심어진 나무가 없어요"}
              </h3>
              <p className="text-zinc-500 text-sm">직접 첫 번째 나무를 심어보세요!</p>
            </div>
          ) : (
            <div className="grid gap-3">
              {displayedGroups.map((group, index) => (
                <GroupCard 
                  key={group.id} 
                  group={group} 
                  index={index} 
                  onClick={() => router.push(`/forest/${group.id}`)} 
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
