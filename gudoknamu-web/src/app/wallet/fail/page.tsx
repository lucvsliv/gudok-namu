"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { XCircle } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";

export default function PaymentFailPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const message = searchParams.get("message") || "결제 중 오류가 발생했습니다.";

  return (
    <div className="flex flex-col min-h-full items-center justify-center p-8 bg-white dark:bg-zinc-900 text-center">
      <div className="space-y-6 w-full max-w-md">
        <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center text-red-500 mx-auto">
          <XCircle size={40} weight="fill" />
        </div>
        <h2 className="text-2xl font-black text-red-500">결제 실패</h2>
        <p className="text-zinc-500 font-medium">{message}</p>
        <Button className="w-full h-14 rounded-2xl font-black" onClick={() => router.push("/wallet")}>
          다시 시도하기
        </Button>
      </div>
    </div>
  );
}
