import "server-only";
import { cronSecret } from "./env";
import { same } from "./session";

/** Vercel Cron mengirim CRON_SECRET sebagai Bearer. */
export const isCron = (req: Request) => { const secret = cronSecret(); return !!secret && same(req.headers.get("authorization") ?? "", `Bearer ${secret}`); };
