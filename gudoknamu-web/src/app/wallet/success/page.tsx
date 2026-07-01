"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle } from "@phosphor-icons/react";
import axios from "axios";
import { getApiHeaders } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export default function PaymentSuccessPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");

  useEffect(() => {
    const paymentKey = searchParams.get("paymentKey");
    const orderId = searchParams.get("orderId");
    const amount = searchParams.get("amount");

    if (paymentKey && orderId && amount) {
      confirmPayment(paymentKey, orderId, amount);
    } else {
      setStatus("error");
    }
  }, [searchParams]);

  const confirmPayment = async (paymentKey: string, orderId: string, amount: string) => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
      await axios.post(
        `${apiUrl}/api/wallet/charge/confirm`,
        { paymentKey, orderId, amount: Number(amount) },
        { headers: getApiHeaders() }
      );
      setStatus("success");
    } catch (e) {
      console.error(e);
      setStatus("error");
    }
  };

  return (
    <div className="flex flex-col min-h-full items-center justify-center p-8 bg-white dark:bg-zinc-900 text-center">
      {status === "loading" && <p className="font-bold">결제 승인 중입니다...</p>}
      {status === "success" && (
        <div className="space-y-6">
          <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-500 mx-auto">
            <CheckCircle size={40} weight="fill" />
          </div>
          <h2 className="text-2xl font-black">충전 완료!</h2>
          <p className="text-zinc-500 font-medium">나무머니가 성공적으로 충전되었습니다.</p>
          <Button className="w-full h-14 rounded-2xl font-black text-lg" onClick={() => router.push("/wallet")}>지갑으로 돌아가기</Button>
        </div>
      )}
      {status === "error" && (
        <div className="space-y-6">
          <h2 className="text-2xl font-black text-red-500">결제 실패</h2>
          <p className="text-zinc-500 font-medium">결제 승인 과정에서 오류가 발생했습니다.</p>
          <Button className="w-full h-14 rounded-2xl font-black" onClick={() => router.push("/wallet")}>돌아가기</Button>
        </div>
      )}
    </div>
  );
}
