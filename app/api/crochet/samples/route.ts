import { NextRequest, NextResponse } from "next/server";
import { requireCrochetAdminAuth } from "@/lib/adminAuth";

const VALID_SAMPLE_STATUS = new Set(["new", "reviewed", "quoted", "done"]);

export async function GET(req: NextRequest) {
  const auth = await requireCrochetAdminAuth(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await auth.crochetClient
    .from("crochet_samples")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(
    { samples: data ?? [] },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(req: NextRequest) {
  const auth = await requireCrochetAdminAuth(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const id = String(body.id ?? "").trim();
  const status = String(body.status ?? "").trim();
  if (!id || !VALID_SAMPLE_STATUS.has(status)) {
    return NextResponse.json({ error: "Invalid id or status" }, { status: 400 });
  }

  const { data, error } = await auth.crochetClient
    .from("crochet_samples")
    .update({ status })
    .eq("id", id)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ sample: data });
}
