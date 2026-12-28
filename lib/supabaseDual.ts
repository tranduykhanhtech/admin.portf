import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const crochetUrl = process.env.NEXT_PUBLIC_CROCHET_SUPABASE_URL;
const crochetPublicKey =
  process.env.NEXT_PUBLIC_CROCHET_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_CROCHET_SUPABASE_ANON_KEY;

const studyUrl = process.env.NEXT_PUBLIC_STUDY_SUPABASE_URL;
const studyPublicKey =
  process.env.NEXT_PUBLIC_STUDY_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_STUDY_SUPABASE_ANON_KEY;
const studyServiceRoleKey =
  process.env.STUDY_SUPABASE_SERVICE_ROLE_KEY ||
  process.env.STUDY_SUPABASE_SECRET_KEY;

/**
 * Browser client for Crochet Supabase (used for unified Admin Auth login + crochet-media uploads).
 */
let crochetBrowserClient: SupabaseClient | null = null;
export function getCrochetBrowserClient(): SupabaseClient | null {
  if (typeof window === "undefined") return null;
  if (!crochetUrl || !crochetPublicKey) return null;
  if (!crochetBrowserClient) {
    crochetBrowserClient = createClient(crochetUrl, crochetPublicKey);
  }
  return crochetBrowserClient;
}

/**
 * Server-side Study DB reader (public publishable key).
 */
export function createStudyPublicServerClient(): SupabaseClient | null {
  if (!studyUrl || !studyPublicKey) return null;
  return createClient(studyUrl, studyPublicKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * Server-side Study DB writer (requires STUDY_SUPABASE_SERVICE_ROLE_KEY after verifying Crochet Admin login).
 */
export function createStudyAdminServerClient(): SupabaseClient | null {
  if (!studyUrl || !studyServiceRoleKey) return null;
  return createClient(studyUrl, studyServiceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function hasStudyWriteKey(): boolean {
  return Boolean(studyUrl && studyServiceRoleKey);
}
