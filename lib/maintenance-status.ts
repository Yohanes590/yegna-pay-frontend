export function isMaintenancePayload(data: unknown): boolean {
    if (!data || typeof data !== "object") return false;
    const row = data as { maintenance?: unknown; maintenance_mode?: { enabled?: unknown } };
    return Boolean(row.maintenance_mode?.enabled ?? row.maintenance);
}

export async function fetchMaintenanceEnabled(): Promise<boolean> {
    const response = await fetch(`/api/config/public?t=${Date.now()}`, {
        cache: "no-store",
        headers: { Accept: "application/json" },
    });
    if (!response.ok) return false;
    const data = await response.json();
    return isMaintenancePayload(data);
}