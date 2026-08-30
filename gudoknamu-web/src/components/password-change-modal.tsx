"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ShieldCheck, Eye, EyeSlash, CheckCircle } from "@phosphor-icons/react";
import axios from "axios";
import { getApiHeaders } from "@/lib/utils";

interface PasswordChangeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PasswordChangeModal({ isOpen, onClose }: PasswordChangeModalProps) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("모든 필드를 입력해주세요.");
      return;
    }

    if (newPassword.length < 8) {
      setError("새 비밀번호는 8자 이상이어야 합니다.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("새 비밀번호가 일치하지 않습니다.");
      return;
    }

    setIsSubmitting(true);

    try {
      await axios.put(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/auth/password`,
        {
          currentPassword,
          newPassword
        },
        {
          headers: getApiHeaders()
        }
      );

      setIsSubmitting(false);
      setIsSuccess(true);
      
      setTimeout(() => {
        handleClose();
      }, 2000);
    } catch (err: any) {
      setIsSubmitting(false);
      const errorMsg = err.response?.data?.error || "비밀번호 변경에 실패했습니다.";
      setError(errorMsg);
    }
  };

  const handleClose = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setError("");
    setShowCurrent(false);
    setShowNew(false);
    setIsSuccess(false);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) handleClose(); }}>
      <DialogContent showCloseButton={false} className="sm:max-w-[400px] p-0 overflow-visible !border-0 bg-transparent shadow-none">
        <div className="flex flex-col items-center gap-6 w-full px-4 sm:px-0">
          <div className="w-full bg-background rounded-[32px] overflow-hidden border-none relative">
            
            {isSuccess ? (
              <div className="px-6 py-12 flex flex-col items-center justify-center text-center space-y-4">
                <div className="h-16 w-16 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 mb-2">
                  <CheckCircle size={32} weight="fill" />
                </div>
                <h3 className="text-xl font-black tracking-tight text-zinc-900 dark:text-zinc-100">
                  비밀번호 변경 완료
                </h3>
                <p className="text-sm font-medium text-zinc-500">
                  안전하게 비밀번호가 변경되었습니다.
                </p>
              </div>
            ) : (
              <div className="px-6 pt-8 pb-6">
                <DialogHeader className="mb-6 text-left">
                  <DialogTitle className="text-2xl font-black tracking-tight flex items-center gap-2">
                    <div className="h-8 w-8 rounded-xl bg-zinc-800/10 dark:bg-zinc-100/10 flex items-center justify-center text-zinc-800 dark:text-zinc-100">
                      <ShieldCheck size={20} weight="fill" />
                    </div>
                    비밀번호 변경
                  </DialogTitle>
                  <DialogDescription className="text-muted-foreground font-medium">
                    계정을 안전하게 보호하기 위해 비밀번호를 변경합니다.
                  </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label className="text-[11px] font-black uppercase tracking-tight text-zinc-400 ml-1">현재 비밀번호</Label>
                    <div className="relative">
                      <Input
                        type={showCurrent ? "text" : "password"}
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="h-12 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border-2 border-transparent focus-visible:border-primary focus-visible:ring-0 px-4 font-bold transition-all"
                        placeholder="현재 비밀번호 입력"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrent(!showCurrent)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors outline-none"
                      >
                        {showCurrent ? <EyeSlash size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-[11px] font-black uppercase tracking-tight text-zinc-400 ml-1">새 비밀번호</Label>
                    <div className="relative">
                      <Input
                        type={showNew ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="h-12 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border-2 border-transparent focus-visible:border-primary focus-visible:ring-0 px-4 font-bold transition-all"
                        placeholder="새 비밀번호 입력"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNew(!showNew)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors outline-none"
                      >
                        {showNew ? <EyeSlash size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-[11px] font-black uppercase tracking-tight text-zinc-400 ml-1">새 비밀번호 확인</Label>
                    <Input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="h-12 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border-2 border-transparent focus-visible:border-primary focus-visible:ring-0 px-4 font-bold transition-all"
                      placeholder="새 비밀번호 다시 입력"
                    />
                  </div>

                  {error && (
                    <div className="text-rose-500 text-xs font-bold px-1 pt-1">
                      {error}
                    </div>
                  )}

                  <div className="flex flex-col gap-2 pt-4">
                    <Button 
                      type="submit" 
                      disabled={isSubmitting}
                      className="w-full h-12 rounded-2xl font-black text-base"
                    >
                      {isSubmitting ? "변경 중..." : "비밀번호 변경하기"}
                    </Button>
                    <Button 
                      type="button" 
                      variant="ghost" 
                      className="w-full h-10 rounded-xl font-bold text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300" 
                      onClick={handleClose}
                    >
                      취소
                    </Button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
