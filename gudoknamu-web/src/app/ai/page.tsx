"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChatMessage } from "@/components/ai/chat-message";
import { MainHeader } from "@/components/main-header";
import { Sparkle, PaperPlaneRight, Paperclip, X } from "@phosphor-icons/react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";

export default function AIChatPage() {
  const router = useRouter();
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [isBillingCheck, setIsBillingCheck] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const initialized = useRef(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (messages.length === 0) return;
    const lastMessage = messages[messages.length - 1];
    if (lastMessage.role === "assistant" && lastMessage.content.includes("[UPDATE_SUCCESS]")) {
      toast.success("구독 정보가 성공적으로 업데이트되었습니다!", { id: lastMessage.id });
      queryClient.invalidateQueries({ queryKey: ["subscriptions"] });
    }
  }, [messages, queryClient]);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    const urlParams = new URLSearchParams(window.location.search);
    const context = urlParams.get("context");
    const serviceName = urlParams.get("service") || "";
    const price = urlParams.get("price") || "";
    const isBilling = context === "billing_check";
    setIsBillingCheck(isBilling);

    const aiMsgId = Date.now().toString();
    const typingMsg = {
      id: aiMsgId,
      role: "assistant",
      content: "",
      isTyping: true,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setTimeout(() => {
      setMessages([typingMsg]);
      setIsTyping(true);

      setTimeout(() => {
        let aiContent = "안녕하세요!\n구독나무 AI 매니저입니다 🙂\n\n다음과 같은 작업들을 도와드릴 수 있어요:\n\n- 📸 **스크린샷으로 구독 자동 추가**\n- ⚙️ **구독 관리 및 수정**\n- 💬 **구독 관련 상담**\n\n무엇을 도와드릴까요?";
        
        if (isBilling) {
          aiContent = `💡 **결제 임박 알림**\n\n3일 뒤에 **${serviceName}** 구독 결제일(${Number(price).toLocaleString()}원)입니다.\n이번 달 많이 사용하셨나요?`;
        }

        setMessages(prev => prev.map(m =>
          m.id === aiMsgId
            ? {
              ...m,
              content: aiContent,
              isTyping: false
            }
            : m
        ));
        setIsTyping(false);
      }, 1200);
    }, 400);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSend = async () => {
    if ((!input.trim() && !selectedImage) || isTyping) return;

    const userText = input.trim() || "이미지를 확인하고 여기에 있는 구독 항목들을 추가해줘.";
    const currentImage = selectedImage;

    setInput("");
    setSelectedImage(null);

    const userMsg = {
      id: Date.now().toString(),
      role: "user",
      content: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const aiMsgId = (Date.now() + 1).toString();
    const typingMsg = {
      id: aiMsgId,
      role: "assistant",
      content: "",
      isTyping: true,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg, typingMsg]);
    setIsTyping(true);

    try {
      const storedUser = localStorage.getItem("user");
      const userEmail = storedUser ? JSON.parse(storedUser).email : "user@example.com";
      const base64Image = currentImage ? currentImage.split(",")[1] : null;

      const response = await fetch("http://localhost:8000/chat/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userText,
          user_email: userEmail,
          base64_image: base64Image,
          history: messages.map(m => ({ role: m.role, content: m.content }))
        })
      });

      if (!response.body) throw new Error("No response body");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let aiContent = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunkString = decoder.decode(value, { stream: true });
        const lines = chunkString.split("\n\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const dataStr = line.slice(6);
            if (dataStr === "[DONE]") {
              break;
            }
            try {
              const parsed = JSON.parse(dataStr);
              if (parsed.error) {
                aiContent = "죄송합니다. 서버와 통신 중 오류가 발생했습니다: " + parsed.error;
              } else if (parsed.chunk) {
                aiContent += parsed.chunk;
              }
              setMessages(prev => prev.map(m =>
                m.id === aiMsgId
                  ? { ...m, content: aiContent, isTyping: false }
                  : m
              ));
            } catch (e) {
              // ignore parse errors for partial lines
            }
          }
        }
      }
    } catch (error) {
      console.error("AI chat error:", error);
      setMessages(prev => prev.map(m =>
        m.id === aiMsgId
          ? { ...m, content: "죄송합니다. 서버와 통신 중 오류가 발생했습니다.", isTyping: false }
          : m
      ));
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="fixed inset-0 w-full max-w-md mx-auto z-30 flex flex-col bg-slate-50 dark:bg-zinc-900">
      <MainHeader
        showLogo={false}
        title="AI 매니저"
        icon={<Sparkle size={24} weight="regular" className="text-primary" />}
        showBackButton={true}
        rightElement={
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20">
            <Sparkle size={14} weight="fill" className="text-primary" />
            <span className="text-[11px] font-black tracking-tight text-primary uppercase">Pro</span>
          </div>
        }
      />

      <ScrollArea className="flex-1 px-4 pt-0 pb-0" ref={scrollRef}>
        <div className="max-w-2xl mx-auto space-y-4">
          <AnimatePresence initial={false}>
            {messages.map((m) => (
              <ChatMessage key={m.id} role={m.role} content={m.content} isTyping={(m as any).isTyping} timestamp={m.timestamp} />
            ))}
          </AnimatePresence>
          <div ref={messagesEndRef} className="h-32" />
        </div>
      </ScrollArea>

      <div className="absolute bottom-0 left-0 right-0 w-full px-6 pb-8 z-20 pointer-events-none">
        <div className="max-w-2xl mx-auto relative group pointer-events-auto">
          {selectedImage && (
            <div className="absolute -top-24 left-4 bg-white dark:bg-zinc-800 p-2 rounded-xl shadow-lg border-none flex items-start gap-2 animate-in fade-in slide-in-from-bottom-2">
              <img src={selectedImage} alt="preview" className="h-16 w-16 object-cover rounded-lg" />
              <button onClick={() => setSelectedImage(null)} className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-700 rounded-full transition-colors">
                <X size={14} weight="bold" className="text-zinc-500" />
              </button>
            </div>
          )}

          {isBillingCheck && messages.length <= 2 && !isTyping && (
            <div className="absolute -top-14 left-0 right-0 flex gap-2 overflow-x-auto px-2 pointer-events-auto">
              <button 
                className="whitespace-nowrap px-4 py-2 rounded-full bg-white dark:bg-zinc-800 border-none shadow-none text-[13px] font-bold hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors text-zinc-700 dark:text-zinc-300 active:scale-95"
                onClick={() => {
                  setInput("아니, 별로 안 쓴 것 같아");
                  setTimeout(handleSend, 50);
                }}
              >
                아니, 별로 안 쓴 것 같아
              </button>
              <button 
                className="whitespace-nowrap px-4 py-2 rounded-full bg-white dark:bg-zinc-800 border-none shadow-none text-[13px] font-bold hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors text-zinc-700 dark:text-zinc-300 active:scale-95"
                onClick={() => {
                  setInput("응, 잘 쓰고 있어");
                  setTimeout(handleSend, 50);
                }}
              >
                응, 잘 쓰고 있어
              </button>
            </div>
          )}

          <input
            type="file"
            accept="image/*"
            className="hidden"
            ref={fileInputRef}
            onChange={handleImageSelect}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 text-zinc-400 hover:text-primary transition-colors z-10"
          >
            <Paperclip size={22} weight="bold" />
          </button>

          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="AI에게 물어보거나 영수증 업로드..."
            className="relative pl-14 pr-14 py-7 rounded-3xl bg-white/90 dark:bg-zinc-800/90 border border-zinc-200/80 dark:border-zinc-700/80 backdrop-blur-xl ring-offset-background focus-visible:ring-2 focus-visible:ring-primary/20 text-[15px] font-medium transition-all"
          />
          <Button
            size="icon"
            onClick={handleSend}
            disabled={(!input.trim() && !selectedImage) || isTyping}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-2xl h-11 w-11 bg-primary hover:bg-primary/90 text-white transition-all disabled:opacity-50 disabled:scale-95"
          >
            <PaperPlaneRight className="h-5 w-5 ml-1" weight="fill" />
          </Button>
        </div>
      </div>
    </div>
  );
}
