"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Pencil, X, Loader2 } from "lucide-react";

interface EditNameModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentName: string;
  onSave: (newName: string) => void;
}

export function EditNameModal({ isOpen, onClose, currentName, onSave }: EditNameModalProps) {
  const [name, setName] = useState(currentName);

  useEffect(() => {
    setName(currentName);
  }, [currentName, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onSave(name.trim());
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent showCloseButton={false} className="sm:max-w-[400px] p-0 overflow-visible !border-0 bg-transparent shadow-none">
        <div className="flex flex-col items-center gap-6 w-full px-4 sm:px-0">
          <div className="w-full bg-background rounded-[32px] overflow-hidden shadow-2xl border-none">
            <div className="px-6 pt-8 pb-6">
              <DialogHeader className="mb-6 text-left">
                <DialogTitle className="text-2xl font-black tracking-tight flex items-center gap-2">
                  <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                    <Pencil size={18} />
                  </div>
                  이름 수정하기
                </DialogTitle>
                <DialogDescription className="text-muted-foreground font-medium">
                  구독 카드에 표시될 이름을 변경합니다.
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="edit-name" className="text-xs font-black uppercase tracking-tight text-muted-foreground ml-1">서비스 이름</Label>
                  <div className="relative group">
                    <Input
                      id="edit-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="예: 넷플릭스 멤버십"
                      className="h-14 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border-2 border-transparent focus-visible:border-primary focus-visible:ring-0 px-5 font-bold text-lg transition-all"
                      autoFocus
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2 pt-2">
                  <Button type="submit" className="w-full h-14 rounded-2xl font-black text-lg shadow-lg shadow-primary/20">
                    수정 완료
                  </Button>
                  <Button type="button" variant="ghost" className="w-full h-10 rounded-xl font-bold text-stone-400" onClick={onClose}>
                    취소
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
