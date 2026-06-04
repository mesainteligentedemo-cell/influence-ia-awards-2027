/**
 * GET /api/health/monitor
 *
 * Inicia/controla el monitor de salud en background
 * Puede ser llamado por:
 *  - Vercel Cron triggers
 *  - Scripts externos
 *  - Periodic tasks
 */

import { NextResponse } from "next/server";
import {
  startHealthMonitor,
  stopHealthMonitor,
  getMonitorState,
  isMonitorRunning,
} from "@/lib/health-monitor";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const action = searchParams.get("action") || "status";
  const interval = parseInt(searchParams.get("interval") || "30000");
  const reportInterval = parseInt(searchParams.get("reportInterval") || "14400000");

  switch (action) {
    case "start":
      if (isMonitorRunning()) {
        return NextResponse.json(
          { message: "Monitor already running", state: getMonitorState() },
          { status: 200 }
        );
      }
      startHealthMonitor(interval, reportInterval);
      return NextResponse.json(
        { message: "Monitor started", state: getMonitorState() },
        { status: 200 }
      );

    case "stop":
      stopHealthMonitor();
      return NextResponse.json(
        { message: "Monitor stopped" },
        { status: 200 }
      );

    case "status":
      return NextResponse.json(
        {
          running: isMonitorRunning(),
          state: getMonitorState(),
        },
        { status: 200 }
      );

    default:
      return NextResponse.json(
        { error: "Unknown action", actions: ["start", "stop", "status"] },
        { status: 400 }
      );
  }
}
