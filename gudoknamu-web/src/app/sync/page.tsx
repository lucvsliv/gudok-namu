"use client";

import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { MainHeader } from "@/components/main-header";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import {
  Plus,
  RefreshCw,
  Search,
  ListFilter,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Zap,
  CheckCircle2,
  Circle,
  Pencil,
  Calendar as CalendarIcon
} from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { Subscription } from "@/types";
import { SubscriptionCard } from "@/components/dashboard/subscription-card";
import { PaymentHistoryModal } from "@/components/payment-history-modal";
import { EditNameModal } from "@/components/edit-name-modal";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Tree } from "@phosphor-icons/react";
import { getApiHeaders } from "@/lib/utils";
import { toast } from "@/lib/toast";

type SyncStep = "LIST" | "UPLOAD_PROMPT" | "MANUAL_FORM" | "SCANNING" | "REVIEW" | "EDIT_FORM";

export default function SubscriptionManagementPage() {
  const router = useRouter();
  const [step, setStep] = useState<SyncStep>("LIST");
  const [selectedSub, setSelectedSub] = useState<{ id: number; name: string } | null>(null);
  const [editingSub, setEditingSub] = useState<Subscription | null>(null);
  const [editingNameSub, setEditingNameSub] = useState<{ id: string, name: string } | null>(null);
  const [sortBy, setSortBy] = useState<"amount" | "date">("date");
  const [isProcessing, setIsProcessing] = useState(false);
  const [detectedSubs, setDetectedSubs] = useState<any[]>([]);
  const [startDate, setStartDate] = useState<Date>(new Date());
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [confirmModalMode, setConfirmModalMode] = useState<"EDIT" | "DELETE" | "CANCEL" | "REACTIVATE" | null>(null);
  const [editForm, setEditForm] = useState({
    name: "",
    category: "",
    currency: "KRW",
    amount: 0,
    billingCycle: "MONTHLY"
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: subscriptions, isLoading, refetch } = useQuery<Subscription[]>({
    queryKey: ["subscriptions"],
    queryFn: async () => {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/subscriptions`, {
        headers: getApiHeaders()
      });
      return response.data;
    },
  });

  const sortedSubscriptions = [...(subscriptions || [])].sort((a, b) => {
    if (sortBy === "amount") {
      return b.amount - a.amount;
    } else {
      const dayA = a.nextBillingDate ? parseInt(a.nextBillingDate.split("-")[2]) : 99;
      const dayB = b.nextBillingDate ? parseInt(b.nextBillingDate.split("-")[2]) : 99;
      return dayA - dayB;
    }
  });

  const isEditUnchanged = editingSub ? (
    editForm.name === editingSub.serviceName &&
    editForm.category === editingSub.category &&
    editForm.currency === (editingSub.currency || "KRW") &&
    Number(editForm.amount) === Number(editingSub.amount) &&
    editForm.billingCycle === (editingSub.billingCycle || "MONTHLY") &&
    (startDate ? format(startDate, 'yyyy-MM-dd') : '') === editingSub.nextBillingDate
  ) : true;

  const handleStartScan = () => {
    setStep("UPLOAD_PROMPT");
  };

  const handleTriggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setStep("SCANNING");
    setIsProcessing(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await axios.post("http://localhost:8000/analyze-screenshot", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      const newResults = response.data.subscriptions.map((sub: any, idx: number) => ({
        ...sub,
        id: `detected-${Date.now()}-${idx}`,
        billing_date: sub.billing_date || 1,
        selected: false
      }));

      setDetectedSubs(prev => [...prev, ...newResults]);
      setStep("REVIEW");
    } catch (error) {
      console.error("Failed to analyze screenshot:", error);
      alert("이미지 분석에 실패했습니다. 다시 시도해 주세요.");
      setStep("LIST");
    } finally {
      setIsProcessing(false);
      // Reset input
      e.target.value = "";
    }
  };

  const handleToggleSelect = (id: string) => {
    setDetectedSubs(prev => prev.map(sub =>
      sub.id === id ? { ...sub, selected: !sub.selected } : sub
    ));
  };

  const handleUpdateName = (id: string, newName: string) => {
    setDetectedSubs(prev => prev.map(sub =>
      sub.id === id ? { ...sub, name: newName } : sub
    ));
  };

  const handleBulkAdd = async () => {
    requestNotificationPermission();
    const selectedSubs = detectedSubs.filter(s => s.selected);
    if (selectedSubs.length === 0) return;

    setIsProcessing(true);
    try {
      const requests = selectedSubs.map(sub => {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(sub.billing_date || 1).padStart(2, '0');

        return {
          serviceName: sub.name,
          category: sub.category,
          amount: sub.amount,
          currency: "KRW",
          billingCycle: "MONTHLY",
          startDate: `${year}-${month}-${day}`
        };
      });

      await axios.post(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/subscriptions/bulk`, requests, {
        headers: getApiHeaders()
      });

      await refetch();
      setStep("LIST");
      toast.success("구독 추가 완료", { description: `${requests.length}개의 구독이 성공적으로 추가되었습니다.` });
    } catch (error) {
      console.error("Failed to add subscriptions:", error);
      toast.error("구독 추가에 실패했습니다.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleManualSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsProcessing(true);
    const formData = new FormData(e.currentTarget);

    try {
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/subscriptions`, {
        serviceName: formData.get("name") as string,
        category: formData.get("category") as string,
        amount: parseInt(formData.get("amount") as string),
        currency: (formData.get("currency") as string) || "KRW",
        billingCycle: formData.get("billingCycle") as string,
        startDate: formData.get("startDate") as string,
      }, {
        headers: getApiHeaders()
      });
      await refetch();
      setStep("LIST");
      toast.success("구독 추가 완료", { description: "새로운 구독 정보가 추가되었습니다." });
    } catch (error) {
      console.error("Failed to add subscription:", error);
      toast.error("구독 추가에 실패했습니다.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex flex-col min-h-full">
      <MainHeader
        showLogo={false}
        title="구독 관리"
        icon={<Tree size={24} weight="regular" className="text-primary" />}
      />

      <main className="flex-1 px-6 pt-6">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/*"
          className="hidden"
        />

        <AnimatePresence mode="wait">
          {step === "LIST" && (
            <motion.div
              key="list"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              {/* 요약 섹션 */}
              <div className="space-y-1">
                <h2 className="text-2xl font-black tracking-tight text-zinc-900 dark:text-zinc-100 leading-tight">
                  현재 <span className="text-primary/80">{subscriptions?.length || 0}</span>개 서비스를<br />구독 중이에요
                </h2>
              </div>

              {/* 상단 제안 액션 (2분할) */}
              <div className="grid grid-cols-2 gap-3">
                {/* 1. AI 분석 제안 카드 */}
                <button
                  onClick={handleStartScan}
                  className="bg-primary border-none rounded-[24px] px-4 py-4 flex items-center justify-between group shadow-none active:scale-[0.98] transition-all text-left w-full relative overflow-hidden"
                >
                  <div className="absolute -right-2 top-1/2 -translate-y-1/2 opacity-10 pointer-events-none">
                    <Zap className="h-20 w-20 text-white fill-white" />
                  </div>
                  <div className="relative z-10 min-w-0 pr-2">
                    <p className="text-[12px] font-black text-white/60 uppercase tracking-tight mb-2">AI 이미지 분석</p>
                    <p className="text-[17px] font-black text-white tracking-tight leading-tight break-keep">이미지 업로드</p>
                  </div>
                  <ArrowRight className="h-5 w-5 text-white/80 relative z-10 shrink-0" strokeWidth={2.5} />
                </button>

                {/* 2. 직접 입력 제안 카드 */}
                <button
                  onClick={() => setStep("MANUAL_FORM")}
                  className="bg-primary/10 dark:bg-primary/20 border-none rounded-[24px] px-4 py-4 flex items-center justify-between group shadow-none active:scale-[0.98] transition-all text-left w-full relative overflow-hidden"
                >
                  <div className="absolute -right-2 top-1/2 -translate-y-1/2 opacity-10 pointer-events-none">
                    <Pencil className="h-20 w-20 text-primary" />
                  </div>
                  <div className="relative z-10 min-w-0 pr-2">
                    <p className="text-[12px] font-black text-primary/60 uppercase tracking-tight mb-2">직접 추가</p>
                    <p className="text-[17px] font-black text-primary tracking-tight leading-tight break-keep">직접 입력</p>
                  </div>
                  <ArrowRight className="h-5 w-5 text-primary/80 relative z-10 shrink-0" strokeWidth={2.5} />
                </button>
              </div>

              {/* 목록 섹션 */}
              <section className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-zinc-400 uppercase tracking-tight">구독 목록</h3>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" className="rounded-full h-8 w-8 text-zinc-400">
                      <Search className="h-4 w-4" />
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="rounded-full h-8 w-8 text-zinc-400">
                          <ListFilter className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-48 rounded-2xl p-2">
                        <DropdownMenuLabel className="text-xs font-bold text-zinc-400 px-2 py-1.5 uppercase tracking-tight">정렬 기준</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => setSortBy("date")} className="rounded-xl font-bold">결제일 순</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setSortBy("amount")} className="rounded-xl font-bold">금액 높은 순</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>

                <div className="space-y-3">
                  {isLoading ? (
                    Array(3).fill(0).map((_, i) => (
                      <div key={i} className="h-20 rounded-[32px] bg-zinc-50 dark:bg-zinc-800 animate-pulse" />
                    ))
                  ) : sortedSubscriptions.length > 0 ? (
                    sortedSubscriptions.map((sub, idx) => (
                      <motion.div
                        key={sub.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                      >
                        <SubscriptionCard
                          subscription={sub}
                          index={idx}
                          onClick={() => {
                            setEditingSub(sub);
                            if (sub.nextBillingDate) {
                              setStartDate(new Date(sub.nextBillingDate));
                            } else {
                              setStartDate(new Date());
                            }
                            setEditForm({
                              name: sub.serviceName,
                              category: sub.category,
                              currency: sub.currency || "KRW",
                              amount: sub.amount,
                              billingCycle: sub.billingCycle || "MONTHLY"
                            });
                            setStep("EDIT_FORM");
                          }}
                        />
                      </motion.div>
                    ))
                  ) : (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      onClick={() => setStep("MANUAL_FORM")}
                      className="group cursor-pointer"
                    >
                      <div className="h-20 rounded-[32px] border-2 border-dashed border-zinc-300 dark:border-zinc-800 flex items-center justify-center gap-3 transition-all hover:bg-zinc-50/50 dark:hover:bg-zinc-900/50 hover:border-primary/50 group-active:scale-[0.98]">
                        <div className="h-10 w-10 rounded-2xl bg-zinc-50 dark:bg-zinc-800 flex items-center justify-center text-zinc-300 dark:text-zinc-600 group-hover:text-primary group-hover:bg-primary/5 transition-colors">
                          <Plus className="h-5 w-5" strokeWidth={3} />
                        </div>
                        <span className="font-black text-zinc-400 dark:text-zinc-500 group-hover:text-primary transition-colors">
                          구독을 추가해보세요
                        </span>
                      </div>
                    </motion.div>
                  )}
                </div>
              </section>
            </motion.div>
          )}

          {step === "UPLOAD_PROMPT" && (
            <motion.div
              key="upload_prompt"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="fixed inset-0 z-[60] bg-white dark:bg-zinc-800 flex flex-col overflow-y-auto"
            >
              <div className="flex-1 px-6 pt-6 pb-32 max-w-md mx-auto w-full flex flex-col space-y-6">
                <div className="flex items-center gap-2 pb-2">
                  <button type="button" onClick={() => setStep("LIST")} className="p-2 -ml-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
                    <ArrowLeft className="h-6 w-6 text-zinc-600 dark:text-zinc-400" />
                  </button>
                </div>
                <div className="space-y-1">
                  <h2 className="text-2xl font-black tracking-tight text-zinc-900 dark:text-zinc-100 leading-tight">
                    거래내역 이미지를<br />업로드 하세요
                  </h2>
                  <p className="text-sm text-zinc-400 font-medium pt-2 leading-relaxed break-keep">
                    은행 앱이나 카드사 앱의 결제 내역 화면을 캡처해서 올려주시면, 자동으로 구독 정보를 분석해 드립니다.
                  </p>
                </div>
              </div>

              <div className="fixed bottom-0 left-0 right-0 p-5 bg-white/80 dark:bg-zinc-800/80 backdrop-blur-xl pb-safe z-50 max-w-md mx-auto">
                <Button
                  className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-black text-lg shadow-none active:scale-[0.98] transition-all"
                  onClick={handleTriggerFileInput}
                >
                  이미지 업로드 하기
                </Button>
              </div>
            </motion.div>
          )}

          {step === "MANUAL_FORM" && (
            <motion.form
              key="manual_form"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              onSubmit={handleManualSubmit}
              className="fixed inset-0 z-[60] bg-white dark:bg-zinc-800 flex flex-col overflow-y-auto"
            >
              <div className="flex-1 px-6 pt-6 pb-32 max-w-md mx-auto w-full flex flex-col space-y-6">
                <div className="flex items-center gap-2 pb-2">
                  <button type="button" onClick={() => setStep("LIST")} className="p-2 -ml-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
                    <ArrowLeft className="h-6 w-6 text-zinc-600 dark:text-zinc-400" />
                  </button>
                </div>
                <div className="space-y-1">
                  <h2 className="text-2xl font-black tracking-tight text-zinc-900 dark:text-zinc-100 leading-tight">
                    구독 정보를<br />직접 추가하세요
                  </h2>
                </div>

                <div className="space-y-5 pt-2">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-sm font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">서비스 이름</Label>
                    <Input
                      id="name"
                      name="name"
                      placeholder="예: 넷플릭스, 유튜브"
                      className="w-full h-14 bg-zinc-50 dark:bg-zinc-800 border-none rounded-2xl px-4 font-bold outline-none focus:border-primary transition-colors shadow-none"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="category" className="text-sm font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">카테고리</Label>
                      <Select name="category" defaultValue="Entertainment">
                        <SelectTrigger id="category" className="w-full h-14 bg-zinc-50 dark:bg-zinc-800 border-none rounded-2xl px-4 font-bold outline-none focus:border-primary transition-colors shadow-none">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="rounded-[28px] border-none shadow-2xl bg-white/95 dark:bg-zinc-800/95 backdrop-blur-xl p-2 z-[100]">
                          <SelectItem value="Entertainment" className="rounded-2xl font-bold text-[15px] py-3 px-4 focus:bg-zinc-100 dark:focus:bg-zinc-800 cursor-pointer transition-colors">엔터테인먼트</SelectItem>
                          <SelectItem value="Shopping" className="rounded-2xl font-bold text-[15px] py-3 px-4 focus:bg-zinc-100 dark:focus:bg-zinc-800 cursor-pointer transition-colors">쇼핑/생활</SelectItem>
                          <SelectItem value="Utilities" className="rounded-2xl font-bold text-[15px] py-3 px-4 focus:bg-zinc-100 dark:focus:bg-zinc-800 cursor-pointer transition-colors">생활/편의</SelectItem>
                          <SelectItem value="Food" className="rounded-2xl font-bold text-[15px] py-3 px-4 focus:bg-zinc-100 dark:focus:bg-zinc-800 cursor-pointer transition-colors">식품/배달</SelectItem>
                          <SelectItem value="Music" className="rounded-2xl font-bold text-[15px] py-3 px-4 focus:bg-zinc-100 dark:focus:bg-zinc-800 cursor-pointer transition-colors">음악/스트리밍</SelectItem>
                          <SelectItem value="Education" className="rounded-2xl font-bold text-[15px] py-3 px-4 focus:bg-zinc-100 dark:focus:bg-zinc-800 cursor-pointer transition-colors">교육/학습</SelectItem>
                          <SelectItem value="Other" className="rounded-2xl font-bold text-[15px] py-3 px-4 focus:bg-zinc-100 dark:focus:bg-zinc-800 cursor-pointer transition-colors">기타</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="amount" className="text-sm font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">결제 금액 (원)</Label>
                      <input type="hidden" name="currency" value="KRW" />
                      <Input
                        id="amount"
                        name="amount"
                        type="number"
                        placeholder="예: 14900"
                        step="any"
                        className="w-full h-14 bg-zinc-50 dark:bg-zinc-800 border-none rounded-2xl px-4 font-bold outline-none focus:border-primary transition-colors shadow-none"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="billingCycle" className="text-sm font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">결제 주기</Label>
                      <Select name="billingCycle" defaultValue="MONTHLY">
                        <SelectTrigger id="billingCycle" className="w-full h-14 bg-zinc-50 dark:bg-zinc-800 border-none rounded-2xl px-4 font-bold outline-none focus:border-primary transition-colors shadow-none">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="rounded-[28px] border-none shadow-2xl bg-white/95 dark:bg-zinc-800/95 backdrop-blur-xl p-2 z-[100]">
                          <SelectItem value="MONTHLY" className="rounded-2xl font-bold text-[15px] py-3 px-4 focus:bg-zinc-100 dark:focus:bg-zinc-800 cursor-pointer transition-colors">매월</SelectItem>
                          <SelectItem value="YEARLY" className="rounded-2xl font-bold text-[15px] py-3 px-4 focus:bg-zinc-100 dark:focus:bg-zinc-800 cursor-pointer transition-colors">매년</SelectItem>
                          <SelectItem value="WEEKLY" className="rounded-2xl font-bold text-[15px] py-3 px-4 focus:bg-zinc-100 dark:focus:bg-zinc-800 cursor-pointer transition-colors">매주</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="startDate" className="text-sm font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">시작일</Label>
                      <input type="hidden" name="startDate" value={startDate ? format(startDate, 'yyyy-MM-dd') : ''} />
                      <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                        <PopoverTrigger asChild>
                          <Button
                            type="button"
                            variant="outline"
                            className={cn(
                              "w-full h-14 bg-zinc-50 dark:bg-zinc-800 border-none rounded-2xl px-4 font-bold outline-none focus:border-primary transition-colors shadow-none justify-start text-left overflow-hidden",
                              !startDate && "text-muted-foreground"
                            )}
                          >
                            <CalendarIcon className="mr-2 h-5 w-5 opacity-50 shrink-0" />
                            <span className="truncate">{startDate ? format(startDate, "yyyy. MM. dd.") : "날짜 선택"}</span>
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0 rounded-2xl border-none shadow-2xl z-[100] bg-white/95 dark:bg-zinc-800/95 backdrop-blur-xl" align="start">
                          <CalendarComponent
                            mode="single"
                            selected={startDate}
                            onSelect={(date) => {
                              if (date) {
                                setStartDate(date);
                                setIsCalendarOpen(false);
                              }
                            }}
                            className="p-4"
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>
                </div>
              </div>


              <div className="fixed bottom-0 left-0 right-0 p-5 bg-white/80 dark:bg-zinc-800/80 backdrop-blur-xl pb-safe z-50 max-w-md mx-auto">
                <Button
                  type="submit"
                  className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-black text-lg disabled:opacity-50 disabled:bg-zinc-200 dark:disabled:bg-zinc-800 transition-all active:scale-[0.98]"
                  disabled={isProcessing}
                >
                  {isProcessing ? <Loader2 className="animate-spin h-5 w-5" /> : "구독 추가하기"}
                </Button>
              </div>
            </motion.form>
          )}

          {step === "EDIT_FORM" && editingSub && (
            <motion.form
              key="edit_form"
              id="edit-subscription-form"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              onSubmit={(e) => {
                e.preventDefault();
                setConfirmModalMode("EDIT");
              }}
              className="fixed inset-0 z-[60] bg-white dark:bg-zinc-800 flex flex-col overflow-y-auto"
            >
              <div className="flex-1 px-6 pt-6 pb-32 max-w-md mx-auto w-full flex flex-col space-y-6">
                <div className="flex items-center gap-2 pb-2">
                  <button type="button" onClick={() => setStep("LIST")} className="p-2 -ml-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
                    <ArrowLeft className="h-6 w-6 text-zinc-600 dark:text-zinc-400" />
                  </button>
                </div>
                <div className="space-y-1">
                  <h2 className="text-2xl font-black tracking-tight text-zinc-900 dark:text-zinc-100 leading-tight">
                    구독 정보를 <span className="text-primary/80">수정</span>하거나<br /><span className="text-primary/80">삭제</span>할 수 있어요
                  </h2>
                </div>

                <div className="space-y-5 pt-2">
                  <div className="space-y-2">
                    <Label htmlFor="edit-name" className="text-sm font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">서비스 이름</Label>
                    <Input
                      id="edit-name"
                      name="name"
                      value={editForm.name}
                      onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="예: 넷플릭스, 유튜브"
                      className="w-full h-14 bg-zinc-50 dark:bg-zinc-800 border-none rounded-2xl px-4 font-bold outline-none focus:border-primary transition-colors shadow-none"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="edit-category" className="text-sm font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">카테고리</Label>
                      <Select name="category" value={editForm.category} onValueChange={(val) => setEditForm(prev => ({ ...prev, category: val }))}>
                        <SelectTrigger id="edit-category" className="w-full h-14 bg-zinc-50 dark:bg-zinc-800 border-none rounded-2xl px-4 font-bold outline-none focus:border-primary transition-colors shadow-none">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="rounded-[28px] border-none shadow-2xl bg-white/95 dark:bg-zinc-800/95 backdrop-blur-xl p-2 z-[100]">
                          <SelectItem value="Entertainment" className="rounded-2xl font-bold text-[15px] py-3 px-4 focus:bg-zinc-100 dark:focus:bg-zinc-800 cursor-pointer transition-colors">엔터테인먼트</SelectItem>
                          <SelectItem value="Shopping" className="rounded-2xl font-bold text-[15px] py-3 px-4 focus:bg-zinc-100 dark:focus:bg-zinc-800 cursor-pointer transition-colors">쇼핑/생활</SelectItem>
                          <SelectItem value="Utilities" className="rounded-2xl font-bold text-[15px] py-3 px-4 focus:bg-zinc-100 dark:focus:bg-zinc-800 cursor-pointer transition-colors">생활/편의</SelectItem>
                          <SelectItem value="Food" className="rounded-2xl font-bold text-[15px] py-3 px-4 focus:bg-zinc-100 dark:focus:bg-zinc-800 cursor-pointer transition-colors">식품/배달</SelectItem>
                          <SelectItem value="Music" className="rounded-2xl font-bold text-[15px] py-3 px-4 focus:bg-zinc-100 dark:focus:bg-zinc-800 cursor-pointer transition-colors">음악/스트리밍</SelectItem>
                          <SelectItem value="Education" className="rounded-2xl font-bold text-[15px] py-3 px-4 focus:bg-zinc-100 dark:focus:bg-zinc-800 cursor-pointer transition-colors">교육/학습</SelectItem>
                          <SelectItem value="Other" className="rounded-2xl font-bold text-[15px] py-3 px-4 focus:bg-zinc-100 dark:focus:bg-zinc-800 cursor-pointer transition-colors">기타</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="edit-amount" className="text-xs font-black uppercase tracking-tight text-muted-foreground ml-1">결제 금액 (원)</Label>
                      <input type="hidden" name="currency" value="KRW" />
                      <Input
                        id="edit-amount"
                        name="amount"
                        type="number"
                        step="any"
                        value={editForm.amount || ""}
                        onChange={(e) => setEditForm(prev => ({ ...prev, amount: Number(e.target.value) }))}
                        className="h-14 rounded-2xl bg-stone-50 dark:bg-zinc-800/80 border-none px-5 font-bold text-base shadow-none transition-all focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:bg-white"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="edit-billingCycle" className="text-sm font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">결제 주기</Label>
                      <Select name="billingCycle" value={editForm.billingCycle} onValueChange={(val) => setEditForm(prev => ({ ...prev, billingCycle: val }))}>
                        <SelectTrigger id="edit-billingCycle" className="w-full h-14 bg-zinc-50 dark:bg-zinc-800 border-none rounded-2xl px-4 font-bold outline-none focus:border-primary transition-colors shadow-none">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="rounded-[28px] border-none shadow-2xl bg-white/95 dark:bg-zinc-800/95 backdrop-blur-xl p-2 z-[100]">
                          <SelectItem value="MONTHLY" className="rounded-2xl font-bold text-[15px] py-3 px-4 focus:bg-zinc-100 dark:focus:bg-zinc-800 cursor-pointer transition-colors">매월</SelectItem>
                          <SelectItem value="YEARLY" className="rounded-2xl font-bold text-[15px] py-3 px-4 focus:bg-zinc-100 dark:focus:bg-zinc-800 cursor-pointer transition-colors">매년</SelectItem>
                          <SelectItem value="WEEKLY" className="rounded-2xl font-bold text-[15px] py-3 px-4 focus:bg-zinc-100 dark:focus:bg-zinc-800 cursor-pointer transition-colors">매주</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="edit-startDate" className="text-sm font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">시작일</Label>
                      <input type="hidden" name="startDate" value={startDate ? format(startDate, 'yyyy-MM-dd') : ''} />
                      <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                        <PopoverTrigger asChild>
                          <Button
                            type="button"
                            variant="outline"
                            className={cn(
                              "w-full h-14 bg-zinc-50 dark:bg-zinc-800 border-none rounded-2xl px-4 font-bold outline-none focus:border-primary transition-colors shadow-none justify-start text-left overflow-hidden",
                              !startDate && "text-muted-foreground"
                            )}
                          >
                            <CalendarIcon className="mr-2 h-5 w-5 opacity-50 shrink-0" />
                            <span className="truncate">{startDate ? format(startDate, "yyyy. MM. dd.") : "날짜 선택"}</span>
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0 rounded-2xl border-none shadow-2xl z-[100] bg-white/95 dark:bg-zinc-800/95 backdrop-blur-xl" align="start">
                          <CalendarComponent
                            mode="single"
                            selected={startDate}
                            onSelect={(date) => {
                              if (date) {
                                setStartDate(date);
                                setIsCalendarOpen(false);
                              }
                            }}
                            className="p-4"
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>
                </div>
              </div>


              <div className="fixed bottom-0 left-0 right-0 p-5 bg-white/80 dark:bg-zinc-800/80 backdrop-blur-xl pb-safe z-50 max-w-md mx-auto flex gap-2">
                <Button
                  type="button"
                  variant="destructive"
                  className="flex-1 h-14 rounded-2xl font-black text-lg shadow-none bg-red-50 text-red-500 hover:bg-red-100 hover:text-red-600 dark:bg-red-950/30 dark:text-red-400 dark:hover:bg-red-900/50"
                  onClick={() => setConfirmModalMode("DELETE")}
                  disabled={isProcessing}
                >
                  삭제
                </Button>
                {editingSub?.status === "CANCELLED" ? (
                  <Button
                    type="button"
                    className="flex-1 h-14 rounded-2xl font-black text-lg shadow-none bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                    onClick={() => setConfirmModalMode("REACTIVATE")}
                    disabled={isProcessing}
                  >
                    재활성화
                  </Button>
                ) : (
                  <Button
                    type="button"
                    className="flex-1 h-14 rounded-2xl font-black text-lg shadow-none bg-orange-50 text-orange-500 hover:bg-orange-100 hover:text-orange-600 dark:bg-orange-950/30 dark:text-orange-400 dark:hover:bg-orange-900/50"
                    onClick={() => setConfirmModalMode("CANCEL")}
                    disabled={isProcessing}
                  >
                    해지
                  </Button>
                )}
                <Button
                  type="submit"
                  className={cn(
                    "flex-[1.5] h-14 rounded-2xl text-lg font-black shadow-none transition-all active:scale-[0.98]",
                    isEditUnchanged
                      ? "bg-zinc-100 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-500 cursor-not-allowed opacity-80"
                      : "bg-primary hover:bg-primary/90 text-primary-foreground"
                  )}
                  disabled={isProcessing || isEditUnchanged}
                >
                  {isProcessing ? <Loader2 className="animate-spin h-5 w-5" /> : "수정"}
                </Button>
              </div>
            </motion.form>
          )}

          {step === "SCANNING" && (
            <motion.div
              key="scanning"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[60] bg-white dark:bg-zinc-800 flex flex-col items-center justify-center space-y-10"
            >
              <div className="relative h-20 w-20">
                <div className="absolute inset-0 animate-ping rounded-full bg-primary/5"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Loader2 className="h-10 w-10 text-primary animate-spin" />
                </div>
              </div>
              <div className="text-center space-y-4">
                <h2 className="text-xl font-bold tracking-tight leading-tight">이미지에서 구독 내역을<br />찾고 있습니다</h2>
                <p className="text-sm text-zinc-400 font-medium italic animate-pulse">잠시만 기다려 주세요...</p>
              </div>
            </motion.div>
          )}

          {step === "REVIEW" && (
            <motion.div
              key="review"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="fixed inset-0 z-[60] bg-white dark:bg-zinc-800 flex flex-col overflow-y-auto"
            >
              <div className="flex-1 px-6 pt-6 pb-48 max-w-md mx-auto w-full flex flex-col space-y-8">
                <div className="space-y-1">
                  <h3 className="text-2xl font-black tracking-tight text-zinc-900 dark:text-zinc-100">
                    총 <span className="text-primary/80">{detectedSubs.length}</span>개의 구독을 찾았어요
                  </h3>
                </div>
                <div className="space-y-3">
                  {detectedSubs.map((sub, idx) => (
                    <div key={sub.id} className="relative group">
                      <SubscriptionCard
                        index={idx}
                        isReadOnly
                        subscription={{
                          id: idx,
                          serviceName: sub.name,
                          category: sub.category,
                          amount: sub.amount,
                          currency: "KRW",
                          billingCycle: "MONTHLY",
                          nextBillingDate: `2024-05-${String(sub.billing_date || 1).padStart(2, '0')}`,
                          status: "ACTIVE"
                        }}
                        onClick={() => handleToggleSelect(sub.id)}
                        onEditName={() => setEditingNameSub({ id: sub.id, name: sub.name })}
                        isSelected={sub.selected}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="fixed bottom-0 left-0 right-0 p-5 bg-white/80 dark:bg-zinc-800/80 backdrop-blur-xl pb-safe z-50 max-w-md mx-auto space-y-3">
                <Button
                  className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-black text-lg shadow-none active:scale-[0.98] transition-all"
                  onClick={handleBulkAdd}
                  disabled={isProcessing || detectedSubs.filter(s => s.selected).length === 0}
                >
                  {isProcessing ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    `선택된 ${detectedSubs.filter(s => s.selected).length}개 추가하기`
                  )}
                </Button>
                <Button
                  variant="ghost"
                  className="w-full h-14 rounded-2xl text-sm font-bold text-zinc-400 hover:text-zinc-600 hover:bg-zinc-50"
                  onClick={handleStartScan}
                  disabled={isProcessing}
                >
                  다른 내역 추가하기
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <PaymentHistoryModal
        subscriptionId={selectedSub?.id || null}
        serviceName={selectedSub?.name || null}
        isOpen={!!selectedSub}
        onClose={() => setSelectedSub(null)}
      />



      <Dialog open={confirmModalMode !== null} onOpenChange={(open) => !open && setConfirmModalMode(null)}>
        <DialogContent className="rounded-3xl border-none shadow-2xl p-6 max-w-sm mx-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-black">
              {confirmModalMode === "EDIT" ? "구독 정보 수정" :
                confirmModalMode === "DELETE" ? "구독 정보 삭제" :
                  confirmModalMode === "CANCEL" ? "구독 해지" : "구독 재활성화"}
            </DialogTitle>
            <DialogDescription className="text-zinc-500 font-medium">
              {confirmModalMode === "EDIT"
                ? "정말 구독 정보를 수정하시겠습니까?"
                : confirmModalMode === "DELETE"
                  ? "정말 이 구독 정보를 삭제하시겠습니까? 삭제 후에는 복구할 수 없습니다."
                  : confirmModalMode === "CANCEL"
                    ? "정말 이 구독을 해지하시겠습니까? 이번 달까지만 이용하고 다음 달부터 결제되지 않습니다."
                    : "취소했던 이 구독을 다시 활성화하시겠습니까?"}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 flex flex-row gap-3 space-x-0">
            <Button
              type="button"
              variant="ghost"
              className="flex-1 rounded-2xl h-12 font-bold bg-zinc-100 hover:bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
              onClick={() => setConfirmModalMode(null)}
            >
              아니오
            </Button>
            <Button
              type="button"
              className={cn(
                "flex-1 rounded-2xl h-12 font-bold text-white shadow-none",
                confirmModalMode === "EDIT" || confirmModalMode === "REACTIVATE"
                  ? "bg-primary hover:bg-primary/90"
                  : confirmModalMode === "CANCEL"
                    ? "bg-orange-500 hover:bg-orange-600"
                    : "bg-red-500 hover:bg-red-600"
              )}
              onClick={async () => {
                if (!editingSub) return;
                setIsProcessing(true);
                try {
                  if (confirmModalMode === "EDIT") {
                    const form = document.getElementById('edit-subscription-form') as HTMLFormElement;
                    if (form) {
                      const formData = new FormData(form);
                      const data = {
                        serviceName: formData.get("name"),
                        category: formData.get("category"),
                        amount: Number(formData.get("amount")),
                        currency: formData.get("currency") || "KRW",
                        billingCycle: formData.get("billingCycle"),
                        nextBillingDate: formData.get("startDate")
                      };
                      await axios.put(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/subscriptions/${editingSub.id}`, data, { headers: getApiHeaders() });
                    }
                  } else if (confirmModalMode === "DELETE") {
                    await axios.delete(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/subscriptions/${editingSub.id}`, { headers: getApiHeaders() });
                  } else if (confirmModalMode === "CANCEL") {
                    await axios.patch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/subscriptions/${editingSub.id}/status?status=CANCELLED`, null, { headers: getApiHeaders() });
                  } else if (confirmModalMode === "REACTIVATE") {
                    await axios.patch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/subscriptions/${editingSub.id}/status?status=ACTIVE`, null, { headers: getApiHeaders() });
                  }

                  await refetch();
                  setConfirmModalMode(null);
                  setStep("LIST");

                  if (confirmModalMode === "EDIT") {
                    toast.success("구독 수정 완료", { description: "구독 정보가 성공적으로 업데이트되었습니다." });
                  } else if (confirmModalMode === "DELETE") {
                    toast.success("구독 삭제 완료", { description: "구독 내역이 완전히 삭제되었습니다." });
                  } else if (confirmModalMode === "CANCEL") {
                    toast.success("구독 해지 완료", { description: "이번 달까지만 결제되며, 다음 달부터는 해지됩니다." });
                  } else if (confirmModalMode === "REACTIVATE") {
                    toast.success("구독 재활성화 완료", { description: "구독이 다시 정상 상태로 활성화되었습니다." });
                  }
                } catch (error) {
                  console.error(error);
                  toast.error("작업에 실패했습니다. 다시 시도해주세요.");
                } finally {
                  setIsProcessing(false);
                }
              }}
              disabled={isProcessing}
            >
              {isProcessing ? <Loader2 className="animate-spin h-5 w-5" /> : "예"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <EditNameModal
        isOpen={!!editingNameSub}
        onClose={() => setEditingNameSub(null)}
        currentName={editingNameSub?.name || ""}
        onSave={(newName) => {
          if (editingNameSub) handleUpdateName(editingNameSub.id, newName);
        }}
      />
    </div>
  );
}
