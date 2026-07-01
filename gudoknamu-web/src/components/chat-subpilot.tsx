"use client";

import { useChat } from "@ai-sdk/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageSquare, X, Send, Bot, User } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";

export function ChatSubPilot() {
  const [isOpen, setIsOpen] = useState(false);
  const queryClient = useQueryClient();
  const [chatInput, setChatInput] = useState("");
  const { messages, append, isLoading } = useChat({
    api: "/api/chat",
    body: {
      userEmail: typeof window !== 'undefined' ? JSON.parse(localStorage.getItem("user") || '{}').email : 'test@example.com'
    },
    onResponse: (response) => {
      // Invalidate subscriptions query when an action is likely performed
      queryClient.invalidateQueries({ queryKey: ["subscriptions"] });
    }
  });

  // Handle toast logic in useEffect to reliably catch the token
  // instead of relying on onFinish which might be buggy with non-streaming APIs
  useEffect(() => {
    if (messages.length === 0) return;
    
    const lastMessage = messages[messages.length - 1];
    if (lastMessage.role === "assistant" && lastMessage.content.includes("[UPDATE_SUCCESS]")) {
      toast.success("구독 정보가 성공적으로 업데이트되었습니다!", {
        id: lastMessage.id // Prevent duplicate toasts for the same message
      });
      queryClient.invalidateQueries({ queryKey: ["subscriptions"] });
    }
  }, [messages, queryClient]);

  return (
    <>
      <div className="fixed bottom-8 right-8 z-50">
        <Button
          size="icon"
          className="h-14 w-14 rounded-full shadow-lg hover:scale-110 transition-transform"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X className="h-6 w-6" /> : <MessageSquare className="h-6 w-6" />}
        </Button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 right-8 z-50 w-[400px] max-w-[calc(100vw-2rem)]"
          >
            <Card className="shadow-2xl border-primary/20">
              <CardHeader className="bg-primary text-primary-foreground rounded-t-lg flex flex-row items-center justify-between py-4">
                <CardTitle className="text-lg flex items-center">
                  <Bot className="mr-2 h-5 w-5" />
                  GudokNamu AI
                </CardTitle>
                <Badge variant="secondary" className="bg-primary-foreground/20 text-primary-foreground">Beta</Badge>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[400px] p-4">
                  <div className="space-y-4">
                    {messages.length === 0 && (
                      <div className="text-center text-muted-foreground mt-8">
                        <Bot className="h-12 w-12 mx-auto mb-4 opacity-20" />
                        <p>무엇을 도와드릴까요?</p>
                        <p className="text-xs mt-2 italic">예: "이번 달 총 결제 금액이 얼마야?"</p>
                      </div>
                    )}
                    {messages.map((m) => (
                      <div
                        key={m.id}
                        className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[80%] rounded-lg p-3 ${m.role === "user"
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted"
                            }`}
                        >
                          <div className="flex items-center mb-1">
                            {m.role === "user" ? (
                              <User className="h-3 w-3 mr-1" />
                            ) : (
                              <Bot className="h-3 w-3 mr-1" />
                            )}
                            <span className="text-[10px] uppercase font-bold tracking-tight">
                              {m.role === "user" ? "나" : "부조종사"}
                            </span>
                          </div>
                          <p className="text-sm whitespace-pre-wrap">{m.content.replace(/\[UPDATE_SUCCESS\]/g, "").trim()}</p>
                        </div>
                      </div>
                    ))}
                    {isLoading && (
                      <div className="flex justify-start">
                        <div className="bg-muted rounded-lg p-3 max-w-[80%]">
                          <div className="flex space-x-1">
                            <div className="w-1.5 h-1.5 bg-foreground/20 rounded-full animate-bounce" />
                            <div className="w-1.5 h-1.5 bg-foreground/20 rounded-full animate-bounce [animation-delay:0.2s]" />
                            <div className="w-1.5 h-1.5 bg-foreground/20 rounded-full animate-bounce [animation-delay:0.4s]" />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
              <CardFooter className="p-4 border-t">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!chatInput.trim()) return;
                    append({ role: "user", content: chatInput });
                    setChatInput("");
                  }}
                  className="flex w-full space-x-2"
                >
                  <Input
                    placeholder="무엇이든 물어보세요..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    className="flex-1"
                  />
                  <Button type="submit" size="icon" disabled={isLoading}>
                    <Send className="h-4 w-4" />
                  </Button>
                </form>
              </CardFooter>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

