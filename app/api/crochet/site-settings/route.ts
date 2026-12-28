import { NextRequest, NextResponse } from "next/server";
import { recordActivity, requireCrochetAdminAuth } from "@/lib/adminAuth";
import { mergeCrochetSettings, type CrochetSiteSettings } from "@/lib/types";

export async function GET(req: NextRequest) {
  const auth = await requireCrochetAdminAuth(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await auth.crochetClient
    .from("crochet_site_settings")
    .select("value")
    .eq("key", "main")
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(
    { settings: mergeCrochetSettings(data?.value as Partial<CrochetSiteSettings> | undefined) },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function PUT(req: NextRequest) {
  const auth = await requireCrochetAdminAuth(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: Partial<CrochetSiteSettings>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const merged = mergeCrochetSettings(body);
  // Protect maintenance & contact/parentUrl if caller is marketing role
  if (auth.role !== "admin") {
    const { data: existing } = await auth.crochetClient
      .from("crochet_site_settings")
      .select("value")
      .eq("key", "main")
      .maybeSingle();
    if (existing?.value) {
      const prev = mergeCrochetSettings(existing.value as Partial<CrochetSiteSettings>);
      merged.maintenance = prev.maintenance;
      merged.contact = prev.contact;
      merged.footer = prev.footer;
    }
  }
  const { data, error } = await auth.crochetClient
    .from("crochet_site_settings")
    .upsert({ key: "main", value: merged, updated_at: new Date().toISOString() }, { onConflict: "key" })
    .select("value, updated_at")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await recordActivity(auth, "crochet", "Lưu cấu hình trang", "crochet_site_settings");
  return NextResponse.json({ settings: data.value, updated_at: data.updated_at });
}
