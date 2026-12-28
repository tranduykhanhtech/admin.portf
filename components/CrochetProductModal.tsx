"use client";

import { useState } from "react";
import { Upload, X } from "lucide-react";
import { getCrochetBrowserClient } from "@/lib/supabaseDual";
import {
  productCategoryLabels,
  productStatusLabels,
  type CrochetProduct,
  type ProductCategory,
  type ProductStatus,
} from "@/lib/types";

const inputCls =
  "w-full rounded-xl border border-black/15 bg-[#f7f5ef] px-3.5 py-2 text-sm text-[#11110f] focus:border-[#11110f] focus:outline-none";

interface CrochetProductModalProps {
  initial?: CrochetProduct | null;
  accessToken: string;
  onClose: () => void;
  onSaved: (message: string) => Promise<void>;
}

export function CrochetProductModal({
  initial,
  accessToken,
  onClose,
  onSaved,
}: CrochetProductModalProps) {
  const isEditing = Boolean(initial?.id);
  const [code, setCode] = useState(initial?.code ?? "PC-NEW-01");
  const [category, setCategory] = useState<ProductCategory>(initial?.category ?? "bags");
  const [status, setStatus] = useState<ProductStatus>(initial?.status ?? "in_stock");
  const [titleVi, setTitleVi] = useState(initial?.title_vi ?? "");
  const [titleEn, setTitleEn] = useState(initial?.title_en ?? "");
  const [summaryVi, setSummaryVi] = useState(initial?.summary_vi ?? "");
  const [summaryEn, setSummaryEn] = useState(initial?.summary_en ?? "");
  const [descriptionVi, setDescriptionVi] = useState(initial?.description_vi ?? "");
  const [descriptionEn, setDescriptionEn] = useState(initial?.description_en ?? "");
  const [priceVnd, setPriceVnd] = useState(initial?.price_vnd ? String(initial.price_vnd) : "");
  const [priceNoteVi, setPriceNoteVi] = useState(initial?.price_note_vi ?? "");
  const [priceNoteEn, setPriceNoteEn] = useState(initial?.price_note_en ?? "");
  const [materialVi, setMaterialVi] = useState(initial?.material_vi ?? "Sợi cotton thủ công");
  const [materialEn, setMaterialEn] = useState(initial?.material_en ?? "Handmade cotton yarn");
  const [sizeVi, setSizeVi] = useState(initial?.size_vi ?? "Theo mẫu");
  const [sizeEn, setSizeEn] = useState(initial?.size_en ?? "Standard");
  const [leadTimeVi, setLeadTimeVi] = useState(initial?.lead_time_vi ?? "Có sẵn · Giao 1–2 ngày");
  const [leadTimeEn, setLeadTimeEn] = useState(initial?.lead_time_en ?? "In stock · Ships in 1–2 days");
  const [colors, setColors] = useState(initial?.colors.join(", ") ?? "Kem, Xanh sage");
  const [imageUrl, setImageUrl] = useState(initial?.image_url ?? "");
  const [sortOrder, setSortOrder] = useState(String(initial?.sort_order ?? 10));
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (file: File) => {
    const client = getCrochetBrowserClient();
    if (!client) return;
    setUploading(true);
    setError(null);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const filePath = `products/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error: upErr } = await client.storage
        .from("crochet-media")
        .upload(filePath, file, { upsert: true });
      if (upErr) throw upErr;
      const { data } = client.storage.from("crochet-media").getPublicUrl(filePath);
      setImageUrl(data.publicUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Chưa tải được ảnh.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const res = await fetch("/api/crochet/products", {
        method: isEditing ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          ...(isEditing ? { id: initial!.id } : {}),
          code,
          category,
          status,
          title_vi: titleVi,
          title_en: titleEn || titleVi,
          summary_vi: summaryVi,
          summary_en: summaryEn || summaryVi,
          description_vi: descriptionVi || summaryVi,
          description_en: descriptionEn || summaryEn || summaryVi,
          price_vnd: priceVnd ? Number(priceVnd) : null,
          price_note_vi: priceNoteVi || null,
          price_note_en: priceNoteEn || null,
          material_vi: materialVi,
          material_en: materialEn,
          size_vi: sizeVi,
          size_en: sizeEn,
          lead_time_vi: leadTimeVi,
          lead_time_en: leadTimeEn,
          colors,
          image_url: imageUrl,
          sort_order: Number(sortOrder) || 10,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Chưa lưu được sản phẩm.");
      await onSaved(isEditing ? "Đã cập nhật sản phẩm!" : "Đã thêm sản phẩm mới!");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Chưa lưu được sản phẩm.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="modal-enter max-h-[92svh] w-full max-w-3xl overflow-y-auto rounded-[1.5rem] border border-black/10 bg-white p-6 shadow-2xl md:p-8"
      >
        <div className="flex items-center justify-between border-b border-black/10 pb-4">
          <h2 className="text-lg font-semibold">
            {isEditing ? "Chỉnh sửa sản phẩm Crochet" : "Thêm sản phẩm Crochet"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="grid size-9 cursor-pointer place-items-center rounded-full border border-black/15 hover:bg-[#11110f] hover:text-white"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="block">
            <span className="text-xs font-medium text-[#5b5a54]">Mã mẫu</span>
            <input required value={code} onChange={(e) => setCode(e.target.value)} className={`mt-1 ${inputCls}`} />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-[#5b5a54]">Danh mục</span>
            <select value={category} onChange={(e) => setCategory(e.target.value as ProductCategory)} className={`mt-1 ${inputCls}`}>
              {(Object.keys(productCategoryLabels) as ProductCategory[]).map((cat) => (
                <option key={cat} value={cat}>{productCategoryLabels[cat]}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-medium text-[#5b5a54]">Trạng thái</span>
            <select value={status} onChange={(e) => setStatus(e.target.value as ProductStatus)} className={`mt-1 ${inputCls}`}>
              {(Object.keys(productStatusLabels) as ProductStatus[]).map((st) => (
                <option key={st} value={st}>{productStatusLabels[st]}</option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-xs font-medium text-[#5b5a54]">Tên (VI) *</span>
            <input required value={titleVi} onChange={(e) => setTitleVi(e.target.value)} className={`mt-1 ${inputCls}`} />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-[#5b5a54]">Title (EN)</span>
            <input value={titleEn} onChange={(e) => setTitleEn(e.target.value)} className={`mt-1 ${inputCls}`} />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-[#5b5a54]">Giá (VND)</span>
            <input type="number" min="0" value={priceVnd} onChange={(e) => setPriceVnd(e.target.value)} className={`mt-1 ${inputCls}`} />
          </label>

          <label className="block">
            <span className="text-xs font-medium text-[#5b5a54]">Ghi chú giá (VI)</span>
            <input value={priceNoteVi} onChange={(e) => setPriceNoteVi(e.target.value)} className={`mt-1 ${inputCls}`} />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-[#5b5a54]">Price note (EN)</span>
            <input value={priceNoteEn} onChange={(e) => setPriceNoteEn(e.target.value)} className={`mt-1 ${inputCls}`} />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-[#5b5a54]">Thứ tự hiển thị</span>
            <input type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} className={`mt-1 ${inputCls}`} />
          </label>

          <label className="block sm:col-span-2 lg:col-span-3">
            <span className="text-xs font-medium text-[#5b5a54]">Tóm tắt ngắn (VI)</span>
            <input value={summaryVi} onChange={(e) => setSummaryVi(e.target.value)} className={`mt-1 ${inputCls}`} />
          </label>
          <label className="block sm:col-span-2 lg:col-span-3">
            <span className="text-xs font-medium text-[#5b5a54]">Short summary (EN)</span>
            <input value={summaryEn} onChange={(e) => setSummaryEn(e.target.value)} className={`mt-1 ${inputCls}`} />
          </label>
          <label className="block sm:col-span-2 lg:col-span-3">
            <span className="text-xs font-medium text-[#5b5a54]">Mô tả chi tiết (VI)</span>
            <textarea rows={2} value={descriptionVi} onChange={(e) => setDescriptionVi(e.target.value)} className={`mt-1 ${inputCls}`} />
          </label>
          <label className="block sm:col-span-2 lg:col-span-3">
            <span className="text-xs font-medium text-[#5b5a54]">Full description (EN)</span>
            <textarea rows={2} value={descriptionEn} onChange={(e) => setDescriptionEn(e.target.value)} className={`mt-1 ${inputCls}`} />
          </label>

          <label className="block">
            <span className="text-xs font-medium text-[#5b5a54]">Chất liệu (VI)</span>
            <input value={materialVi} onChange={(e) => setMaterialVi(e.target.value)} className={`mt-1 ${inputCls}`} />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-[#5b5a54]">Material (EN)</span>
            <input value={materialEn} onChange={(e) => setMaterialEn(e.target.value)} className={`mt-1 ${inputCls}`} />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-[#5b5a54]">Màu sắc (cách nhau dấu phẩy)</span>
            <input value={colors} onChange={(e) => setColors(e.target.value)} className={`mt-1 ${inputCls}`} />
          </label>

          <label className="block">
            <span className="text-xs font-medium text-[#5b5a54]">Kích thước (VI)</span>
            <input value={sizeVi} onChange={(e) => setSizeVi(e.target.value)} className={`mt-1 ${inputCls}`} />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-[#5b5a54]">Size (EN)</span>
            <input value={sizeEn} onChange={(e) => setSizeEn(e.target.value)} className={`mt-1 ${inputCls}`} />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-[#5b5a54]">Thời gian (VI)</span>
            <input value={leadTimeVi} onChange={(e) => setLeadTimeVi(e.target.value)} className={`mt-1 ${inputCls}`} />
          </label>
          <label className="block sm:col-span-2 lg:col-span-3">
            <span className="text-xs font-medium text-[#5b5a54]">Lead time (EN)</span>
            <input value={leadTimeEn} onChange={(e) => setLeadTimeEn(e.target.value)} className={`mt-1 ${inputCls}`} />
          </label>

          <div className="sm:col-span-2 lg:col-span-3">
            <span className="text-xs font-medium text-[#5b5a54]">Ảnh sản phẩm</span>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..." className={`${inputCls} min-w-[220px] flex-1`} />
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-black/20 bg-[#e9e4d8] px-4 py-2 text-xs font-medium hover:bg-[#11110f] hover:text-white">
                <Upload className="size-3.5" />
                {uploading ? "Đang tải..." : "Tải ảnh lên"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void handleUpload(file);
                  }}
                />
              </label>
            </div>
          </div>
        </div>

        {error && (
          <p className="mt-4 rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-xs text-red-700">
            {error}
          </p>
        )}

        <div className="mt-6 flex items-center justify-end gap-3 border-t border-black/10 pt-5">
          <button type="button" onClick={onClose} className="cursor-pointer rounded-full border border-black/15 px-5 py-2.5 text-xs font-medium">
            Hủy
          </button>
          <button
            type="submit"
            disabled={saving}
            className="primary-cta cursor-pointer rounded-full border border-[#11110f] bg-[#11110f] px-6 py-2.5 text-xs font-semibold text-white disabled:opacity-60"
          >
            {saving ? "Đang lưu..." : isEditing ? "Cập nhật" : "Thêm sản phẩm"}
          </button>
        </div>
      </form>
    </div>
  );
}
