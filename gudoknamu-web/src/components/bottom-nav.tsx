"use client";

import { 
  House, 
  TreePalm, 
  MagicWand, 
  ChartPieSlice, 
  Gear,
  TreeEvergreen
} from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";

export function BottomNav() {
  const pathname = usePathname();

  // Only show bottom nav on main tab pages
  const isMainTab = ["/", "/sync", "/forest", "/stats", "/settings"].includes(pathname);
  if (!isMainTab) {
    return null;
  }

  const navItems = [
    { name: "홈", href: "/", icon: House },
    { name: "구독 관리", href: "/sync", icon: TreePalm },
    { name: "구독 숲", href: "/forest", icon: TreeEvergreen },
    { name: "AI", href: "/ai", icon: MagicWand },
    { name: "통계", href: "/stats", icon: ChartPieSlice },
    { name: "설정", href: "/settings", icon: Gear },
  ];

  return (
    <div className="absolute bottom-6 left-4 right-4 z-50">
      <nav 
        className="flex h-[72px] w-full items-center justify-around px-2 rounded-[32px] border border-zinc-200/50 dark:border-zinc-800/50 shadow-[0_20px_50px_rgba(0,0,0,0.05)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.15)]"
        style={{
          backgroundColor: "transparent",
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
        }}
      >
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="relative flex flex-1 flex-col items-center justify-center gap-1 transition-all active:scale-95"
            >
              <div className={`flex flex-col items-center gap-1 ${isActive ? "text-primary" : "text-zinc-400 dark:text-zinc-500"}`}>
                <item.icon 
                  size={24} 
                  weight={isActive ? "fill" : "regular"} 
                  className={`transition-all ${isActive ? "scale-110" : ""}`} 
                />
                <span className={`text-xs font-bold tracking-tight ${isActive ? "opacity-100" : "opacity-80 font-medium"}`}>
                  {item.name}
                </span>
              </div>
              {isActive && (
                <motion.div
                  layoutId="activeIndicator"
                  className="absolute -bottom-1 h-1 w-4 rounded-full bg-primary"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
