"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Bell, BellOff, Send } from "lucide-react";
import { toast } from "@/lib/toast";

export function NotificationManager() {
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    if (typeof window !== "undefined" && "Notification" in window) {
      setPermission(Notification.permission);
    }
  }, []);

  const requestPermission = async () => {
    console.log("Requesting notification permission...");
    if (!("Notification" in window)) {
      toast.error("이 브라우저는 알림 기능을 지원하지 않습니다.");
      return;
    }

    if (Notification.permission === "denied") {
      toast.error("알림 권한이 거부되었습니다. 브라우저 설정에서 활성화해주세요.");
      return;
    }

    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      console.log("Permission result:", result);

      if (result === "granted") {
        toast.success("알림이 활성화되었습니다!");
        // We need to wait a bit or use the result directly
        const registration = await navigator.serviceWorker.ready;
        registration.showNotification("SubPilot 알림", {
          body: "이제 알림을 받으실 수 있습니다!",
          tag: "welcome",
        });
      } else {
        toast.warning("알림 권한이 허용되지 않았습니다.");
      }
    } catch (error) {
      console.error("Error requesting permission:", error);
      toast.error("Failed to request permission.");
    }
  };

  const showTestNotification = () => {
    console.log("Showing test notification...");
    toast.info("테스트 알림을 보내는 중...");

    if (permission !== "granted") {
      requestPermission();
      return;
    }

    const notificationOptions: any = {
      body: "SubPilot의 테스트 구독 미리알림입니다!",
      tag: "test-notification",
      vibrate: [200, 100, 200],
    };

    // Try Service Worker first (PWA style)
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.ready.then((registration) => {
        console.log("Service Worker ready, showing notification");
        registration.showNotification("SubPilot Alert", notificationOptions)
          .catch(err => {
            console.error("SW notification failed, falling back:", err);
            new Notification("SubPilot Alert", notificationOptions);
          });
      }).catch(err => {
        console.error("SW ready failed:", err);
        new Notification("SubPilot Alert", notificationOptions);
      });
    } else {
      // Fallback to basic Notification API
      console.log("Service Worker not supported, using basic Notification");
      new Notification("SubPilot Alert", notificationOptions);
    }
  };

  if (!isMounted) return null;

  return (
    <div className="flex items-center space-x-2">
      {permission !== "granted" ? (
        <Button variant="outline" size="sm" onClick={requestPermission} className="flex items-center">
          <BellOff className="mr-2 h-4 w-4" />
          {permission === "denied" ? "알림 차단됨" : "알림 켜기"}
        </Button>
      ) : (
        <Button variant="outline" size="sm" onClick={showTestNotification} className="flex items-center">
          <Bell className="mr-2 h-4 w-4" />
          테스트 알림
        </Button>
      )}
    </div>
  );
}
