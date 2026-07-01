"use client";

import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CATEGORY_MAP, getServiceLogo } from "@/lib/constants";
import { Check } from "lucide-react";
import { useState } from "react";

interface DetectedSubscriptionCardProps {
  name: string;
  category: string;
  amount: number;
  index: number;
}

export function DetectedSubscriptionCard({ name, category, amount, index }: DetectedSubscriptionCardProps) {
  const [imgError, setImgError] = useState(false);
  const logoUrl = getServiceLogo(name);

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1, duration: 0.3 }}
    >
      <Card className="border-[0.5px] border-zinc-100/60 dark:border-zinc-800/40 shadow-none bg-white dark:bg-zinc-800/50 rounded-[32px] overflow-hidden group">
        <CardContent className="p-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="h-10 w-10 rounded-2xl bg-zinc-50 dark:bg-zinc-800 flex items-center justify-center overflow-hidden border-[0.5px] border-zinc-100/60 dark:border-zinc-800/40">
              {!imgError ? (
                <img 
                  src={logoUrl} 
                  alt={name} 
                  className="h-6 w-6 object-contain rounded-[8px]"
                  onError={() => setImgError(true)}
                />
              ) : (
                <span className="font-black text-sm text-primary">
                  {name.charAt(0)}
                </span>
              )}
            </div>
            <div>
              <div className="font-bold text-sm text-zinc-900 dark:text-zinc-100">{name}</div>
              <Badge variant="secondary" className="text-[9px] font-bold uppercase px-1.5 py-0 h-4 bg-zinc-100 dark:bg-zinc-800 text-zinc-500 border-none">
                {CATEGORY_MAP[category] || category}
              </Badge>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="font-black text-base text-zinc-900 dark:text-zinc-100">₩{amount.toLocaleString()}</div>
              <p className="text-[10px] font-bold text-green-500 uppercase tracking-tighter">Detected</p>
            </div>
            <div className="h-6 w-6 rounded-full bg-green-500 text-white flex items-center justify-center">
              <Check className="h-3.5 w-3.5" />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
