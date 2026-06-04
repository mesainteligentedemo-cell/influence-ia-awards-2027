"use client";

import { useEffect } from "react";

/**
 * Client-side initializer for health monitor
 * Starts the background monitoring on app load (once)
 */
export function HealthMonitorInit() {
  useEffect(() => {
    // Solo ejecutar una vez en el cliente
    const startMonitor = async () => {
      try {
        const response = await fetch("/api/health/monitor?action=start");
        if (response.ok) {
          console.log("[HealthMonitorInit] Monitor started successfully");
        } else {
          console.warn(
            "[HealthMonitorInit] Failed to start monitor:",
            response.statusText
          );
        }
      } catch (error) {
        console.error(
          "[HealthMonitorInit] Error starting monitor:",
          error instanceof Error ? error.message : String(error)
        );
      }
    };

    startMonitor();

    // Cleanup: detener monitor cuando se desmonta (opcional)
    // return () => {
    //   fetch("/api/health/monitor?action=stop");
    // };
  }, []);

  return null; // Este componente no renderiza nada
}
