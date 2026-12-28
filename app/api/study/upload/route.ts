import { NextRequest, NextResponse } from "next/server";
import { requireCrochetAdminAuth } from "@/lib/adminAuth";
import { createStudyAdminServerClient } from "@/lib/supabaseDual";

export async function POST(req: NextRequest) {
  const auth = await requireCrochetAdminAuth(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const client = createStudyAdminServerClient();
  if (!client) {
    return NextResponse.json(
      { error: "Thiếu khóa ghi máy chủ cho Study (STUDY_SUPABASE_SERVICE_ROLE_KEY)." },
      { status: 503 }
    );
  }

  const formData = await req.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
  }

  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const filePath = `tutorials/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error } = await client.storage
    .from("study-media")
    .upload(filePath, buffer, { contentType: file.type || "image/jpeg", upsert: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const { data } = client.storage.from("study-media").getPublicUrl(filePath);
  return NextResponse.json({ url: data.publicUrl }, { status: 201 });
}
