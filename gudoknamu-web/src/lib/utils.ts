import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getApiHeaders() {
  if (typeof window === 'undefined') return { "user-email": "test@example.com" };
  const storedUser = localStorage.getItem("user");
  try {
    const userEmail = storedUser ? JSON.parse(storedUser).email : "test@example.com";
    return { "user-email": userEmail };
  } catch (e) {
    return { "user-email": "test@example.com" };
  }
}

export async function requestNotificationPermission() {
  if (typeof window !== "undefined" && "Notification" in window) {
    if (Notification.permission === "default") {
      try {
        await Notification.requestPermission();
      } catch (e) {
        console.error("Failed to request notification permission", e);
      }
    }
  }
}

export async function sendPushNotification(title: string, body: string, url?: string) {
  if (typeof window !== "undefined" && "Notification" in window) {
    if (localStorage.getItem("notifications_enabled") === "false") return;
    
    const permission = Notification.permission;

    if (permission === "granted") {
      const options = {
        body,
        icon: "/icons/icon-192x192.png", // Use app icon instead of default
        badge: "/icons/icon-192x192.png",
        vibrate: [200, 100, 200],
      };
      
      if ("serviceWorker" in navigator) {
        try {
          const registration = await navigator.serviceWorker.ready;
          await registration.showNotification(title, options);
          // Note: for service workers, click handling is usually done in the sw.js itself.
          // Since we might not have a full sw.js for clicks, fallback to window.Notification if we need click handlers.
          if (url) {
            // We use standard Notification to handle onclick in the current window scope
            const n = new Notification(title, options);
            n.onclick = () => {
              window.open(url, '_blank');
            };
          }
        } catch (e) {
          const n = new Notification(title, options);
          if (url) {
            n.onclick = () => window.open(url, '_blank');
          }
        }
      } else {
        const n = new Notification(title, options);
        if (url) {
          n.onclick = () => window.open(url, '_blank');
        }
      }
    }
  }
}
