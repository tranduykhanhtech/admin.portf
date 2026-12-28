import { NextRequest, NextResponse } from "next/server";
import { requireCrochetAdminAuth } from "@/lib/adminAuth";

export async function GET(req: NextRequest) {
  const auth = await requireCrochetAdminAuth(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await auth.crochetClient
    .from("portf_activity_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(60);

  if (error) {
    return NextResponse.json(
      { logs: [], tableMissing: error.code === "PGRST205" },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    { logs: data ?? [], tableMissing: false },
    { headers: { "Cache-Control": "no-store" } }
  );
}
