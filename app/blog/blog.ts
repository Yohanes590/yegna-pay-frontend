export function getPostSlug(title: string): string {
    return title
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .trim();
}

export const BLOG_POSTS = [
    {
        id: 1,
        slug: "verify-cbe-awash-boa-receipts-with-yegna-pay",
        title: "Verify CBE, Awash, and BOA Receipts with Yegna Pay",
        description:
            "How merchants confirm real bank transfers in Ethiopia using receipt URLs, payment-only verification, and unified checks across supported banks.",
        excerpt:
            "Yegna Pay connects your checkout to Ethiopian banking reality: paste or submit a receipt link, we validate payer, receiver, amount, and status against CBE, Awash, or BOA—without asking customers to re-enter data you already have on the receipt.",
        contentPreview: [
            "When a customer pays via Commercial Bank of Ethiopia (CBE), Awash, or Bank of Abyssinia (BOA), your app usually receives a receipt URL or reference—not a card network authorization. Yegna Pay is built for that flow: you send the receipt (and optional metadata), and our API runs the bank-appropriate verification path.",
            "Each project in the merchant dashboard defines what must match: expected amount, tolerance in birr, receiver display name, and one or more receiver account numbers per bank. Payment-only mode verifies that money moved to your account at the stated amount, which is ideal when the receipt does not expose a reliable receiver name.",
            "Detailed verification still applies when you need stricter checks—for example matching a project short name on the receipt against your configured receiver label, including common suffix patterns merchants see on CBE statements.",
            "Successful verification returns a normalized transaction record you can store, show in the dashboard, and forward to your own systems via webhooks. Failed checks return explicit reasons (amount mismatch, wrong account, duplicate receipt, bank unreachable) so support teams can act without guessing.",
        ],
        highlights: [
            "CBE, Awash, and BOA receipt verification from a single API",
            "Payment-only vs detailed receiver-name matching per project",
            "Normalized success and failure payloads for your database",
            "Merchant dashboard visibility into verification outcomes",
        ],
        category: "API",
        tags: ["CBE", "Awash", "BOA", "Verification", "Ethiopia"],
        date: "Dec 2, 2025",
        readingTime: "7 min read",
    },
    {
        id: 2,
        slug: "stop-duplicate-receipts-same-cbe-url-twice",
        title: "Stop Duplicate Receipts: Same CBE URL Twice",
        description:
            "How Yegna Pay rejects a receipt link that was already used to settle a transaction, protecting merchants from double-spend and support churn.",
        excerpt:
            "A receipt URL is effectively a claim ticket. If two checkouts submit the same CBE link, only the first verified settlement should win—Yegna Pay enforces that with a receipt guard tied to your project and payer context.",
        contentPreview: [
            "Duplicate submission is common in the field: a buyer retries checkout, a support agent re-pastes an old receipt, or a script replays a saved URL. Without server-side deduplication, you can mark two orders paid for one transfer.",
            "Yegna Pay tracks verified receipt identifiers per project. When a receipt has already been consumed for a successful verification, a second attempt is flagged as duplicate rather than creating another settled payment.",
            "The guard runs as part of the standard create-transaction pipeline, so you do not need a separate idempotency service for receipt links—though you should still use idempotency keys on your side for order creation.",
            "Admin payment logs and the merchant API both surface duplicate status, which makes reconciliation and chargeback conversations straightforward: the ledger shows one settlement and a blocked replay.",
        ],
        highlights: [
            "Receipt-level deduplication on successful verification",
            "Duplicate status visible in logs and API responses",
            "Works alongside your own checkout idempotency keys",
            "Reduces false “paid” states on repeated receipt URLs",
        ],
        category: "Security",
        tags: ["Duplicates", "CBE", "Fraud", "Idempotency"],
        date: "Dec 5, 2025",
        readingTime: "5 min read",
    },
    {
        id: 3,
        slug: "birr-tolerance-and-receiver-account-matching",
        title: "Birr Tolerance and Receiver Account Matching",
        description:
            "Configure plus/minus birr slack on expected amounts and fall back to receiver account numbers when display names on receipts do not match exactly.",
        excerpt:
            "Receipts rarely match your catalog to the cent, and receiver labels on statements vary. Yegna Pay lets you set birr tolerance and validate against account numbers when name matching would otherwise fail.",
        contentPreview: [
            "Merchants often see small differences between quoted prices and transferred amounts—rounding, fees absorbed by the buyer, or promotional totals. In project settings you define an allowed plus/minus tolerance in birr around the expected payment amount.",
            "Receiver names on bank receipts are not stable identifiers. A project might show as “natan” on marketing screens but “natan-1800” or “natan-1800.” on the receipt. Yegna Pay applies a two-step name match against your configured receiver label before treating the payment as failed for name reasons.",
            "When name matching is inconclusive, verification can use the receiver account number you configure—so funds that clearly landed in your CBE account still verify even if the printed name is truncated or bank-formatted.",
            "Together, tolerance and account fallback reduce false negatives without turning off security: wrong account or amount outside tolerance still fails closed.",
        ],
        highlights: [
            "Configurable birr plus/minus tolerance per project",
            "Two-step receiver display name matching",
            "Account number fallback when names differ on receipts",
            "Fails closed on wrong account or out-of-tolerance amounts",
        ],
        category: "Guides",
        tags: ["Birr", "Tolerance", "Receiver", "Configuration"],
        date: "Dec 8, 2025",
        readingTime: "6 min read",
    },
    {
        id: 4,
        slug: "multiple-receiver-accounts-per-bank",
        title: "Multiple Receiver Accounts per Bank",
        description:
            "Add several CBE, Awash, or BOA settlement accounts on one project and let verification match the account that actually received the transfer.",
        excerpt:
            "One storefront often settles to more than one account—operations, escrow, or regional ledgers. Yegna Pay stores a list of receiver accounts per bank and matches the receipt against the right row.",
        contentPreview: [
            "The merchant dashboard exposes a bank selector (CBE, Awash, BOA) and lets you add multiple receiver account rows per project. Each row includes the account number and optional label you use internally.",
            "At verification time the engine compares the receipt’s destination against any configured account for that bank, not only a single legacy field. That removes the need to spin up duplicate API projects just to accept payments into another account.",
            "Receiver matching logic is bank-scoped: a CBE receipt is evaluated against your CBE account list, Awash against Awash, and so on. This keeps configuration honest when you operate across institutions.",
            "Existing projects continue to work: a single receiver account migrates forward as the first entry in the list while new accounts are additive in settings.",
        ],
        highlights: [
            "Multiple accounts per bank on one Yegna Pay project",
            "Bank-scoped matching during verification",
            "Configured from the merchant workspace settings UI",
            "Backward compatible with single-account projects",
        ],
        category: "Guides",
        tags: ["Multi-account", "CBE", "Awash", "BOA", "Merchants"],
        date: "Dec 10, 2025",
        readingTime: "5 min read",
    },
    {
        id: 5,
        slug: "webhooks-and-checkout-idempotency",
        title: "Webhooks and Checkout Idempotency",
        description:
            "Deliver verified payment events to your backend reliably and design checkout so retries do not create duplicate orders.",
        excerpt:
            "After verification succeeds, your system should learn about it once and exactly once from your perspective. Webhooks plus client-side idempotency keys are the pair we recommend.",
        contentPreview: [
            "Yegna Pay can notify your server when a transaction reaches a terminal state you care about—typically verified success or a hard failure you want to automate around. Configure webhook URLs and secrets in the merchant dashboard and validate signatures on ingest.",
            "Webhooks are at-least-once in practice: your endpoint should be idempotent on a stable transaction or receipt identifier, updating order state only when the event advances the lifecycle.",
            "On checkout, generate an idempotency key per cart or payment attempt before calling Yegna Pay. Retries with the same key should not create parallel verification jobs for the same business intent.",
            "Combine webhooks with polling the transaction status API when you need a synchronous UX: show “verifying” until either the webhook fires or the status endpoint reports settlement.",
        ],
        highlights: [
            "Signed webhook payloads for server-side automation",
            "Idempotent webhook handlers on your side",
            "Idempotency keys for create/verify calls",
            "Status API for polling when webhooks are delayed",
        ],
        category: "API",
        tags: ["Webhooks", "Idempotency", "Integration"],
        date: "Dec 12, 2025",
        readingTime: "6 min read",
    },
    {
        id: 6,
        slug: "live-health-monitoring-in-the-admin-console",
        title: "Live Health Monitoring in the Admin Console",
        description:
            "How the Yegna Pay admin dashboard streams API and web health over Server-Sent Events when long-lived WebSockets are blocked by proxies.",
        excerpt:
            "Operations teams need a live signal when verification latency spikes or an edge proxy stops forwarding upgrades. The admin console uses SSE streams for dashboard and web monitoring so “Reconnecting” is the exception, not the norm.",
        contentPreview: [
            "Many deployments terminate TLS at Traefik or another reverse proxy. In some configurations, WebSocket upgrades are dropped or buffered, which made classic live sockets flaky for internal monitoring.",
            "The admin app now subscribes to Server-Sent Events endpoints on the merchant API—health and dashboard streams—that push heartbeat and metric snapshots over a simple HTTP connection proxies handle well.",
            "Web monitoring surfaces reachability and timing; the command dashboard shows aggregate activity suitable for on-call review. When the stream drops, the client reconnects with backoff instead of leaving operators on a frozen panel.",
            "Merchants still use the public API and merchant dashboard; this article is for teams running the Yegna Pay admin console against production or staging infrastructure.",
        ],
        highlights: [
            "SSE-first live updates in the admin UI",
            "Works through common reverse-proxy setups",
            "Automatic reconnect on stream interruption",
            "Separate health and dashboard stream channels",
        ],
        category: "Fintech",
        tags: ["Admin", "SSE", "Monitoring", "Operations"],
        date: "Dec 14, 2025",
        readingTime: "4 min read",
    },
] as const;

export type BlogPost = (typeof BLOG_POSTS)[number];

export function resolvePostSlug(post: { slug?: string; title: string }): string {
    return post.slug?.trim() ? post.slug : getPostSlug(post.title);
}