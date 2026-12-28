import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import type { NextRequest } from "next/server";

const crochetUrl = process.env.NEXT_PUBLIC_CROCHET_SUPABASE_URL;
const crochetPublicKey =
  process.env.NEXT_PUBLIC_CROCHET_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_CROCHET_SUPABASE_ANON_KEY;

export type AdminRole = "admin" | "marketing";

export interface CrochetAuthContext {
  user: User;
  role: AdminRole;
  crochetClient: SupabaseClient;
}

/**
 * Verifies the Bearer JWT strictly against the Crochet Supabase Auth project
 * and resolves the user's role from portf_admin_roles.
 * If the roles table does not exist or is empty yet, the first signed-in owner defaults to 'admin'.
 */
export async function requireCrochetAdminAuth(
  req: NextRequest
): Promise<CrochetAuthContext | null> {
  if (!crochetUrl || !crochetPublicKey) return null;

  const authHeader = req.headers.get("authorization") || "";
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  const token = match?.[1]?.trim();
  if (!token) return null;

  const crochetClient = createClient(crochetUrl, crochetPublicKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });

  const { data, error } = await crochetClient.auth.getUser(token);
  if (error || !data?.user) return null;

  let role: AdminRole = "admin";
  try {
    const { data: rows, error: roleErr } = await crochetClient
      .from("portf_admin_roles")
      .select("user_id, role");

    if (!roleErr && Array.isArray(rows) && rows.length > 0) {
      const mine = rows.find((r) => r.user_id === data.user.id);
      role = mine?.role === "admin" ? "admin" : "marketing";
    }
  } catch {
    role = "admin";
  }

  return { user: data.user, role, crochetClient };
}

/**
 * Best-effort audit log writer (never throws or blocks main mutations).
 */
export async function recordActivity(
  auth: CrochetAuthContext,
  site: "crochet" | "study" | "system",
  action: string,
  target: string
): Promise<void> {
  try {
    await auth.crochetClient.from("portf_activity_logs").insert({
      actor_email: auth.user.email || auth.user.id,
      actor_role: auth.role,
      site,
      action,
      target,
    });
  } catch {
    // Ignore if table not created yet
  }
}
