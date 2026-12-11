"use server";

export interface LiveSystemStatus {
  reachable: boolean;
  overallStatus: "ready" | "degraded" | "unavailable";
  apiLatencyMs: number | null;
  database: "connected" | "unavailable" | "unknown";
  redis: "connected" | "unavailable" | "unknown";
  deploymentWorker: { status: "present" | "absent" | "unknown"; count: number | null };
  outboxWorker: { status: "present" | "absent" | "unknown"; count: number | null };
  heartbeatTtlSeconds: number | null;
  checkedAtIso: string;
}

export async function probeSystemStatusAction(): Promise<LiveSystemStatus> {
  const checkedAtIso = new Date().toISOString();
  const baseUrl = process.env.BACKEND_URL || "http://127.0.0.1:3000";
  const start = performance.now();

  try {
    const response = await fetch(`${baseUrl}/ready/deployments`, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });

    const apiLatencyMs = Math.max(1, Math.round(performance.now() - start));
    const data = await response.json().catch(() => null);

    if (!data) {
      return {
        reachable: response.ok,
        overallStatus: response.ok ? "ready" : "unavailable",
        apiLatencyMs,
        database: "unknown",
        redis: "unknown",
        deploymentWorker: { status: "unknown", count: null },
        outboxWorker: { status: "unknown", count: null },
        heartbeatTtlSeconds: null,
        checkedAtIso,
      };
    }

    const dbStatus = data.database === "connected" ? "connected" : "unavailable";
    const redisStatus = data.redis === "connected" ? "connected" : "unavailable";
    const depWorker = data.workers?.deployment ?? { status: "unknown", count: null };
    const outboxWorker = data.workers?.outbox ?? { status: "unknown", count: null };

    const allHealthy =
      data.status === "ready" &&
      dbStatus === "connected" &&
      redisStatus === "connected" &&
      depWorker.status === "present" &&
      outboxWorker.status === "present";

    return {
      reachable: true,
      overallStatus: allHealthy ? "ready" : "degraded",
      apiLatencyMs,
      database: dbStatus,
      redis: redisStatus,
      deploymentWorker: depWorker,
      outboxWorker,
      heartbeatTtlSeconds:
        typeof data.heartbeatTtlSeconds === "number" ? data.heartbeatTtlSeconds : null,
      checkedAtIso,
    };
  } catch {
    return {
      reachable: false,
      overallStatus: "unavailable",
      apiLatencyMs: null,
      database: "unknown",
      redis: "unknown",
      deploymentWorker: { status: "unknown", count: null },
      outboxWorker: { status: "unknown", count: null },
      heartbeatTtlSeconds: null,
      checkedAtIso,
    };
  }
}
