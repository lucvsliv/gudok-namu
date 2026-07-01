"use client";

import { motion } from "framer-motion";
import { User } from "@phosphor-icons/react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface ChatMessageProps {
  role: string;
  content: string;
  isTyping?: boolean;
  timestamp?: string;
}

export function ChatMessage({ role, content, isTyping, timestamp }: ChatMessageProps) {
  const isUser = role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.3,
        ease: "easeOut",
        delay: (isTyping && !isUser) ? 0.3 : 0
      }}
      className={`flex w-full ${isUser ? "justify-end" : "justify-start"}`}
    >
      <div className="flex flex-col max-w-[82%] min-w-[140px]">
        <div
          className={`px-5 py-4 text-[15px] font-medium leading-relaxed tracking-tight break-words ${isUser
            ? "bg-primary text-white rounded-[24px] rounded-br-[8px]"
            : "bg-white dark:bg-zinc-800 border-none rounded-[24px] rounded-bl-[8px] text-zinc-800 dark:text-zinc-200"
            }`}
        >
          {isTyping ? (
            <div className="flex gap-1.5 items-center h-5 px-2">
              <motion.span
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ repeat: Infinity, duration: 1.2, delay: 0 }}
                className="w-2 h-2 bg-primary/60 rounded-full"
              />
              <motion.span
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ repeat: Infinity, duration: 1.2, delay: 0.2 }}
                className="w-2 h-2 bg-primary/80 rounded-full"
              />
              <motion.span
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ repeat: Infinity, duration: 1.2, delay: 0.4 }}
                className="w-2 h-2 bg-primary rounded-full"
              />
            </div>
          ) : (
            <div className="prose-custom space-y-1.5 [&>p]:leading-relaxed [&>p]:m-0 [&>ul]:list-disc [&>ul]:pl-4 [&>ul]:my-1 [&>ol]:list-decimal [&>ol]:pl-4 [&>ol]:my-1 [&>li]:my-0.5 [&>h3]:text-base [&>h3]:font-bold [&>h3]:mt-3 [&>h3]:mb-1 [&>strong]:font-bold [&_code]:bg-black/5 [&_code]:dark:bg-white/10 [&_code]:px-1 [&_code]:py-0.5 [&_code]:rounded [&_code]:text-[0.9em]">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {content.replace(/\[UPDATE_SUCCESS\]/g, "").trim()}
              </ReactMarkdown>
            </div>
          )}
        </div>

        <div className={`flex items-center justify-${isUser ? 'end' : 'start'} mt-1 px-2 text-[11px] font-bold uppercase tracking-tight text-zinc-400 dark:text-zinc-500`}>
          <span>{timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      </div>
    </motion.div>
  );
}
