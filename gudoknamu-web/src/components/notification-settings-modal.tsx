"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Bell, BellOff } from "lucide-react";

interface NotificationSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function NotificationSettingsModal({ isOpen, onClose }: NotificationSettingsModalProps) {
  const [isEnabled, setIsEnabled] = useState(true);

  useEffect(() => {
    if (isOpen) {
      const stored = localStorage.getItem("notifications_enabled");
      if (stored === "false") {
        setIsEnabled(false);
      } else {
        setIsEnabled(true);
      }
    }
  }, [isOpen]);

  const handleToggle = async (enable: boolean) => {
    setIsEnabled(enable);
    localStorage.setItem("notifications_enabled", enable ? "true" : "false");

    if (enable && typeof window !== "undefined" && "Notification" in window) {
      if (Notification.permission === "default") {
        try {
          await Notification.requestPermission();
        } catch (e) {
          console.error("Failed to request permission", e);
        }
      }
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent showCloseButton={false} className="sm:max-w-[400px] p-0 overflow-visible !border-0 bg-transparent shadow-none">
        <div className="flex flex-col items-center gap-6 w-full px-4 sm:px-0">
          <div className="w-full bg-background rounded-[32px] overflow-hidden border-none relative">
            <div className="px-6 pt-8 pb-6">
              <DialogHeader className="mb-6 text-left">
                <DialogTitle className="text-2xl font-black tracking-tight flex items-center gap-2">
                  <div className="h-8 w-8 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500">
                    <Bell size={20} />
                  </div>
                  알림 설정
                </DialogTitle>
                <DialogDescription className="text-muted-foreground font-medium">
                  앱 푸쉬 알림 수신 여부를 설정합니다.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-3 mb-6">
                <button
                  onClick={() => handleToggle(true)}
                  className={`w-full flex items-center p-4 rounded-2xl border-2 transition-all active:scale-[0.98] ${
                    isEnabled
                      ? "border-amber-500 bg-amber-500/5"
                      : "border-transparent bg-zinc-50 dark:bg-zinc-800"
                  }`}
                >
                  <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 mr-4 ${
                    isEnabled ? "bg-amber-500 text-white" : "bg-zinc-200 dark:bg-zinc-800 text-zinc-400"
                  }`}>
                    <Bell size={20} />
                  </div>
                  <div className="flex-1 text-left">
                    <h4 className={`text-[15px] font-bold ${isEnabled ? "text-amber-600 dark:text-amber-500" : "text-zinc-600 dark:text-zinc-400"}`}>
                      알림 허용
                    </h4>
                    <p className="text-[12px] font-medium text-zinc-400 mt-0.5">
                      결제 알림 등 중요 소식을 받습니다.
                    </p>
                  </div>
                </button>

                <button
                  onClick={() => handleToggle(false)}
                  className={`w-full flex items-center p-4 rounded-2xl border-2 transition-all active:scale-[0.98] ${
                    !isEnabled
                      ? "border-zinc-800 dark:border-zinc-600 bg-zinc-100 dark:bg-zinc-800"
                      : "border-transparent bg-zinc-50 dark:bg-zinc-800"
                  }`}
                >
                  <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 mr-4 ${
                    !isEnabled ? "bg-zinc-800 dark:bg-zinc-600 text-white" : "bg-zinc-200 dark:bg-zinc-800 text-zinc-400"
                  }`}>
                    <BellOff size={20} />
                  </div>
                  <div className="flex-1 text-left">
                    <h4 className={`text-[15px] font-bold ${!isEnabled ? "text-zinc-800 dark:text-zinc-200" : "text-zinc-600 dark:text-zinc-400"}`}>
                      알림 거부
                    </h4>
                    <p className="text-[12px] font-medium text-zinc-400 mt-0.5">
                      앱에서 보내는 모든 알림을 차단합니다.
                    </p>
                  </div>
                </button>
              </div>

              <div className="mt-6">
                <Button 
                  type="button" 
                  className="w-full h-14 rounded-2xl font-black text-lg" 
                  onClick={onClose}
                >
                  확인
                </Button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
