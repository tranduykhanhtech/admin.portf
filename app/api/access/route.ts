import { NextRequest, NextResponse } from "next/server";
import { recordActivity, requireCrochetAdminAuth } from "@/lib/adminAuth";

export async function GET(req: NextRequest) {
  const auth = await requireCrochetAdminAuth(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await auth.crochetClient
    .from("portf_admin_roles")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json(
      {
        currentUser: { id: auth.user.id, email: auth.user.email, role: auth.role },
        roles: [],
        tableMissing: error.code === "PGRST205",
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    {
      currentUser: { id: auth.user.id, email: auth.user.email, role: auth.role },
      roles: data ?? [],
      tableMissing: false,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  const auth = await requireCrochetAdminAuth(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (auth.role !== "admin") {
    return NextResponse.json({ error: "Chỉ Admin chính mới được phân quyền." }, { status: 403 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const userId = String(body.user_id ?? "").trim();
  const email = String(body.email ?? "").trim();
  const role = body.role === "admin" ? "admin" : "marketing";

  if (!userId || !email) {
    return NextResponse.json({ error: "Cần nhập User ID (UUID) và Email." }, { status: 400 });
  }

  const { data, error } = await auth.crochetClient
    .from("portf_admin_roles")
    .upsert({ user_id: userId, email, role }, { onConflict: "user_id" })
    .select("*")
    .single();

  if (error) {
    const friendly =
      error.code === "PGRST205"
        ? "Chưa tạo bảng portf_admin_roles. Chạy crochet.portf/supabase/schema.sql trong SQL Editor của Crochet."
        : error.message;
    return NextResponse.json({ error: friendly }, { status: 500 });
  }

  await recordActivity(auth, "system", `Phân quyền (${role})`, email);
  return NextResponse.json({ entry: data }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireCrochetAdminAuth(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (auth.role !== "admin") {
    return NextResponse.json({ error: "Chỉ Admin chính mới được xóa quyền." }, { status: 403 });
  }

  const userId = req.nextUrl.searchParams.get("user_id")?.trim();
  if (!userId) return NextResponse.json({ error: "Missing user_id" }, { status: 400 });
  if (userId === auth.user.id) {
    return NextResponse.json({ error: "Không thể tự xóa quyền Admin của chính mình." }, { status: 400 });
  }

  const { error } = await auth.crochetClient
    .from("portf_admin_roles")
    .delete()
    .eq("user_id", userId);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await recordActivity(auth, "system", "Thu hồi quyền", userId);
  return NextResponse.json({ deleted: userId });
}
