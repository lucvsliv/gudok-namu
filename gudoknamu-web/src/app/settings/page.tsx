"use client";

import { motion } from "framer-motion";
import {
  UserCircle,
  Bell,
  ShieldCheck,
  CreditCard,
  Question,
  SignOut,
  CaretRight,
  Moon,
  Palette,
  Wallet,
  Leaf,
  Plus,
  ClockCounterClockwise
} from "@phosphor-icons/react";
import { MainHeader } from "@/components/main-header";
import { Gear } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { ProfileModal } from "@/components/profile-modal";
import { PasswordChangeModal } from "@/components/password-change-modal";
import { NotificationSettingsModal } from "@/components/notification-settings-modal";
import { ThemeSettingsModal } from "@/components/theme-settings-modal";
import { LogoutModal } from "@/components/logout-modal";
import axios from "axios";
import { getApiHeaders } from "@/lib/utils";

export default function SettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [balance, setBalance] = useState(0);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error("Failed to parse user", e);
      }
    }

    const fetchBalance = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
        const res = await axios.get(`${apiUrl}/api/wallet/balance`, { headers: getApiHeaders() });
        setBalance(res.data.balance);
      } catch (e) {
        console.error(e);
      }
    };
    fetchBalance();
  }, []);

  const handleLogout = () => {
    // 세션 정보 삭제
    localStorage.removeItem("user");
    // 로그인 페이지로 이동
    router.replace("/login");
  };

  const sections = [
    {
      title: "계정 및 보안",
      items: [
        {
          name: "프로필",
          icon: UserCircle,
          color: "text-blue-500",
          onClick: () => setIsProfileModalOpen(true)
        },
        {
          name: "보안 및 비밀번호",
          icon: ShieldCheck,
          color: "text-zinc-600",
          onClick: () => setIsPasswordModalOpen(true)
        },
      ]
    },
    {
      title: "앱 설정",
      items: [
        {
          name: "알림 설정",
          icon: Bell,
          color: "text-amber-500",
          onClick: () => setIsNotificationModalOpen(true)
        },
        {
          name: "테마 설정",
          icon: Moon,
          color: "text-purple-500",
          onClick: () => setIsThemeModalOpen(true)
        },
        { name: "커스텀 색상", icon: Palette, color: "text-pink-500" },
      ]
    },
    {
      title: "기타",
      items: [
        { name: "고객 지원", icon: Question, color: "text-zinc-500" },
        {
          name: "로그아웃",
          icon: SignOut,
          color: "text-red-500",
          isDestructive: true,
          onClick: () => setIsLogoutModalOpen(true)
        },
      ]
    }
  ];

  return (
    <div className="flex flex-col min-h-full">
      <MainHeader
        showLogo={false}
        title="설정"
        icon={<Gear size={24} weight="regular" className="text-primary" />}
        showBackButton={false}
      />

      <main className="flex-1 px-6 pt-6 pb-24 space-y-4">

        {/* User Info Card */}
        <div className="bg-white dark:bg-zinc-800 border-none rounded-[28px] p-5 flex items-center gap-3">
          <div className="h-14 w-14 bg-zinc-50 dark:bg-zinc-800 rounded-full flex items-center justify-center shrink-0">
            <UserCircle size={36} className="text-primary/60" weight="fill" />
          </div>
          <div>
            <h2 className="text-xl font-black text-zinc-900 dark:text-white leading-tight">
              {user?.name || "사용자"}님
            </h2>
            <p className="text-sm font-medium text-zinc-500 mt-0.5">
              {user?.email || "로그인 정보 없음"}
            </p>
          </div>
        </div>

        {/* Wallet Card */}
        <div className="bg-primary/10 dark:bg-primary/10 rounded-[28px] p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 bg-primary/20 dark:bg-primary/20 rounded-full flex items-center justify-center text-primary">
                <Leaf size={16} weight="fill" />
              </div>
              <span className="text-sm font-bold text-zinc-700 dark:text-zinc-200">내 나무머니</span>
            </div>
            <div className="text-xl font-black text-primary flex items-center gap-1">
              {balance.toLocaleString()}
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => router.push("/wallet")}
              className="flex-1 bg-primary text-primary-foreground font-bold text-sm py-3 rounded-xl flex items-center justify-center gap-1 active:scale-[0.98] transition-all"
            >
              <Plus size={16} weight="bold" />
              충전하기
            </button>
            <button
              onClick={() => router.push("/wallet/history")}
              className="flex-1 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-bold text-sm py-3 rounded-xl flex items-center justify-center gap-1 hover:bg-zinc-50 dark:hover:bg-zinc-700 active:scale-[0.98] transition-all border-none"
            >
              <ClockCounterClockwise size={16} weight="bold" />
              내역조회
            </button>
          </div>
        </div>
        {sections.map((section, sIdx) => (
          <div key={section.title} className="space-y-3">
            <div className="bg-white dark:bg-zinc-800 rounded-[28px] border-none overflow-hidden shadow-none">
              {section.items.map((item, iIdx) => (
                <motion.button
                  key={item.name}
                  onClick={item.onClick}
                  whileTap={{ backgroundColor: "rgba(0,0,0,0.02)" }}
                  className={`w-full flex items-center justify-between px-5 py-3.5 transition-colors ${iIdx !== section.items.length - 1 ? "border-b border-zinc-50 dark:border-zinc-800/30" : ""
                    }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 ${item.color}`}>
                      <item.icon size={20} weight="fill" />
                    </div>
                    <span className={`text-[15px] font-bold tracking-tight ${item.isDestructive ? "text-red-500" : "text-zinc-800 dark:text-zinc-200"}`}>
                      {item.name}
                    </span>
                  </div>
                  <CaretRight size={16} className="text-zinc-300" />
                </motion.button>
              ))}
            </div>
          </div>
        ))}

        <div className="text-center pt-4">
          <p className="text-[10px] font-bold text-zinc-400 tracking-tight uppercase">
            SubPilot v1.0.2
          </p>
        </div>
      </main>

      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        user={user}
      />

      <PasswordChangeModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
      />

      <NotificationSettingsModal
        isOpen={isNotificationModalOpen}
        onClose={() => setIsNotificationModalOpen(false)}
      />

      <ThemeSettingsModal
        isOpen={isThemeModalOpen}
        onClose={() => setIsThemeModalOpen(false)}
      />

      <LogoutModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={handleLogout}
      />
    </div>
  );
}
