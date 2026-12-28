import { NextRequest, NextResponse } from "next/server";
import { recordActivity, requireCrochetAdminAuth } from "@/lib/adminAuth";
import {
  createStudyAdminServerClient,
  createStudyPublicServerClient,
  hasStudyWriteKey,
} from "@/lib/supabaseDual";
import type { TutorialFormat, TutorialLevel, TutorialTopic } from "@/lib/types";

const VALID_FORMATS = new Set<TutorialFormat>(["photo", "video"]);
const VALID_LEVELS = new Set<TutorialLevel>(["beginner", "intermediate"]);
const VALID_TOPICS = new Set<TutorialTopic>([
  "basics",
  "bags",
  "flowers",
  "amigurumi",
  "accessories",
]);

function normalizeLines(value: unknown): string[] {
  if (Array.isArray(value)) return value.map((v) => String(v).trim()).filter(Boolean);
  return String(value ?? "")
    .split(/\r?\n/)
    .map((v) => v.trim())
    .filter(Boolean);
}

export async function GET(req: NextRequest) {
  const auth = await requireCrochetAdminAuth(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const client = createStudyAdminServerClient() || createStudyPublicServerClient();
  if (!client) {
    return NextResponse.json({ error: "Chưa kết nối dữ liệu Study", tutorials: [], canWrite: false }, { status: 500 });
  }

  const { data, error } = await client
    .from("study_tutorials")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    const friendly =
      error.code === "PGRST205"
        ? "Chưa tạo bảng study_tutorials trong database Study. Hãy chạy study.portf/supabase/schema.sql trong SQL Editor."
        : error.message;
    return NextResponse.json(
      { error: friendly, tutorials: [], canWrite: hasStudyWriteKey() },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { tutorials: data ?? [], canWrite: hasStudyWriteKey() },
    { headers: { "Cache-Control": "no-store" } }
  );
}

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

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const titleVi = String(body.title_vi ?? "").trim();
  const titleEn = String(body.title_en ?? titleVi).trim();
  const code = String(body.code ?? "").trim() || `ST-${Date.now().toString().slice(-3)}`;
  const format = String(body.format ?? "photo") as TutorialFormat;
  const level = String(body.level ?? "beginner") as TutorialLevel;
  const topic = String(body.topic ?? "basics") as TutorialTopic;

  if (!titleVi) return NextResponse.json({ error: "Tiêu đề tiếng Việt là bắt buộc" }, { status: 400 });
  if (!VALID_FORMATS.has(format) || !VALID_LEVELS.has(level) || !VALID_TOPICS.has(topic)) {
    return NextResponse.json({ error: "Invalid tutorial metadata" }, { status: 400 });
  }

  const slug =
    String(body.slug ?? "").trim().toLowerCase() ||
    `${titleEn
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")}-${Date.now().toString(36).slice(-4)}`;

  const payload = {
    slug,
    code,
    format,
    level,
    topic,
    title_vi: titleVi,
    title_en: titleEn,
    summary_vi: String(body.summary_vi ?? "").trim(),
    summary_en: String(body.summary_en ?? body.summary_vi ?? "").trim(),
    cover_image: String(body.cover_image ?? "").trim() || "/images/hero-crochet.jpg",
    duration_or_read_vi: String(body.duration_or_read_vi ?? (format === "video" ? "Video · 8 phút" : "Bài ảnh · 5 phút đọc")).trim(),
    duration_or_read_en: String(body.duration_or_read_en ?? (format === "video" ? "Video · 8 min" : "Photo guide · 5 min read")).trim(),
    published_at: String(body.published_at ?? "").trim() || new Date().toISOString().slice(0, 10),
    video_embed_url: body.video_embed_url ? String(body.video_embed_url).trim() : null,
    materials_vi: normalizeLines(body.materials_vi),
    materials_en: normalizeLines(body.materials_en),
    abbreviations: Array.isArray(body.abbreviations) ? body.abbreviations : [],
    steps: Array.isArray(body.steps) ? body.steps : [],
    published: body.published === undefined ? true : Boolean(body.published),
    sort_order: Number.isFinite(Number(body.sort_order)) ? Number(body.sort_order) : 10,
  };

  const { data, error } = await client
    .from("study_tutorials")
    .insert(payload)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await recordActivity(auth, "study", "Đăng bài hướng dẫn", `${code} — ${titleVi}`);
  return NextResponse.json({ tutorial: data }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireCrochetAdminAuth(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const client = createStudyAdminServerClient();
  if (!client) {
    return NextResponse.json(
      { error: "Thiếu khóa ghi máy chủ cho Study (STUDY_SUPABASE_SERVICE_ROLE_KEY)." },
      { status: 503 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const id = String(body.id ?? "").trim();
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (body.format !== undefined) {
    const f = String(body.format) as TutorialFormat;
    if (!VALID_FORMATS.has(f)) return NextResponse.json({ error: "Invalid format" }, { status: 400 });
    patch.format = f;
  }
  if (body.level !== undefined) {
    const l = String(body.level) as TutorialLevel;
    if (!VALID_LEVELS.has(l)) return NextResponse.json({ error: "Invalid level" }, { status: 400 });
    patch.level = l;
  }
  if (body.topic !== undefined) {
    const t = String(body.topic) as TutorialTopic;
    if (!VALID_TOPICS.has(t)) return NextResponse.json({ error: "Invalid topic" }, { status: 400 });
    patch.topic = t;
  }

  for (const field of [
    "slug",
    "code",
    "title_vi",
    "title_en",
    "summary_vi",
    "summary_en",
    "cover_image",
    "duration_or_read_vi",
    "duration_or_read_en",
    "published_at",
  ] as const) {
    if (body[field] !== undefined) patch[field] = String(body[field]).trim();
  }

  if (body.video_embed_url !== undefined) {
    patch.video_embed_url = body.video_embed_url ? String(body.video_embed_url).trim() : null;
  }
  if (body.materials_vi !== undefined) patch.materials_vi = normalizeLines(body.materials_vi);
  if (body.materials_en !== undefined) patch.materials_en = normalizeLines(body.materials_en);
  if (body.abbreviations !== undefined && Array.isArray(body.abbreviations)) {
    patch.abbreviations = body.abbreviations;
  }
  if (body.steps !== undefined && Array.isArray(body.steps)) {
    patch.steps = body.steps;
  }
  if (typeof body.published === "boolean") patch.published = body.published;
  if (body.sort_order !== undefined && Number.isFinite(Number(body.sort_order))) {
    patch.sort_order = Number(body.sort_order);
  }

  const { data, error } = await client
    .from("study_tutorials")
    .update(patch)
    .eq("id", id)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await recordActivity(auth, "study", "Cập nhật bài hướng dẫn", data?.code || id);
  return NextResponse.json({ tutorial: data });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireCrochetAdminAuth(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (auth.role !== "admin") {
    return NextResponse.json({ error: "Tài khoản Marketing không có quyền xóa vĩnh viễn bài học." }, { status: 403 });
  }

  const client = createStudyAdminServerClient();
  if (!client) {
    return NextResponse.json(
      { error: "Thiếu khóa ghi máy chủ cho Study (STUDY_SUPABASE_SERVICE_ROLE_KEY)." },
      { status: 503 }
    );
  }

  const id = req.nextUrl.searchParams.get("id")?.trim();
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const { error } = await client.from("study_tutorials").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await recordActivity(auth, "study", "Xóa bài hướng dẫn", id);
  return NextResponse.json({ deleted: id });
}
