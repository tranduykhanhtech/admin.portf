"use client";

import { useState } from "react";
import { Plus, Trash2, Upload, X } from "lucide-react";
import {
  tutorialTopicLabels,
  type StudyTutorial,
  type TutorialAbbreviation,
  type TutorialFormat,
  type TutorialLevel,
  type TutorialStep,
  type TutorialTopic,
} from "@/lib/types";

const inputCls =
  "w-full rounded-xl border border-black/15 bg-[#f7f5ef] px-3.5 py-2 text-sm text-[#11110f] focus:border-[#1f6f66] focus:outline-none";

interface StudyTutorialModalProps {
  initial?: StudyTutorial | null;
  accessToken: string;
  onClose: () => void;
  onSaved: (message: string) => Promise<void>;
}

export function StudyTutorialModal({
  initial,
  accessToken,
  onClose,
  onSaved,
}: StudyTutorialModalProps) {
  const isEditing = Boolean(initial?.id);
  const [code, setCode] = useState(initial?.code ?? "ST-01");
  const [format, setFormat] = useState<TutorialFormat>(initial?.format ?? "photo");
  const [level, setLevel] = useState<TutorialLevel>(initial?.level ?? "beginner");
  const [topic, setTopic] = useState<TutorialTopic>(initial?.topic ?? "basics");
  const [published, setPublished] = useState(initial?.published ?? true);
  const [sortOrder, setSortOrder] = useState(String(initial?.sort_order ?? 10));

  const [titleVi, setTitleVi] = useState(initial?.title_vi ?? "");
  const [titleEn, setTitleEn] = useState(initial?.title_en ?? "");
  const [summaryVi, setSummaryVi] = useState(initial?.summary_vi ?? "");
  const [summaryEn, setSummaryEn] = useState(initial?.summary_en ?? "");
  const [durationVi, setDurationVi] = useState(initial?.duration_or_read_vi ?? "Bài ảnh · 5 phút đọc");
  const [durationEn, setDurationEn] = useState(initial?.duration_or_read_en ?? "Photo guide · 5 min read");
  const [coverImage, setCoverImage] = useState(initial?.cover_image ?? "");
  const [videoEmbedUrl, setVideoEmbedUrl] = useState(initial?.video_embed_url ?? "");
  const [materialsVi, setMaterialsVi] = useState((initial?.materials_vi ?? []).join("\n"));
  const [materialsEn, setMaterialsEn] = useState((initial?.materials_en ?? []).join("\n"));

  const [abbreviations, setAbbreviations] = useState<TutorialAbbreviation[]>(
    initial?.abbreviations ?? []
  );
  const [steps, setSteps] = useState<TutorialStep[]>(initial?.steps ?? []);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const uploadToStudy = async (file: File, onUrl: (url: string) => void) => {
    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/study/upload", {
        method: "POST",
        headers: { Authorization: `Bearer ${accessToken}` },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Chưa tải được ảnh.");
      onUrl(data.url);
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
      const res = await fetch("/api/study/tutorials", {
        method: isEditing ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          ...(isEditing ? { id: initial!.id } : {}),
          code,
          format,
          level,
          topic,
          published,
          sort_order: Number(sortOrder) || 10,
          title_vi: titleVi,
          title_en: titleEn || titleVi,
          summary_vi: summaryVi,
          summary_en: summaryEn || summaryVi,
          duration_or_read_vi: durationVi,
          duration_or_read_en: durationEn,
          cover_image: coverImage,
          video_embed_url: videoEmbedUrl || null,
          materials_vi: materialsVi,
          materials_en: materialsEn,
          abbreviations,
          steps,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Chưa lưu được bài hướng dẫn.");
      await onSaved(isEditing ? "Đã cập nhật bài hướng dẫn!" : "Đã đăng bài hướng dẫn mới!");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Chưa lưu được bài hướng dẫn.");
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
        className="modal-enter max-h-[92svh] w-full max-w-4xl overflow-y-auto rounded-[1.5rem] border border-black/10 bg-white p-6 shadow-2xl md:p-8"
      >
        <div className="flex items-center justify-between border-b border-black/10 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="size-2.5 rounded-full bg-[#1f6f66]" />
            <h2 className="text-lg font-semibold">
              {isEditing ? "Chỉnh sửa bài hướng dẫn Study" : "Thêm bài hướng dẫn Study"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid size-9 cursor-pointer place-items-center rounded-full border border-black/15 hover:bg-[#11110f] hover:text-white"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {/* Metadata */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block">
              <span className="text-xs font-medium text-[#5b5a54]">Mã bài</span>
              <input required value={code} onChange={(e) => setCode(e.target.value)} className={`mt-1 ${inputCls}`} />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-[#5b5a54]">Định dạng</span>
              <select value={format} onChange={(e) => setFormat(e.target.value as TutorialFormat)} className={`mt-1 ${inputCls}`}>
                <option value="photo">Bài ảnh</option>
                <option value="video">Video</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-medium text-[#5b5a54]">Cấp độ</span>
              <select value={level} onChange={(e) => setLevel(e.target.value as TutorialLevel)} className={`mt-1 ${inputCls}`}>
                <option value="beginner">Cơ bản</option>
                <option value="intermediate">Trung cấp</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-medium text-[#5b5a54]">Chủ đề</span>
              <select value={topic} onChange={(e) => setTopic(e.target.value as TutorialTopic)} className={`mt-1 ${inputCls}`}>
                {(Object.keys(tutorialTopicLabels) as TutorialTopic[]).map((tp) => (
                  <option key={tp} value={tp}>{tutorialTopicLabels[tp]}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-medium text-[#5b5a54]">Tiêu đề (VI) *</span>
              <input required value={titleVi} onChange={(e) => setTitleVi(e.target.value)} className={`mt-1 ${inputCls}`} />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-[#5b5a54]">Title (EN)</span>
              <input value={titleEn} onChange={(e) => setTitleEn(e.target.value)} className={`mt-1 ${inputCls}`} />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-[#5b5a54]">Tóm tắt (VI)</span>
              <textarea rows={2} value={summaryVi} onChange={(e) => setSummaryVi(e.target.value)} className={`mt-1 ${inputCls}`} />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-[#5b5a54]">Summary (EN)</span>
              <textarea rows={2} value={summaryEn} onChange={(e) => setSummaryEn(e.target.value)} className={`mt-1 ${inputCls}`} />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-[#5b5a54]">Thời lượng / đọc (VI)</span>
              <input value={durationVi} onChange={(e) => setDurationVi(e.target.value)} className={`mt-1 ${inputCls}`} />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-[#5b5a54]">Duration / read (EN)</span>
              <input value={durationEn} onChange={(e) => setDurationEn(e.target.value)} className={`mt-1 ${inputCls}`} />
            </label>
          </div>

          {/* Media */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <span className="text-xs font-medium text-[#5b5a54]">Ảnh bìa</span>
              <div className="mt-1 flex gap-2">
                <input value={coverImage} onChange={(e) => setCoverImage(e.target.value)} placeholder="https://..." className={`${inputCls} flex-1`} />
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-black/20 bg-[#e2ebe7] px-3 py-2 text-xs font-medium hover:bg-[#1f6f66] hover:text-white">
                  <Upload className="size-3.5" />
                  {uploading ? "..." : "Tải"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void uploadToStudy(f, setCoverImage);
                    }}
                  />
                </label>
              </div>
            </div>

            <label className="block">
              <span className="text-xs font-medium text-[#5b5a54]">Link Video Embed (YouTube)</span>
              <input
                value={videoEmbedUrl}
                onChange={(e) => setVideoEmbedUrl(e.target.value)}
                placeholder="https://www.youtube.com/embed/..."
                className={`mt-1 ${inputCls}`}
              />
            </label>
          </div>

          {/* Materials */}
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-medium text-[#5b5a54]">Vật liệu (VI — mỗi dòng 1 món)</span>
              <textarea rows={3} value={materialsVi} onChange={(e) => setMaterialsVi(e.target.value)} className={`mt-1 ${inputCls}`} />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-[#5b5a54]">Materials (EN — one per line)</span>
              <textarea rows={3} value={materialsEn} onChange={(e) => setMaterialsEn(e.target.value)} className={`mt-1 ${inputCls}`} />
            </label>
          </div>

          {/* Abbreviations */}
          <div className="rounded-2xl border border-black/10 bg-[#f4f7f5] p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#1f6f66]">
                Ký hiệu mũi móc ({abbreviations.length})
              </h3>
              <button
                type="button"
                onClick={() =>
                  setAbbreviations([...abbreviations, { code: "SC", meaning_vi: "", meaning_en: "" }])
                }
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#1f6f66] px-3 py-1 text-xs font-semibold text-[#1f6f66]"
              >
                <Plus className="size-3" /> Thêm ký hiệu
              </button>
            </div>
            <div className="mt-3 space-y-2">
              {abbreviations.map((abbr, idx) => (
                <div key={idx} className="grid gap-2 sm:grid-cols-[100px_1fr_1fr_auto]">
                  <input
                    value={abbr.code}
                    onChange={(e) => {
                      const next = [...abbreviations];
                      next[idx] = { ...next[idx], code: e.target.value };
                      setAbbreviations(next);
                    }}
                    placeholder="SC"
                    className="rounded-lg border border-black/15 bg-white px-2.5 py-1.5 font-mono text-xs"
                  />
                  <input
                    value={abbr.meaning_vi}
                    onChange={(e) => {
                      const next = [...abbreviations];
                      next[idx] = { ...next[idx], meaning_vi: e.target.value };
                      setAbbreviations(next);
                    }}
                    placeholder="Nghĩa VI"
                    className="rounded-lg border border-black/15 bg-white px-2.5 py-1.5 text-xs"
                  />
                  <input
                    value={abbr.meaning_en}
                    onChange={(e) => {
                      const next = [...abbreviations];
                      next[idx] = { ...next[idx], meaning_en: e.target.value };
                      setAbbreviations(next);
                    }}
                    placeholder="Meaning EN"
                    className="rounded-lg border border-black/15 bg-white px-2.5 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setAbbreviations(abbreviations.filter((_, i) => i !== idx))}
                    className="grid size-8 cursor-pointer place-items-center rounded-lg border border-black/10 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Steps */}
          <div className="rounded-2xl border border-black/10 bg-[#f4f7f5] p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#1f6f66]">
                Các bước hướng dẫn ({steps.length})
              </h3>
              <button
                type="button"
                onClick={() =>
                  setSteps([
                    ...steps,
                    {
                      number: String(steps.length + 1).padStart(2, "0"),
                      title_vi: "",
                      title_en: "",
                      body_vi: "",
                      body_en: "",
                      image: "",
                      tip_vi: "",
                      tip_en: "",
                    },
                  ])
                }
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#1f6f66] px-3 py-1 text-xs font-semibold text-[#1f6f66]"
              >
                <Plus className="size-3" /> Thêm bước
              </button>
            </div>
            <div className="mt-3 space-y-3">
              {steps.map((step, idx) => (
                <div key={idx} className="space-y-2.5 rounded-xl border border-black/10 bg-white p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#1f6f66]">Bước {step.number}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setSteps(
                          steps
                            .filter((_, i) => i !== idx)
                            .map((s, i) => ({ ...s, number: String(i + 1).padStart(2, "0") }))
                        )
                      }
                      className="cursor-pointer text-xs text-red-600 hover:underline"
                    >
                      Xóa bước
                    </button>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      value={step.title_vi}
                      onChange={(e) => {
                        const next = [...steps];
                        next[idx] = { ...next[idx], title_vi: e.target.value };
                        setSteps(next);
                      }}
                      placeholder="Tiêu đề bước (VI)"
                      className="rounded-lg border border-black/15 bg-[#f7f5ef] px-3 py-1.5 text-xs"
                    />
                    <input
                      value={step.title_en}
                      onChange={(e) => {
                        const next = [...steps];
                        next[idx] = { ...next[idx], title_en: e.target.value };
                        setSteps(next);
                      }}
                      placeholder="Step title (EN)"
                      className="rounded-lg border border-black/15 bg-[#f7f5ef] px-3 py-1.5 text-xs"
                    />
                    <textarea
                      rows={2}
                      value={step.body_vi}
                      onChange={(e) => {
                        const next = [...steps];
                        next[idx] = { ...next[idx], body_vi: e.target.value };
                        setSteps(next);
                      }}
                      placeholder="Nội dung chi tiết (VI)"
                      className="rounded-lg border border-black/15 bg-[#f7f5ef] px-3 py-1.5 text-xs"
                    />
                    <textarea
                      rows={2}
                      value={step.body_en}
                      onChange={(e) => {
                        const next = [...steps];
                        next[idx] = { ...next[idx], body_en: e.target.value };
                        setSteps(next);
                      }}
                      placeholder="Details (EN)"
                      className="rounded-lg border border-black/15 bg-[#f7f5ef] px-3 py-1.5 text-xs"
                    />
                    <input
                      value={step.tip_vi ?? ""}
                      onChange={(e) => {
                        const next = [...steps];
                        next[idx] = { ...next[idx], tip_vi: e.target.value };
                        setSteps(next);
                      }}
                      placeholder="Mẹo nhỏ (VI)"
                      className="rounded-lg border border-black/15 bg-[#f7f5ef] px-3 py-1.5 text-xs"
                    />
                    <input
                      value={step.tip_en ?? ""}
                      onChange={(e) => {
                        const next = [...steps];
                        next[idx] = { ...next[idx], tip_en: e.target.value };
                        setSteps(next);
                      }}
                      placeholder="Tip (EN)"
                      className="rounded-lg border border-black/15 bg-[#f7f5ef] px-3 py-1.5 text-xs"
                    />
                  </div>
                  <div className="flex gap-2">
                    <input
                      value={step.image ?? ""}
                      onChange={(e) => {
                        const next = [...steps];
                        next[idx] = { ...next[idx], image: e.target.value };
                        setSteps(next);
                      }}
                      placeholder="Ảnh minh họa bước (URL)"
                      className="flex-1 rounded-lg border border-black/15 bg-[#f7f5ef] px-3 py-1.5 text-xs"
                    />
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-black/15 bg-[#e2ebe7] px-3 py-1.5 text-xs font-medium">
                      <Upload className="size-3" /> Tải
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            void uploadToStudy(f, (url) => {
                              setSteps((prev) =>
                                prev.map((it, i) => (i === idx ? { ...it, image: url } : it))
                              );
                            });
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                className="size-4 accent-[#1f6f66]"
              />
              Xuất bản công khai trên study.portf.io.vn
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium">
              <span>Thứ tự:</span>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="w-20 rounded-lg border border-black/15 bg-[#f7f5ef] px-2.5 py-1 text-xs"
              />
            </label>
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
            className="cursor-pointer rounded-full bg-[#1f6f66] px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-[#132321] disabled:opacity-60"
          >
            {saving ? "Đang lưu..." : isEditing ? "Cập nhật bài" : "Đăng bài"}
          </button>
        </div>
      </form>
    </div>
  );
}
