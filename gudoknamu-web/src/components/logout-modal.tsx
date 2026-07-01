"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { SignOut } from "@phosphor-icons/react";

interface LogoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function LogoutModal({ isOpen, onClose, onConfirm }: LogoutModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent showCloseButton={false} className="sm:max-w-[320px] p-0 overflow-visible !border-0 bg-transparent shadow-none">
        <div className="flex flex-col items-center gap-6 w-full px-4 sm:px-0">
          <div className="w-full bg-background rounded-[32px] overflow-hidden border-none relative">
            <div className="px-6 pt-8 pb-6 text-center">
              <div className="h-16 w-16 bg-red-500/10 rounded-[20px] flex items-center justify-center mx-auto mb-5 text-red-500">
                <SignOut size={32} weight="fill" />
              </div>
              <DialogHeader className="mb-6">
                <DialogTitle className="text-xl font-black tracking-tight text-center">
                  로그아웃 하시겠습니까?
                </DialogTitle>
                <DialogDescription className="text-center text-zinc-500 font-medium">
                  언제든 다시 로그인하실 수 있습니다.
                </DialogDescription>
              </DialogHeader>

              <div className="flex gap-3">
                <Button 
                  type="button" 
                  variant="outline"
                  className="flex-1 h-14 rounded-2xl font-bold text-base border-zinc-200 dark:border-zinc-800" 
                  onClick={onClose}
                >
                  취소
                </Button>
                <Button 
                  type="button" 
                  className="flex-1 h-14 rounded-2xl font-bold text-base bg-red-500 hover:bg-red-600 text-white border-none" 
                  onClick={() => {
                    onClose();
                    onConfirm();
                  }}
                >
                  로그아웃
                </Button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
