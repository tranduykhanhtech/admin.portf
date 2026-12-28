import { NextRequest, NextResponse } from "next/server";
import { recordActivity, requireCrochetAdminAuth } from "@/lib/adminAuth";
import {
  createStudyAdminServerClient,
  createStudyPublicServerClient,
} from "@/lib/supabaseDual";
import { mergeStudySettings, type StudySiteSettings } from "@/lib/types";

export async function GET(req: NextRequest) {
  const auth = await requireCrochetAdminAuth(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const client = createStudyAdminServerClient() || createStudyPublicServerClient();
  if (!client) {
    return NextResponse.json({ settings: mergeStudySettings(null), tableMissing: true });
  }

  const { data, error } = await client
    .from("study_site_settings")
    .select("value")
    .eq("key", "main")
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      {
        settings: mergeStudySettings(null),
        tableMissing: error.code === "PGRST205",
        error: error.message,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    {
      settings: mergeStudySettings(data?.value as Partial<StudySiteSettings> | undefined),
      tableMissing: false,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function PUT(req: NextRequest) {
  const auth = await requireCrochetAdminAuth(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const client = createStudyAdminServerClient();
  if (!client) {
    return NextResponse.json(
      { error: "Thiếu STUDY_SUPABASE_SERVICE_ROLE_KEY trong admin.portf/.env.local" },
      { status: 503 }
    );
  }

  let body: Partial<StudySiteSettings>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const merged = mergeStudySettings(body);
  if (auth.role !== "admin") {
    const { data: existing } = await client
      .from("study_site_settings")
      .select("value")
      .eq("key", "main")
      .maybeSingle();
    if (existing?.value) {
      const prev = mergeStudySettings(existing.value as Partial<StudySiteSettings>);
      merged.maintenance = prev.maintenance;
      merged.contact = prev.contact;
      merged.footer = prev.footer;
    }
  }
  const { data, error } = await client
    .from("study_site_settings")
    .upsert(
      { key: "main", value: merged, updated_at: new Date().toISOString() },
      { onConflict: "key" }
    )
    .select("value, updated_at")
    .single();

  if (error) {
    const friendly =
      error.code === "PGRST205"
        ? "Chưa tạo bảng study_site_settings trong Study DB. Hãy chạy study.portf/supabase/schema.sql trong SQL Editor."
        : error.message;
    return NextResponse.json({ error: friendly }, { status: 500 });
  }

  await recordActivity(auth, "study", "Lưu cấu hình trang", "study_site_settings");
  return NextResponse.json({ settings: data.value, updated_at: data.updated_at });
}
