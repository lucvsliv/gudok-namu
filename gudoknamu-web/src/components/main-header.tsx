"use client";

import { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { Tree } from "@phosphor-icons/react";

interface MainHeaderProps {
  showBackButton?: boolean;
  rightElement?: ReactNode;
  title?: string;
  showLogo?: boolean;
  largeLogo?: boolean;
  icon?: ReactNode;
}

export function MainHeader({
  showBackButton = false,
  rightElement,
  title,
  showLogo = true,
  largeLogo = false,
  icon
}: MainHeaderProps) {
  const router = useRouter();

  return (
    <header className="sticky top-0 z-40 px-6 py-4">
      {/* Background layer with blur and gradient fade-out at the bottom 1/4 */}
      <div 
        className="absolute inset-0 backdrop-blur-sm -z-10"
        style={{
          maskImage: "linear-gradient(to bottom, black 75%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, black 75%, transparent 100%)"
        }}
      />
      <div className="flex items-center justify-between relative h-10">
        <div className="flex items-center">
          {showBackButton && (
            <button
              onClick={() => {
                if (window.history.length > 1) {
                  router.back();
                } else {
                  router.push("/");
                }
              }}
              className="rounded-full h-10 w-10 flex items-center justify-center hover:bg-primary/5 transition-colors shrink-0 -ml-3 mr-1"
            >
              <ChevronLeft className="h-5 w-5 text-primary" strokeWidth={2.5} />
            </button>
          )}

          {showLogo ? (
            <div className={`flex items-center ${largeLogo ? 'gap-2.5' : 'gap-2'}`}>
              <Tree size={largeLogo ? 32 : 26} weight="fill" className="text-primary" />
              <h1 className={`${largeLogo ? 'text-2xl' : 'text-xl'} font-black tracking-tighter text-primary`}>구독나무</h1>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              {icon}
              <h1 className="text-[19px] font-black tracking-tight text-primary">
                {title}
              </h1>
            </div>
          )}
        </div>

        {rightElement && (
          <div className="flex items-center gap-2">
            {rightElement}
          </div>
        )}
      </div>
    </header>
  );
}
