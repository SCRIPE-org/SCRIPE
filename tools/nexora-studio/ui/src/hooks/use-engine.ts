"use client";

// ─── useEngine Hook ───────────────────────────────────────────────
// Shared hook for engine connection state + WebSocket integration
// Fixes: H1 (WebSocket for terminal), H6 (live activity), L6 (AbortController cleanup)

import { useEffect, useState, useRef, useCallback } from "react";
import { io as socketIO, type Socket } from "socket.io-client";
import { engineApi, getEnginePort, type ActivityItem } from "@/lib/engine-client";

const ENGINE_URL = process.env.NEXT_PUBLIC_ENGINE_URL ?? "http://localhost:4201";

interface CommandOutput {
  id: string;
  line: string;
  done?: boolean;
  exitCode?: number;
}

interface UseEngineOptions {
  /** Enable WebSocket connection (for terminal, monitoring) */
  enableSocket?: boolean;
  /** Polling interval for data refresh (ms). 0 = no polling */
  pollInterval?: number;
}

interface UseEngineResult {
  connected: boolean;
  socket: Socket | null;
  enginePort: string;
  /** Re-check connection */
  retry: () => void;
  /** Subscribe to command output events */
  onCommandOutput: (handler: (data: CommandOutput) => void) => () => void;
  /** Subscribe to new activity events */
  onActivity: (handler: (activity: ActivityItem) => void) => () => void;
}

export function useEngine(options: UseEngineOptions = {}): UseEngineResult {
  const { enableSocket = false, pollInterval = 0 } = options;
  const [connected, setConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const mountedRef = useRef(true);

  const checkConnection = useCallback(async () => {
    try {
      await engineApi.health();
      if (mountedRef.current) setConnected(true);
    } catch {
      if (mountedRef.current) setConnected(false);
    }
  }, []);

  // Connection check + polling (L6 — mounted guard)
  useEffect(() => {
    mountedRef.current = true;
    checkConnection();

    const interval = pollInterval > 0
      ? setInterval(checkConnection, pollInterval)
      : null;

    return () => {
      mountedRef.current = false;
      if (interval) clearInterval(interval);
    };
  }, [checkConnection, pollInterval]);

  // WebSocket connection (H1, H6)
  useEffect(() => {
    if (!enableSocket || !connected) return;

    const fetchTokenAndConnect = async () => {
      let token = "";
      try {
        const res = await fetch(`${ENGINE_URL}/api/token`);
        if (res.ok) {
          const data = await res.json();
          token = data.token;
        }
      } catch {}

      const socket = socketIO(ENGINE_URL, {
        auth: { token },
        transports: ["websocket", "polling"],
      });

      socket.on("connect", () => {
        if (mountedRef.current) socketRef.current = socket;
      });

      socket.on("disconnect", () => {
        if (mountedRef.current) socketRef.current = null;
      });

      socketRef.current = socket;
    };

    fetchTokenAndConnect();

    return () => {
      socketRef.current?.disconnect();
      socketRef.current = null;
    };
  }, [enableSocket, connected]);

  const onCommandOutput = useCallback((handler: (data: CommandOutput) => void) => {
    const socket = socketRef.current;
    if (!socket) return () => {};

    socket.on("command:output", handler);
    return () => { socket.off("command:output", handler); };
  }, []);

  const onActivity = useCallback((handler: (activity: ActivityItem) => void) => {
    const socket = socketRef.current;
    if (!socket) return () => {};

    socket.on("activity:new" as any, handler);
    return () => { socket.off("activity:new" as any, handler); };
  }, []);

  return {
    connected,
    socket: socketRef.current,
    enginePort: getEnginePort(),
    retry: checkConnection,
    onCommandOutput,
    onActivity,
  };
}
