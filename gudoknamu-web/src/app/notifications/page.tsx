"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ChevronLeft, CheckCircle2, Trash2, Clock, Info } from "lucide-react";
import { MainHeader } from "@/components/main-header";
import { Bell as PhBell } from "@phosphor-icons/react";
import { motion, AnimatePresence } from "framer-motion";

import { useEffect, useState } from "react";

export default function NotificationsPage() {
  const router = useRouter();

  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    const load = () => {
      try {
        const data = localStorage.getItem("app_notifications");
        if (data) setNotifications(JSON.parse(data));
      } catch (e) {
        console.error(e);
      }
    };
    load();
    window.addEventListener("app_notifications_updated", load);
    return () => window.removeEventListener("app_notifications_updated", load);
  }, []);

  const formatTime = (timestamp: number) => {
    const diff = Date.now() - timestamp;
    if (diff < 60000) return "방금 전";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}분 전`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}시간 전`;
    
    // YYYY-MM-DD HH:mm
    const date = new Date(timestamp);
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    const hh = String(date.getHours()).padStart(2, '0');
    const mm = String(date.getMinutes()).padStart(2, '0');
    return `${y}-${m}-${d} ${hh}:${mm}`;
  };
  
  const getIcon = (type: string) => {
    switch (type) {
      case "success": return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case "error": return <Info className="h-5 w-5 text-red-500" />;
      default: return <Info className="h-5 w-5 text-blue-500" />;
    }
  };

  const getCategory = (type: string) => {
    switch (type) {
      case "success": return "Success";
      case "error": return "Error";
      default: return "System";
    }
  };

  const markAllAsRead = () => {
    const updated = notifications.map(n => ({ ...n, isRead: true }));
    setNotifications(updated);
    localStorage.setItem("app_notifications", JSON.stringify(updated));
  };
  
  const clearAll = () => {
    setNotifications([]);
    localStorage.removeItem("app_notifications");
  };

  return (
    <div className="flex flex-col min-h-full pb-10">
      <MainHeader
        showLogo={false}
        title="알림 센터"
        icon={<PhBell size={24} weight="fill" className="text-primary" />}
        showBackButton={true}
        rightElement={
          <Button variant="ghost" size="icon" onClick={clearAll} className="rounded-full text-zinc-400 hover:bg-primary/5">
            <Trash2 className="h-5 w-5" />
          </Button>
        }
      />

      <main className="flex-1 px-6 pt-6 pb-12 space-y-6">
        <div className="space-y-3">
          {notifications.map((n, idx) => (
            <motion.div
              key={n.id}
              onClick={n.onClick}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className={`p-5 rounded-[28px] border-none bg-white dark:bg-zinc-800 flex gap-4 transition-all active:scale-[0.98] cursor-pointer ${!n.isRead ? "bg-zinc-50 dark:bg-zinc-800/30" : ""}`}
            >
              <div className="h-12 w-12 rounded-2xl bg-zinc-50 dark:bg-zinc-800 flex items-center justify-center shrink-0">
                {getIcon(n.type)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-black text-primary uppercase tracking-tight">{getCategory(n.type)}</span>
                  <span className="text-[10px] font-bold text-zinc-400">{formatTime(n.timestamp)}</span>
                </div>
                <h4 className={`text-[15px] font-black mb-1 tracking-tight ${!n.isRead ? "text-zinc-900 dark:text-white" : "text-zinc-500"}`}>
                  {n.title}
                </h4>
                <p className="text-xs text-zinc-500 leading-relaxed font-medium">
                  {n.body}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        {notifications.length === 0 && (
          <div className="py-32 flex flex-col items-center justify-center text-center">
            <div className="h-20 w-20 bg-zinc-50 dark:bg-zinc-800 rounded-full flex items-center justify-center mb-6">
              <PhBell className="h-10 w-10 text-zinc-200" />
            </div>
            <h3 className="text-lg font-black tracking-tight text-zinc-900 dark:text-white mb-1">알림이 비어있습니다</h3>
            <p className="text-sm text-zinc-400 font-bold">중요한 소식이 생기면 이곳에 알려드릴게요.</p>
          </div>
        )}
      </main>
    </div>
  );
}
