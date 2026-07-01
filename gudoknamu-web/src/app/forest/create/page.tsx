"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MainHeader } from "@/components/main-header";
import { Button } from "@/components/ui/button";
import { TreeEvergreen, CurrencyKrw, Users, Info } from "@phosphor-icons/react";
import axios from "axios";
import { getApiHeaders } from "@/lib/utils";
import { toast } from "@/lib/toast";

export default function CreateForestPage() {
  const router = useRouter();
  const [serviceName, setServiceName] = useState("");
  const [totalPrice, setTotalPrice] = useState("");
  const [maxMembers, setMaxMembers] = useState("4");
  const [loading, setLoading] = useState(false);

  const costPerMember = totalPrice && maxMembers ? Math.round(Number(totalPrice) / Number(maxMembers)) : 0;
  const isFormValid = serviceName.trim().length > 0 && Number(totalPrice) > 0 && Number(maxMembers) >= 2;

  const handleCreate = async () => {
    if (!isFormValid) return;
    setLoading(true);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
      await axios.post(
        `${apiUrl}/api/groups`,
        {
          serviceName,
          totalPrice: Number(totalPrice),
          maxMembers: Number(maxMembers)
        },
        { headers: getApiHeaders() }
      );
      toast.success("나무가 성공적으로 심어졌어요!");
      window.location.href = "/forest";
    } catch (e) {
      console.error(e);
      toast.error("나무 심기에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[100dvh] overflow-hidden bg-white dark:bg-zinc-900">
      <MainHeader 
        title="나무 심기" 
        showBackButton 
        showLogo={false}
        icon={<TreeEvergreen size={24} weight="regular" className="text-primary" />}
        onBack={() => router.back()} 
      />

      <div className="px-6 pt-6 pb-24 space-y-8 flex-1 overflow-y-auto">
        <div>
          <h2 className="text-2xl font-black text-zinc-900 dark:text-white mb-2">
            어떤 구독 서비스를<br />공유할까요?
          </h2>
          <p className="text-zinc-500 font-medium text-sm">
            파티장을 맡아 구독 비용을 절약해보세요!
          </p>
        </div>

        <div className="space-y-6">
          <div className="space-y-3">
            <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
              <TreeEvergreen weight="bold" className="text-primary/70" />
              구독 서비스명
            </label>
            <input
              type="text"
              placeholder="예) 넷플릭스 프리미엄"
              value={serviceName}
              onChange={(e) => setServiceName(e.target.value)}
              className="w-full h-14 bg-zinc-50 dark:bg-zinc-800 border-none rounded-2xl px-4 font-bold outline-none focus:border-primary transition-colors"
            />
          </div>

          <div className="space-y-3">
            <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
              <CurrencyKrw weight="bold" className="text-primary/70" />
              전체 요금 (월)
            </label>
            <input
              type="number"
              placeholder="예) 17000"
              value={totalPrice}
              onChange={(e) => setTotalPrice(e.target.value)}
              className="w-full h-14 bg-zinc-50 dark:bg-zinc-800 border-none rounded-2xl px-4 font-bold outline-none focus:border-primary transition-colors"
            />
          </div>

          <div className="space-y-3">
            <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
              <Users weight="bold" className="text-primary/70" />
              총 파티 인원 (본인 포함)
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  onClick={() => setMaxMembers(num.toString())}
                  className={`h-12 rounded-xl font-bold transition-all ${maxMembers === num.toString()
                    ? "bg-primary text-primary-foreground"
                    : "bg-zinc-50 dark:bg-zinc-800 border-none text-zinc-600 dark:text-zinc-400"
                    }`}
                >
                  {num}명
                </button>
              ))}
            </div>
          </div>
        </div>

        {totalPrice && maxMembers && (
          <div className="bg-primary/5 dark:bg-primary/10 rounded-2xl p-5 border border-primary/10 dark:border-primary/20">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 text-primary">
                <Info weight="fill" size={20} />
              </div>
              <div>
                <p className="text-sm font-bold text-primary mb-1">
                  1인당 예상 결제 금액: {costPerMember.toLocaleString()}원
                </p>
                <p className="text-xs font-medium text-primary/70 leading-relaxed">
                  멤버들이 나뭇잎으로 참여할 때마다 이 금액이 방장님의 나무머니 지갑으로 정산됩니다.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-5 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl pb-safe z-50 max-w-md mx-auto">
        <Button
          onClick={handleCreate}
          disabled={!isFormValid || loading}
          className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-black text-lg disabled:opacity-50 disabled:bg-zinc-200 dark:disabled:bg-zinc-800 transition-all active:scale-[0.98]"
        >
          {loading ? "생성 중..." : "나무 심기 완료"}
        </Button>
      </div>
    </div>
  );
}
