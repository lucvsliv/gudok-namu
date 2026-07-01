"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { MainHeader } from "@/components/main-header";
import { Button } from "@/components/ui/button";
import { Wallet, Coins } from "@phosphor-icons/react";
import axios from "axios";
import { getApiHeaders } from "@/lib/utils";
import { loadTossPayments } from "@tosspayments/payment-sdk";
import { toast } from "@/lib/toast";

const clientKey = "test_ck_6BYq7GWPVvn1qjX6GN04VNE5vbo1";

export default function WalletPage() {
  const router = useRouter();
  const [balance, setBalance] = useState(0);
  const [chargeAmount, setChargeAmount] = useState<number | null>(null);

  useEffect(() => {
    fetchBalance();
  }, []);

  const fetchBalance = async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
      const res = await axios.get(`${apiUrl}/api/wallet/balance`, { headers: getApiHeaders() });
      setBalance(res.data.balance);
    } catch (e) {
      console.error(e);
    }
  };

  const handleChargeSelect = (amount: number) => {
    setChargeAmount(amount);
  };

  const requestPayment = async () => {
    if (!chargeAmount) return;

    const orderId = `ORDER_${new Date().getTime()}`;
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

    try {
      // Create pending payment in backend
      await axios.post(`${apiUrl}/api/wallet/charge/init`, { orderId, amount: chargeAmount }, { headers: getApiHeaders() });

      // Load Classic SDK
      const tossPayments = await loadTossPayments(clientKey);

      // Open payment popup
      await tossPayments.requestPayment("카드", {
        amount: chargeAmount,
        orderId,
        orderName: `나무머니 ${chargeAmount}원 충전`,
        successUrl: `${window.location.origin}/wallet/success`,
        failUrl: `${window.location.origin}/wallet/fail`,
      });
    } catch (e: any) {
      console.error(e);
      toast.error("결제 요청 중 오류가 발생했습니다.");
    }
  };

  return (
    <div className="flex flex-col min-h-full">
      <MainHeader
        title="나무 지갑"
        showBackButton
        showLogo={false}
        icon={<Wallet size={24} weight="regular" className="text-primary" />}
        onBack={() => router.push("/")}
      />

      <div className="flex-1 p-5 space-y-6">
        <div className="bg-primary text-white rounded-3xl p-6 relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-primary-foreground/80 font-bold mb-2 flex items-center gap-2">
              <Wallet weight="fill" /> 나의 나무머니
            </h2>
            <div className="text-4xl font-black">{balance.toLocaleString()}원</div>
          </div>
          <div className="absolute -right-4 -bottom-4 opacity-10">
            <Coins size={120} weight="fill" />
          </div>
        </div>

        {!chargeAmount ? (
          <div className="space-y-4">
            <h3 className="font-bold text-lg px-1">나무머니 충전하기</h3>
            <div className="grid grid-cols-2 gap-3">
              {[5000, 10000, 30000, 50000].map(amt => (
                <button
                  key={amt}
                  onClick={() => handleChargeSelect(amt)}
                  className="bg-white dark:bg-zinc-800 border-none rounded-2xl p-4 font-bold hover:border-primary hover:text-primary transition-colors active:scale-95"
                >
                  +{amt.toLocaleString()}원
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-white dark:bg-zinc-800 rounded-2xl p-4">
              <div className="flex justify-between items-center font-bold">
                <span className="text-zinc-500">결제 금액</span>
                <span className="text-xl text-primary">{chargeAmount.toLocaleString()}원</span>
              </div>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 h-14 rounded-2xl" onClick={() => setChargeAmount(null)}>취소</Button>
              <Button
                className="flex-1 h-14 rounded-2xl font-black text-lg bg-blue-600 hover:bg-blue-700 text-white"
                onClick={requestPayment}
              >
                토스결제 진행하기
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
