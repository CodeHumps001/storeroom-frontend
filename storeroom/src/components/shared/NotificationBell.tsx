"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Bell, Check } from "lucide-react";
import apiRequest from "@/lib/api";

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  link: string | null;
  createdAt: string;
  branch?: { name: string } | null;
}

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unread, setUnread] = useState(0);
  const [pushEnabled, setPushEnabled] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);
  const [pushMessage, setPushMessage] = useState<string | null>(null);
  const pushSupported =
    typeof window !== "undefined" &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window;

  const refresh = useCallback(async () => {
    try {
      const response = await apiRequest("/notifications");
      setItems(response.data);
      setUnread(response.unreadCount);
    } catch {
      // Notification availability should not block POS or dashboard use.
    }
  }, []);

  useEffect(() => {
    apiRequest("/notifications")
      .then((response) => {
        setItems(response.data);
        setUnread(response.unreadCount);
      })
      .catch(() => undefined);
    window.addEventListener("storeroom:branch-change", refresh);
    window.addEventListener("storeroom:data-updated", refresh);
    const timer = window.setInterval(refresh, 60000);
    return () => {
      window.removeEventListener("storeroom:branch-change", refresh);
      window.removeEventListener("storeroom:data-updated", refresh);
      window.clearInterval(timer);
    };
  }, [refresh]);

  useEffect(() => {
    if (!pushSupported) return;

    void navigator.serviceWorker.ready
      .then((registration) => registration.pushManager.getSubscription())
      .then((subscription) => setPushEnabled(Boolean(subscription)))
      .catch((error) => console.error("Could not check system notification status:", error));
  }, [pushSupported]);

  const enablePush = async () => {
    setPushBusy(true);
    setPushMessage(null);
    try {
      const keyResponse = await apiRequest("/notifications/push/vapid-public-key");
      const publicKey: string | undefined = keyResponse.data?.publicKey;
      if (!publicKey) throw new Error("The server did not provide a push notification key.");

      if (Notification.permission === "denied") {
        throw new Error("Notifications are blocked in browser settings. Allow them for Storeroom, then try again.");
      }
      const permission =
        Notification.permission === "granted"
          ? "granted"
          : await Notification.requestPermission();
      if (permission !== "granted") {
        throw new Error("Allow notifications to receive updates when Storeroom is closed.");
      }

      const base64 = publicKey.replace(/-/g, "+").replace(/_/g, "/");
      const decoded = window.atob(base64 + "=".repeat((4 - (base64.length % 4)) % 4));
      const applicationServerKey = new Uint8Array(decoded.length);
      for (let index = 0; index < decoded.length; index += 1) {
        applicationServerKey[index] = decoded.charCodeAt(index);
      }

      const registration = await navigator.serviceWorker.ready;
      const subscription =
        (await registration.pushManager.getSubscription()) ??
        (await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey,
        }));
      const selectedBranch = localStorage.getItem("activeBranchId");
      await apiRequest("/notifications/push/subscriptions", {
        method: "POST",
        body: JSON.stringify({
          subscription: subscription.toJSON(),
          branchId: selectedBranch === "all" ? null : selectedBranch,
        }),
      });
      setPushEnabled(true);
      setPushMessage("System notifications are enabled on this device.");
    } catch (error) {
      setPushMessage(error instanceof Error ? error.message : "Could not enable system notifications.");
    } finally {
      setPushBusy(false);
    }
  };

  const disablePush = async () => {
    setPushBusy(true);
    setPushMessage(null);
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        await apiRequest("/notifications/push/subscriptions", {
          method: "DELETE",
          body: JSON.stringify({ endpoint: subscription.endpoint }),
        });
        await subscription.unsubscribe();
      }
      setPushEnabled(false);
      setPushMessage("System notifications are disabled on this device.");
    } catch (error) {
      setPushMessage(error instanceof Error ? error.message : "Could not disable system notifications.");
    } finally {
      setPushBusy(false);
    }
  };

  const markAllRead = async () => {
    try {
      await apiRequest("/notifications/read-all", { method: "PATCH" });
      setItems((current) => current.map((item) => ({ ...item, isRead: true })));
      setUnread(0);
    } catch {
      void refresh();
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={`${unread} unread notifications`}
        className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 hover:border-orange-400 hover:text-orange-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
      >
        <Bell className="h-4 w-4" />
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-500 px-1 text-[10px] font-bold text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 top-11 z-[80] w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xl dark:border-zinc-700 dark:bg-zinc-950">
          <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-3 dark:border-zinc-800">
            <p className="text-sm font-semibold">Notifications</p>
            <button
              type="button"
              onClick={markAllRead}
              className="flex items-center gap-1 text-xs font-medium text-orange-600 hover:text-orange-700"
            >
              <Check className="h-3.5 w-3.5" />
              Mark all as read
            </button>
          </div>
          <div className="border-b border-zinc-100 px-4 py-3 dark:border-zinc-800">
            {pushSupported ? (
              <button
                type="button"
                onClick={() => void (pushEnabled ? disablePush() : enablePush())}
                disabled={pushBusy}
                className="text-xs font-semibold text-orange-700 hover:text-orange-800 disabled:opacity-60 dark:text-orange-400"
              >
                {pushBusy
                  ? "Updating system notifications..."
                  : pushEnabled
                    ? "Turn off system notifications"
                    : "Enable system notifications"}
              </button>
            ) : (
              <p className="text-xs text-zinc-500">System notifications aren&apos;t supported in this browser.</p>
            )}
            {pushMessage && (
              <p role="status" className="mt-1 text-xs text-zinc-500">{pushMessage}</p>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto">
            {items.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-zinc-500">You&apos;re all caught up.</p>
            ) : (
              items.map((item) => (
                <Link
                  key={item.id}
                  href={item.link || "#"}
                  onClick={async () => {
                    if (!item.isRead) {
                      try {
                        await apiRequest(`/notifications/${item.id}/read`, { method: "PATCH" });
                      } finally {
                        void refresh();
                      }
                    }
                    setOpen(false);
                  }}
                  className={`block border-b border-zinc-100 px-4 py-3 last:border-0 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900 ${
                    item.isRead ? "opacity-70" : "bg-orange-50/60 dark:bg-orange-950/10"
                  }`}
                >
                  <p className="text-sm font-medium">{item.title}</p>
                  <p className="mt-0.5 text-xs text-zinc-500">{item.message}</p>
                  {item.branch?.name && (
                    <p className="mt-1 text-[10px] font-medium text-orange-600">{item.branch.name}</p>
                  )}
                  <p className="mt-1 text-[10px] text-zinc-400">{new Date(item.createdAt).toLocaleString()}</p>
                </Link>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
