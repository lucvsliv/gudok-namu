"use client";

import { useEffect } from "react";
import { sendPushNotification } from "@/lib/utils";

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // We append the mock email to simulate the authenticated user.
    // Fetch user email from localStorage just like getApiHeaders()
    let userEmail = "test@example.com";
    if (typeof window !== "undefined") {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        try {
          userEmail = JSON.parse(storedUser).email || "test@example.com";
        } catch (e) {
          userEmail = "test@example.com";
        }
      }
    }
    
    const sse = new EventSource(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/notifications/subscribe?userEmail=${encodeURIComponent(userEmail)}`);

    sse.addEventListener("init", (event) => {
      console.log("SSE Init:", event.data);
    });

    sse.addEventListener("upcoming_billing", (event) => {
      try {
        const data = JSON.parse(event.data);
        const { serviceName, amount, nextBillingDate } = data;
        
        const title = `🚨 [${serviceName}] 결제 3일 전 안내`;
        const body = `곧 ${amount.toLocaleString()}원이 결제될 예정입니다. 지금 AI로 구독 다이어트 상담을 받아보시겠어요?`;
        
        // This is the URL that triggers the killer feature demo flow.
        const url = `/ai?context=billing_check&service=${encodeURIComponent(serviceName)}&price=${amount}`;
        
        sendPushNotification(title, body, url);
      } catch (e) {
        console.error("Failed to parse upcoming_billing event:", e);
      }
    });

    sse.onerror = (err) => {
      console.error("SSE Error:", err);
      // EventSource automatically attempts to reconnect on error.
    };

    return () => {
      sse.close();
    };
  }, []);

  return <>{children}</>;
}
