"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { PaperPlaneTilt, ArrowLeft } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [birthYear, setBirthYear] = useState("");

  const isAllValid = name.length >= 2 && email.includes("@") && password.length >= 6 && birthYear.length === 4 && Number(birthYear) >= 1900 && Number(birthYear) <= new Date().getFullYear();

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isAllValid) {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
        const response = await fetch(`${apiUrl}/api/auth/signup`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password, birthYear: Number(birthYear) })
        });

        if (response.ok) {
          router.push("/login");
        } else {
          alert("회원가입에 실패했습니다. 이미 존재하는 이메일일 수 있습니다.");
        }
      } catch (error) {
        alert("네트워크 오류가 발생했습니다.");
      }
    }
  };

  return (
    <div className="absolute inset-0 z-50 flex flex-col px-8 pt-12 pb-10 bg-white overflow-y-auto">
      {/* 뒤로가기 버튼 */}
      <button 
        onClick={() => router.back()}
        className="h-10 w-10 flex items-center justify-start mb-8 active:scale-90 transition-all"
      >
        <ArrowLeft size={24} weight="bold" className="text-zinc-900" />
      </button>

      {/* 헤더 영역 */}
      <div className="mb-12">
        <div className="flex items-center gap-2 mb-2">
          <PaperPlaneTilt size={28} weight="fill" className="text-primary" />
          <h1 className="text-2xl font-black tracking-tighter text-zinc-900">회원가입</h1>
        </div>
        <p className="text-zinc-400 font-medium text-sm">정보를 입력하여 시작하세요</p>
      </div>

      {/* 통합 입력 박스 */}
      <div className="mb-10 overflow-hidden rounded-2xl border border-zinc-100 bg-zinc-50/30">
        <div className="flex flex-col">
          {/* 이름 */}
          <div className="px-5 py-4">
            <input 
              type="text" 
              placeholder="이름"
              className="w-full bg-transparent outline-none text-[15px] font-bold text-zinc-900 placeholder:text-zinc-300"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="h-[1px] bg-zinc-100 mx-5" />
          
          {/* 비밀번호 */}
          <div className="px-5 py-4">
            <input 
              type="password" 
              placeholder="비밀번호"
              className="w-full bg-transparent outline-none text-[15px] font-bold text-zinc-900 placeholder:text-zinc-300"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="h-[1px] bg-zinc-100 mx-5" />

          {/* 이메일 */}
          <div className="px-5 py-4">
            <input 
              type="email" 
              placeholder="이메일"
              className="w-full bg-transparent outline-none text-[15px] font-bold text-zinc-900 placeholder:text-zinc-300"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="h-[1px] bg-zinc-100 mx-5" />

          {/* 출생년도 */}
          <div className="px-5 py-4">
            <input 
              type="number" 
              placeholder="출생년도 (예: 1995)"
              className="w-full bg-transparent outline-none text-[15px] font-bold text-zinc-900 placeholder:text-zinc-300"
              value={birthYear}
              onChange={(e) => setBirthYear(e.target.value)}
            />
          </div>
        </div>
      </div>

      <Button 
        disabled={!isAllValid}
        onClick={handleSignUp}
        className={`w-full h-14 rounded-2xl font-black text-lg transition-all active:scale-[0.98] shadow-none ${
          isAllValid 
          ? "bg-primary text-white" 
          : "bg-zinc-100 text-zinc-300 cursor-not-allowed"
        }`}
      >
        회원가입 완료
      </Button>

      {/* 하단 링크 */}
      <div className="mt-8 text-center">
        <p className="text-zinc-400 font-bold text-sm">
          이미 계정이 있으신가요?{" "}
          <button 
            onClick={() => router.push("/login")}
            className="text-primary font-black"
          >
            로그인하기
          </button>
        </p>
      </div>
    </div>
  );
}
