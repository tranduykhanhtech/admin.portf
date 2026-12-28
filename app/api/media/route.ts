import { NextRequest, NextResponse } from "next/server";
import { recordActivity, requireCrochetAdminAuth } from "@/lib/adminAuth";
import { createStudyAdminServerClient } from "@/lib/supabaseDual";

interface MediaItem {
  name: string;
  path: string;
  url: string;
  size: number;
  created_at: string;
}

async function listBucketRecursive(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  storage: any,
  bucket: string,
  prefix = ""
): Promise<MediaItem[]> {
  const { data, error } = await storage.from(bucket).list(prefix, { limit: 100 });
  if (error || !Array.isArray(data)) return [];

  const items: MediaItem[] = [];
  for (const entry of data) {
    const fullPath = prefix ? `${prefix}/${entry.name}` : entry.name;
    // Folders in Supabase Storage have id === null
    if (!entry.id) {
      const nested = await listBucketRecursive(storage, bucket, fullPath);
      items.push(...nested);
    } else if (entry.name !== ".emptyFolderPlaceholder") {
      const { data: pub } = storage.from(bucket).getPublicUrl(fullPath);
      items.push({
        name: entry.name,
        path: fullPath,
        url: pub.publicUrl,
        size: Number(entry.metadata?.size ?? 0),
        created_at: entry.created_at || entry.updated_at || "",
      });
    }
  }
  return items;
}

export async function GET(req: NextRequest) {
  const auth = await requireCrochetAdminAuth(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const site = req.nextUrl.searchParams.get("site") === "study" ? "study" : "crochet";
  const bucket = site === "study" ? "study-media" : "crochet-media";
  const client = site === "study" ? createStudyAdminServerClient() : auth.crochetClient;

  if (!client) {
    return NextResponse.json({ files: [], error: "Chưa có quyền kết nối Storage của Study." }, { status: 503 });
  }

  const files = await listBucketRecursive(client.storage, bucket);
  files.sort((a, b) => (b.created_at > a.created_at ? 1 : -1));
  return NextResponse.json({ site, bucket, files }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: NextRequest) {
  const auth = await requireCrochetAdminAuth(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const formData = await req.formData();
  const site = formData.get("site") === "study" ? "study" : "crochet";
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Chưa chọn file ảnh." }, { status: 400 });
  }

  const bucket = site === "study" ? "study-media" : "crochet-media";
  const client = site === "study" ? createStudyAdminServerClient() : auth.crochetClient;
  if (!client) {
    return NextResponse.json({ error: "Thiếu khóa ghi Storage của Study." }, { status: 503 });
  }

  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `library/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error } = await client.storage
    .from(bucket)
    .upload(path, buffer, { contentType: file.type || "image/jpeg", upsert: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const { data } = client.storage.from(bucket).getPublicUrl(path);
  await recordActivity(auth, site, "Tải ảnh lên", path);
  return NextResponse.json({ url: data.publicUrl, path }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireCrochetAdminAuth(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (auth.role !== "admin") {
    return NextResponse.json({ error: "Chỉ Admin chính mới được xóa ảnh vĩnh viễn." }, { status: 403 });
  }

  const site = req.nextUrl.searchParams.get("site") === "study" ? "study" : "crochet";
  const path = req.nextUrl.searchParams.get("path")?.trim();
  if (!path) return NextResponse.json({ error: "Missing path" }, { status: 400 });

  const bucket = site === "study" ? "study-media" : "crochet-media";
  const client = site === "study" ? createStudyAdminServerClient() : auth.crochetClient;
  if (!client) {
    return NextResponse.json({ error: "Thiếu khóa ghi Storage của Study." }, { status: 503 });
  }

  const { error } = await client.storage.from(bucket).remove([path]);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await recordActivity(auth, site, "Xóa ảnh", path);
  return NextResponse.json({ deleted: path });
}
