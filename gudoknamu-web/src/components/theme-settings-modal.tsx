"use client";

import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Moon, Sun, Monitor } from "lucide-react";
import { useTheme } from "next-themes";

interface ThemeSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ThemeSettingsModal({ isOpen, onClose }: ThemeSettingsModalProps) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent showCloseButton={false} className="sm:max-w-[400px] p-0 overflow-visible !border-0 bg-transparent shadow-none">
        <div className="flex flex-col items-center gap-6 w-full px-4 sm:px-0">
          <div className="w-full bg-background rounded-[32px] overflow-hidden border-none relative">
            <div className="px-6 pt-8 pb-6">
              <DialogHeader className="mb-6 text-left">
                <DialogTitle className="text-2xl font-black tracking-tight flex items-center gap-2">
                  <div className="h-8 w-8 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-500">
                    <Moon size={20} />
                  </div>
                  테마 설정
                </DialogTitle>
                <DialogDescription className="text-muted-foreground font-medium">
                  앱의 화면 모드를 선택해주세요.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-3 mb-6">
                <button
                  onClick={() => setTheme("system")}
                  className={`w-full flex items-center p-4 rounded-2xl border-2 transition-all active:scale-[0.98] ${
                    theme === "system"
                      ? "border-purple-500 bg-purple-500/5"
                      : "border-transparent bg-zinc-50 dark:bg-zinc-800"
                  }`}
                >
                  <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 mr-4 ${
                    theme === "system" ? "bg-purple-500 text-white" : "bg-zinc-200 dark:bg-zinc-800 text-zinc-400"
                  }`}>
                    <Monitor size={20} />
                  </div>
                  <div className="flex-1 text-left">
                    <h4 className={`text-[15px] font-bold ${theme === "system" ? "text-purple-600 dark:text-purple-500" : "text-zinc-600 dark:text-zinc-400"}`}>
                      시스템 설정
                    </h4>
                    <p className="text-[12px] font-medium text-zinc-400 mt-0.5">
                      기기 설정에 맞춥니다.
                    </p>
                  </div>
                </button>

                <button
                  onClick={() => setTheme("light")}
                  className={`w-full flex items-center p-4 rounded-2xl border-2 transition-all active:scale-[0.98] ${
                    theme === "light"
                      ? "border-amber-500 bg-amber-500/5"
                      : "border-transparent bg-zinc-50 dark:bg-zinc-800"
                  }`}
                >
                  <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 mr-4 ${
                    theme === "light" ? "bg-amber-500 text-white" : "bg-zinc-200 dark:bg-zinc-800 text-zinc-400"
                  }`}>
                    <Sun size={20} />
                  </div>
                  <div className="flex-1 text-left">
                    <h4 className={`text-[15px] font-bold ${theme === "light" ? "text-amber-600 dark:text-amber-500" : "text-zinc-600 dark:text-zinc-400"}`}>
                      라이트 모드
                    </h4>
                    <p className="text-[12px] font-medium text-zinc-400 mt-0.5">
                      밝은 테마를 사용합니다.
                    </p>
                  </div>
                </button>

                <button
                  onClick={() => setTheme("dark")}
                  className={`w-full flex items-center p-4 rounded-2xl border-2 transition-all active:scale-[0.98] ${
                    theme === "dark"
                      ? "border-zinc-800 dark:border-zinc-500 bg-zinc-800/5"
                      : "border-transparent bg-zinc-50 dark:bg-zinc-800"
                  }`}
                >
                  <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 mr-4 ${
                    theme === "dark" ? "bg-zinc-800 dark:bg-zinc-500 text-white" : "bg-zinc-200 dark:bg-zinc-800 text-zinc-400"
                  }`}>
                    <Moon size={20} />
                  </div>
                  <div className="flex-1 text-left">
                    <h4 className={`text-[15px] font-bold ${theme === "dark" ? "text-zinc-800 dark:text-zinc-200" : "text-zinc-600 dark:text-zinc-400"}`}>
                      다크 모드
                    </h4>
                    <p className="text-[12px] font-medium text-zinc-400 mt-0.5">
                      어두운 테마를 사용합니다.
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
