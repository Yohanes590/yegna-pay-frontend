"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export type ReceiverAccountRow = {
    key: string;
    platform: string;
    account_number: string;
};

type BankOption = { platform: string; name: string };

function newRow(platform = "CBE"): ReceiverAccountRow {
    return { key: `${Date.now()}-${Math.random().toString(36).slice(2)}`, platform, account_number: "" };
}

export function rowsFromProject(project?: {
    receiver_accounts?: unknown;
    receiver_account_number?: string | null;
}): ReceiverAccountRow[] {
    const raw = project?.receiver_accounts;
    if (Array.isArray(raw) && raw.length > 0) {
        return raw.map((entry, index) => {
            const row = entry as { platform?: string; account_number?: string };
            return {
                key: `saved-${index}`,
                platform: String(row.platform || "CBE").toUpperCase(),
                account_number: String(row.account_number || ""),
            };
        });
    }
    if (project?.receiver_account_number) {
        return [
            {
                key: "legacy",
                platform: "CBE",
                account_number: String(project.receiver_account_number),
            },
        ];
    }
    return [newRow()];
}

export function serializeReceiverAccounts(rows: ReceiverAccountRow[]) {
    return rows.map((row) => ({
        platform: row.platform,
        account_number: row.account_number.replace(/\D/g, ""),
    }));
}

type Props = {
    rows: ReceiverAccountRow[];
    onChange: (rows: ReceiverAccountRow[]) => void;
};

export default function ReceiverAccountsEditor({ rows, onChange }: Props) {
    const [banks, setBanks] = useState<BankOption[]>([]);

    useEffect(() => {
        fetch("/api/config/public", { cache: "no-store" })
            .then((res) => res.json())
            .then((data) => {
                const list = Array.isArray(data?.banks) ? data.banks : [];
                setBanks(
                    list.map((b: { platform?: string; name?: string }) => ({
                        platform: String(b.platform || "").toUpperCase(),
                        name: String(b.name || b.platform || ""),
                    }))
                );
            })
            .catch(() => setBanks([{ platform: "CBE", name: "Commercial Bank of Ethiopia" }]));
    }, []);

    const defaultPlatform = useMemo(() => banks[0]?.platform || "CBE", [banks]);

    function updateRow(key: string, patch: Partial<ReceiverAccountRow>) {
        onChange(rows.map((row) => (row.key === key ? { ...row, ...patch } : row)));
    }

    function addRow() {
        onChange([...rows, newRow(defaultPlatform)]);
    }

    function removeRow(key: string) {
        if (rows.length <= 1) return;
        onChange(rows.filter((row) => row.key !== key));
    }

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold text-[#475569] dark:text-[#94a3b8] uppercase">
                    Receiver bank accounts
                </p>
                <Button type="button" variant="outline" size="sm" className="h-8 text-xs gap-1" onClick={addRow}>
                    <Plus size={14} /> Add account
                </Button>
            </div>
            <p className="text-[11px] text-[#64748b] dark:text-[#94a3b8]">
                Banks come from your Yegna Pay verification config. You can add several accounts per bank (e.g. two CBE
                and one Awash). Matching uses your receiver name and <span className="font-mono">name-last4</span> on
                the receipt.
            </p>
            <div className="space-y-2">
                {rows.map((row) => (
                    <div
                        key={row.key}
                        className="grid grid-cols-1 sm:grid-cols-[minmax(0,9rem)_1fr_auto] gap-2 items-center rounded-lg border border-[#e2e8f0] dark:border-[#1e293b] p-2"
                    >
                        <select
                            value={row.platform}
                            onChange={(e) => updateRow(row.key, { platform: e.target.value.toUpperCase() })}
                            className="h-9 rounded-md border border-[#e2e8f0] dark:border-[#334155] bg-white dark:bg-[#0a1018] px-2 text-xs"
                        >
                            {(banks.length ? banks : [{ platform: "CBE", name: "CBE" }]).map((bank) => (
                                <option key={bank.platform} value={bank.platform}>
                                    {bank.name}
                                </option>
                            ))}
                        </select>
                        <Input
                            value={row.account_number}
                            onChange={(e) => updateRow(row.key, { account_number: e.target.value })}
                            className="h-9 font-mono"
                            placeholder="Account number"
                            required
                        />
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-9 w-9 shrink-0 text-zinc-500 hover:text-red-500"
                            disabled={rows.length <= 1}
                            onClick={() => removeRow(row.key)}
                            aria-label="Remove account"
                        >
                            <Trash2 size={16} />
                        </Button>
                    </div>
                ))}
            </div>
        </div>
    );
}