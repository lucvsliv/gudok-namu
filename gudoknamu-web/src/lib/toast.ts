import { toast as sonnerToast, ExternalToast } from "sonner";
import React from "react";

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  timestamp: number;
  type: "success" | "error" | "info";
  isRead: boolean;
}

function saveNotification(title: string | React.ReactNode, options?: ExternalToast, type: "success" | "error" | "info" = "info") {
  if (typeof window === "undefined") return;
  if (typeof title !== "string") return; // We only save string titles
  
  const description = typeof options?.description === "string" ? options.description : "";
  
  try {
    const existing = JSON.parse(localStorage.getItem("app_notifications") || "[]");
    const newNotif: AppNotification = {
      id: Date.now().toString() + Math.random().toString(36).substring(7),
      title,
      body: description,
      timestamp: Date.now(),
      type,
      isRead: false
    };
    localStorage.setItem("app_notifications", JSON.stringify([newNotif, ...existing]));
    // Dispatch a custom event so the UI can update
    window.dispatchEvent(new Event("app_notifications_updated"));
  } catch (e) {
    console.error("Failed to save notification to local storage", e);
  }
}

export const toast = Object.assign(
  (message: string | React.ReactNode, data?: ExternalToast) => {
    saveNotification(message, data, "info");
    return sonnerToast(message, data);
  },
  sonnerToast,
  {
    success: (message: string | React.ReactNode, data?: ExternalToast) => {
      saveNotification(message, data, "success");
      return sonnerToast.success(message, data);
    },
    error: (message: string | React.ReactNode, data?: ExternalToast) => {
      saveNotification(message, data, "error");
      return sonnerToast.error(message, data);
    },
    info: (message: string | React.ReactNode, data?: ExternalToast) => {
      saveNotification(message, data, "info");
      return sonnerToast.info(message, data);
    }
  }
);
