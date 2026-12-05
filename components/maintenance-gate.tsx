"use client";

import { useEffect, useRef, useState } from "react";
import MaintenanceScreen from "@/components/maintenance-screen";
import { fetchMaintenanceEnabled } from "@/lib/maintenance-status";

const POLL_MS = 6000;

export default function MaintenanceGate({ children }: { children: React.ReactNode }) {
    const [offline, setOffline] = useState(false);
    const wasOffline = useRef(false);

    useEffect(() => {
        let cancelled = false;

        const check = async () => {
            try {
                const enabled = await fetchMaintenanceEnabled();
                if (cancelled) return;
                if (wasOffline.current && !enabled) {
                    window.location.reload();
                    return;
                }
                wasOffline.current = enabled;
                setOffline(enabled);
            } catch {
                // Keep the last known state if the probe fails.
            }
        };

        check();
        const timer = window.setInterval(check, POLL_MS);
        return () => {
            cancelled = true;
            window.clearInterval(timer);
        };
    }, []);

    if (offline) {
        return <MaintenanceScreen />;
    }

    return <>{children}</>;
}