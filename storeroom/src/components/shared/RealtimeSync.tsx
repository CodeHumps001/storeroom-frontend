"use client";

import { useEffect } from "react";
import { io } from "socket.io-client";
import { getToken } from "@/lib/auth";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === "development"
    ? "http://127.0.0.1:3000/api/v1"
    : "");

export default function RealtimeSync() {
  useEffect(() => {
    const token = getToken();
    if (!token || !API_URL) return;

    let serverOrigin: string;
    try {
      serverOrigin = new URL(API_URL).origin;
    } catch (error) {
      console.error("Realtime updates could not start: invalid API URL", error);
      return;
    }

    const socket = io(serverOrigin, {
      auth: { token },
      reconnection: true,
    });
    socket.on("connect", () => {
      window.dispatchEvent(
        new CustomEvent("storeroom:data-updated", {
          detail: { branchId: null, entities: ["all"] },
        }),
      );
    });
    socket.on("business:update", (update: { branchId?: string }) => {
      const activeBranchId = localStorage.getItem("activeBranchId");
      if (
        update.branchId &&
        activeBranchId &&
        activeBranchId !== "all" &&
        activeBranchId !== update.branchId
      ) {
        return;
      }
      window.dispatchEvent(new CustomEvent("storeroom:data-updated", { detail: update }));
    });
    socket.on("platform:update", (update: { entities: string[]; occurredAt: string }) => {
      window.dispatchEvent(
        new CustomEvent("storeroom:data-updated", {
          detail: { ...update, branchId: null, scope: "platform" },
        }),
      );
    });
    socket.on("connect_error", (error) => {
      console.error("Realtime connection failed:", error.message);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return null;
}
