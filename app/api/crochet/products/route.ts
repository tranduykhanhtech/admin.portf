import { NextRequest, NextResponse } from "next/server";
import { recordActivity, requireCrochetAdminAuth } from "@/lib/adminAuth";
import type { ProductCategory, ProductStatus } from "@/lib/types";

const VALID_CATEGORIES = new Set<ProductCategory>([
  "bags",
  "flowers",
  "amigurumi",
  "accessories",
  "custom",
]);
const VALID_STATUSES = new Set<ProductStatus>([
  "in_stock",
  "made_to_order",
  "custom_only",
  "sold_out",
]);

function normalizeColors(value: unknown): string[] {
  if (Array.isArray(value)) return value.map((c) => String(c).trim()).filter(Boolean);
  return String(value ?? "")
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean);
}

export async function GET(req: NextRequest) {
  const auth = await requireCrochetAdminAuth(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await auth.crochetClient
    .from("crochet_products")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(
    { products: data ?? [] },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  const auth = await requireCrochetAdminAuth(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const titleVi = String(body.title_vi ?? "").trim();
  const titleEn = String(body.title_en ?? titleVi).trim();
  const code = String(body.code ?? "").trim() || `PC-${Date.now().toString().slice(-4)}`;
  const category = String(body.category ?? "accessories") as ProductCategory;
  const status = String(body.status ?? "in_stock") as ProductStatus;

  if (!titleVi) return NextResponse.json({ error: "Tên tiếng Việt là bắt buộc" }, { status: 400 });
  if (!VALID_CATEGORIES.has(category)) return NextResponse.json({ error: "Invalid category" }, { status: 400 });
  if (!VALID_STATUSES.has(status)) return NextResponse.json({ error: "Invalid status" }, { status: 400 });

  const slug =
    String(body.slug ?? "").trim().toLowerCase() ||
    `${titleEn
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")}-${Date.now().toString(36).slice(-4)}`;

  const priceNum =
    body.price_vnd === null || body.price_vnd === "" || body.price_vnd === undefined
      ? null
      : Number(body.price_vnd);

  const payload = {
    slug,
    code,
    category,
    status,
    title_vi: titleVi,
    title_en: titleEn,
    summary_vi: String(body.summary_vi ?? "").trim(),
    summary_en: String(body.summary_en ?? body.summary_vi ?? "").trim(),
    description_vi: String(body.description_vi ?? body.summary_vi ?? "").trim(),
    description_en: String(body.description_en ?? body.summary_en ?? body.summary_vi ?? "").trim(),
    price_vnd: priceNum !== null && Number.isFinite(priceNum) ? priceNum : null,
    price_note_vi: body.price_note_vi ? String(body.price_note_vi).trim() : null,
    price_note_en: body.price_note_en ? String(body.price_note_en).trim() : null,
    image_url: String(body.image_url ?? "").trim() || "/images/product-tote.jpg",
    material_vi: String(body.material_vi ?? "Sợi cotton thủ công").trim(),
    material_en: String(body.material_en ?? "Handmade cotton yarn").trim(),
    size_vi: String(body.size_vi ?? "Theo mẫu").trim(),
    size_en: String(body.size_en ?? "Standard").trim(),
    lead_time_vi: String(body.lead_time_vi ?? "Có sẵn · Giao 1–2 ngày").trim(),
    lead_time_en: String(body.lead_time_en ?? "In stock · Ships in 1–2 days").trim(),
    colors: normalizeColors(body.colors),
    featured: Boolean(body.featured),
    sort_order: Number.isFinite(Number(body.sort_order)) ? Number(body.sort_order) : 10,
  };

  const { data, error } = await auth.crochetClient
    .from("crochet_products")
    .insert(payload)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await recordActivity(auth, "crochet", "Thêm sản phẩm", `${code} — ${titleVi}`);
  return NextResponse.json({ product: data }, { status: 201 });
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
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const patch: Record<string, unknown> = {};
  if (body.category !== undefined) {
    const category = String(body.category) as ProductCategory;
    if (!VALID_CATEGORIES.has(category)) return NextResponse.json({ error: "Invalid category" }, { status: 400 });
    patch.category = category;
  }
  if (body.status !== undefined) {
    const status = String(body.status) as ProductStatus;
    if (!VALID_STATUSES.has(status)) return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    patch.status = status;
  }

  for (const field of [
    "code",
    "slug",
    "title_vi",
    "title_en",
    "summary_vi",
    "summary_en",
    "description_vi",
    "description_en",
    "image_url",
    "material_vi",
    "material_en",
    "size_vi",
    "size_en",
    "lead_time_vi",
    "lead_time_en",
  ] as const) {
    if (body[field] !== undefined) patch[field] = String(body[field]).trim();
  }

  if (body.price_note_vi !== undefined) patch.price_note_vi = body.price_note_vi ? String(body.price_note_vi).trim() : null;
  if (body.price_note_en !== undefined) patch.price_note_en = body.price_note_en ? String(body.price_note_en).trim() : null;
  if (body.price_vnd !== undefined) {
    const n = body.price_vnd === null || body.price_vnd === "" ? null : Number(body.price_vnd);
    patch.price_vnd = n !== null && Number.isFinite(n) ? n : null;
  }
  if (body.colors !== undefined) patch.colors = normalizeColors(body.colors);
  if (typeof body.featured === "boolean") patch.featured = body.featured;
  if (body.sort_order !== undefined && Number.isFinite(Number(body.sort_order))) {
    patch.sort_order = Number(body.sort_order);
  }

  const { data, error } = await auth.crochetClient
    .from("crochet_products")
    .update(patch)
    .eq("id", id)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await recordActivity(auth, "crochet", "Cập nhật sản phẩm", data?.code || id);
  return NextResponse.json({ product: data });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireCrochetAdminAuth(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (auth.role !== "admin") {
    return NextResponse.json({ error: "Tài khoản Marketing không có quyền xóa vĩnh viễn sản phẩm." }, { status: 403 });
  }

  const id = req.nextUrl.searchParams.get("id")?.trim();
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const { error } = await auth.crochetClient.from("crochet_products").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await recordActivity(auth, "crochet", "Xóa sản phẩm", id);
  return NextResponse.json({ deleted: id });
}
