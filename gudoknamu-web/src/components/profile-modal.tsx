"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UserCircle, CheckCircle } from "@phosphor-icons/react";
import axios from "axios";

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: { name: string; email: string; profileImage?: string | null; birthYear?: number | null } | null;
}

export function ProfileModal({ isOpen, onClose, user }: ProfileModalProps) {
  const [editName, setEditName] = useState("");
  const [editBirthYear, setEditBirthYear] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (user && isOpen) {
      setEditName(user.name);
      setEditBirthYear(user.birthYear ? user.birthYear.toString() : "");
      setIsSuccess(false);
      setError("");
    }
  }, [user, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!user) return;
    
    if (editName.length < 2) {
      setError("이름은 2자 이상 입력해주세요.");
      return;
    }
    
    let parsedBirthYear: number | null = null;
    if (editBirthYear) {
      parsedBirthYear = Number(editBirthYear);
      if (editBirthYear.length !== 4 || parsedBirthYear < 1900 || parsedBirthYear > new Date().getFullYear()) {
        setError("올바른 출생년도(4자리)를 입력해주세요.");
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
      const response = await fetch(`${apiUrl}/api/auth/profile`, {
        method: "PUT",
        headers: { 
          "Content-Type": "application/json",
          "user-email": user.email
        },
        body: JSON.stringify({ 
          name: editName, 
          birthYear: parsedBirthYear
        })
      });

      if (response.ok) {
        const updatedUser = await response.json();
        localStorage.setItem("user", JSON.stringify(updatedUser));
        
        setIsSubmitting(false);
        setIsSuccess(true);
        
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      } else {
        const errorData = await response.json();
        setIsSubmitting(false);
        setError(`프로필 수정 실패: ${errorData.error || "알 수 없는 오류"}`);
      }
    } catch (err) {
      setIsSubmitting(false);
      setError("네트워크 오류가 발생했습니다.");
    }
  };

  const handleClose = () => {
    if (!isSuccess) {
      // If we are not successful yet, just close it and reset state
      if (user) {
        setEditName(user.name);
        setEditBirthYear(user.birthYear ? user.birthYear.toString() : "");
      }
      setError("");
    }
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
                  프로필 변경 완료
                </h3>
                <p className="text-sm font-medium text-zinc-500">
                  성공적으로 정보가 업데이트되었습니다.
                </p>
              </div>
            ) : (
              <div className="px-6 pt-8 pb-6">
                <DialogHeader className="mb-6 text-left">
                  <DialogTitle className="text-2xl font-black tracking-tight flex items-center gap-2">
                    <div className="h-8 w-8 rounded-xl bg-zinc-800/10 dark:bg-zinc-100/10 flex items-center justify-center text-zinc-800 dark:text-zinc-100">
                      <UserCircle size={20} weight="fill" />
                    </div>
                    프로필 수정
                  </DialogTitle>
                  <DialogDescription className="text-muted-foreground font-medium">
                    사용자 정보를 변경할 수 있습니다.
                  </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label className="text-[11px] font-black uppercase tracking-tight text-zinc-400 ml-1">이메일 계정 (수정 불가)</Label>
                    <Input
                      type="text"
                      value={user?.email || ""}
                      readOnly
                      disabled
                      className="h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-800/50 border-2 border-transparent px-4 font-bold text-zinc-400 cursor-not-allowed"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-[11px] font-black uppercase tracking-tight text-zinc-400 ml-1">이름</Label>
                    <Input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="h-12 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border-2 border-transparent focus-visible:border-primary focus-visible:ring-0 px-4 font-bold transition-all"
                      placeholder="이름 입력"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-[11px] font-black uppercase tracking-tight text-zinc-400 ml-1">출생년도</Label>
                    <Input
                      type="number"
                      value={editBirthYear}
                      onChange={(e) => setEditBirthYear(e.target.value)}
                      className="h-12 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border-2 border-transparent focus-visible:border-primary focus-visible:ring-0 px-4 font-bold transition-all"
                      placeholder="예: 1995"
                    />
                  </div>

                  {error && (
                    <p className="text-red-500 font-bold text-sm text-center pt-2">
                      {error}
                    </p>
                  )}

                  <div className="pt-4 flex gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleClose}
                      className="flex-1 h-14 rounded-2xl font-black text-lg border-zinc-200 dark:border-zinc-800"
                    >
                      취소
                    </Button>
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex-1 h-14 rounded-2xl font-black text-lg"
                    >
                      변경하기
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
