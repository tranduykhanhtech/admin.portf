"use client";

import { useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import {
  AlertCircle,
  BarChart3,
  BookOpen,
  BookmarkCheck,
  Check,
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  HelpCircle,
  History,
  Images,
  LayoutDashboard,
  LayoutGrid,
  Lock,
  LogOut,
  Megaphone,
  Menu,
  Package,
  PanelBottom,
  Phone,
  PlayCircle,
  Plus,
  RefreshCw,
  Route,
  Save,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import { getCrochetBrowserClient } from "@/lib/supabaseDual";
import {
  defaultCrochetSettings,
  defaultStudySettings,
  productCategoryLabels,
  productStatusLabels,
  tutorialTopicLabels,
  type AnnouncementConfig,
  type CareItem,
  type CrochetProduct,
  type CrochetSampleRequest,
  type CrochetSiteSettings,
  type LocalizedText,
  type MaintenanceConfig,
  type ProductStatus,
  type SeoConfig,
  type SiteMetric,
  type StudyPathStep,
  type StudySiteSettings,
  type StudyTutorial,
} from "@/lib/types";
import { CrochetProductModal } from "./CrochetProductModal";
import { StudyTutorialModal } from "./StudyTutorialModal";

type EditLang = "vi" | "en";
type SiteScope = "crochet" | "study";
type AdminRole = "admin" | "marketing";

interface MediaItem {
  name: string;
  path: string;
  url: string;
  size: number;
  created_at: string;
}

interface RoleEntry {
  user_id: string;
  email: string;
  role: AdminRole;
  created_at?: string;
}

interface ActivityLogItem {
  id: string;
  actor_email: string;
  actor_role: string;
  site: "crochet" | "study" | "system" | string;
  action: string;
  target: string;
  created_at: string;
}

type AdminTab =
  | "dashboard"
  | "maintenance"
  | "media"
  | "activity"
  | "access"
  | "crochet_products"
  | "crochet_samples"
  | "crochet_announcement"
  | "crochet_seo"
  | "crochet_hero"
  | "crochet_overview"
  | "crochet_collection_header"
  | "crochet_about"
  | "crochet_care"
  | "crochet_contact"
  | "crochet_footer"
  | "study_tutorials"
  | "study_announcement"
  | "study_seo"
  | "study_hero"
  | "study_overview"
  | "study_library_header"
  | "study_path"
  | "study_about"
  | "study_faq"
  | "study_contact"
  | "study_footer";

interface NavItem {
  id: AdminTab;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}

const inputCls =
  "w-full rounded-lg border border-[#e2e0da] bg-white px-3.5 py-2 text-sm text-[#18181b] shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition placeholder:text-zinc-400 focus:border-[#18181b] focus:outline-none focus:ring-2 focus:ring-zinc-900/5";

function formatVnd(amount: number): string {
  return new Intl.NumberFormat("vi-VN").format(amount) + "₫";
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDateTime(iso: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function AnnouncementEditor({
  brandName,
  accentColor,
  value,
  lang,
  onChange,
}: {
  brandName: string;
  accentColor: string;
  value: AnnouncementConfig;
  lang: EditLang;
  onChange: (next: AnnouncementConfig) => void;
}) {
  const previewText = (lang === "vi" ? value.text.vi : value.text.en) || "Nội dung thông báo sẽ hiển thị ở đây...";
  const previewCta = lang === "vi" ? value.ctaLabel.vi : value.ctaLabel.en;

  return (
    <div className="space-y-6">
      {/* Live Preview */}
      <section className="overflow-hidden rounded-2xl border border-[#e7e5e0] bg-white">
        <div className="flex items-center justify-between border-b border-[#e7e5e0] px-6 py-3.5">
          <p className="text-xs font-medium text-[#71717a]">Xem trước thanh thông báo ({brandName})</p>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[0.65rem] font-semibold ${
              value.enabled ? "bg-emerald-50 text-emerald-700" : "bg-zinc-100 text-zinc-500"
            }`}
          >
            {value.enabled ? "Đang bật" : "Đang ẩn"}
          </span>
        </div>
        <div
          className={`flex flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-2.5 text-center text-xs text-white transition ${
            value.enabled ? "opacity-100" : "opacity-45"
          }`}
          style={{ backgroundColor: accentColor }}
        >
          <span>{previewText}</span>
          {previewCta && (
            <span className="font-semibold underline underline-offset-2">{previewCta} →</span>
          )}
        </div>
      </section>

      <section className="divide-y divide-[#f0eee9] rounded-2xl border border-[#e7e5e0] bg-white px-6">
        <SettingRow label="Hiển thị thanh thông báo" hint="Ghim phía trên thanh điều hướng của trang.">
          <button
            type="button"
            role="switch"
            aria-checked={value.enabled}
            onClick={() => onChange({ ...value, enabled: !value.enabled })}
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition ${
              value.enabled ? "bg-[#18181b]" : "bg-zinc-200"
            }`}
          >
            <span
              className={`inline-block size-5 transform rounded-full bg-white shadow transition ${
                value.enabled ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </SettingRow>
        <TextRow
          label="Nội dung thông báo"
          value={value.text}
          lang={lang}
          onChange={(text) => onChange({ ...value, text })}
        />
        <TextRow
          label="Chữ trên nút / link"
          hint="Để trống nếu không cần nút"
          value={value.ctaLabel}
          lang={lang}
          onChange={(ctaLabel) => onChange({ ...value, ctaLabel })}
        />
        <SettingRow label="Đường dẫn (URL / Anchor)" hint="VD: #collection, #tutorials hoặc https://...">
          <input
            value={value.href}
            onChange={(e) => onChange({ ...value, href: e.target.value })}
            placeholder="#collection"
            className={inputCls}
          />
        </SettingRow>
      </section>
    </div>
  );
}

function SeoEditor({
  domain,
  value,
  lang,
  uploading,
  onChange,
  onUpload,
}: {
  domain: string;
  value: SeoConfig;
  lang: EditLang;
  uploading: boolean;
  onChange: (next: SeoConfig) => void;
  onUpload: (file: File) => void;
}) {
  const previewTitle = (lang === "vi" ? value.title.vi : value.title.en) || domain;
  const previewDesc = (lang === "vi" ? value.description.vi : value.description.en) || "Chưa có mô tả SEO.";

  return (
    <div className="space-y-6">
      {/* Live Social Share Card Preview */}
      <section className="rounded-2xl border border-[#e7e5e0] bg-white p-6">
        <p className="mb-4 text-xs font-medium text-[#71717a]">Xem trước khi chia sẻ link (Facebook / Discord / Zalo / X)</p>
        <div className="mx-auto max-w-md overflow-hidden rounded-xl border border-[#e2e0da] bg-[#f8f8f6]">
          <div className="aspect-[1.91/1] w-full overflow-hidden bg-[#eceae4]">
            {value.ogImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={value.ogImage} alt="OG preview" className="h-full w-full object-cover" />
            ) : (
              <div className="grid h-full w-full place-items-center text-xs text-[#71717a]">
                Chưa chọn ảnh chia sẻ (1200×630)
              </div>
            )}
          </div>
          <div className="space-y-1 border-t border-[#e2e0da] bg-white px-4 py-3">
            <p className="font-mono text-[0.65rem] uppercase tracking-wider text-[#71717a]">{domain}</p>
            <p className="line-clamp-1 text-sm font-semibold text-[#18181b]">{previewTitle}</p>
            <p className="line-clamp-2 text-xs leading-5 text-[#52525b]">{previewDesc}</p>
          </div>
        </div>
      </section>

      <section className="divide-y divide-[#f0eee9] rounded-2xl border border-[#e7e5e0] bg-white px-6">
        <TextRow
          label="Tiêu đề SEO (Title)"
          hint="Khuyến nghị dưới 60 ký tự"
          value={value.title}
          lang={lang}
          onChange={(title) => onChange({ ...value, title })}
        />
        <TextRow
          label="Mô tả (Description)"
          hint="Khuyến nghị 120–160 ký tự"
          value={value.description}
          lang={lang}
          multiline
          onChange={(description) => onChange({ ...value, description })}
        />
        <SettingRow label="Ảnh chia sẻ (OG Image)" hint="Tỷ lệ đẹp nhất: 1200×630px">
          <ImageField
            value={value.ogImage}
            uploading={uploading}
            onChange={(ogImage) => onChange({ ...value, ogImage })}
            onUpload={onUpload}
          />
        </SettingRow>
      </section>
    </div>
  );
}

function SettingRow({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-2 py-5 sm:grid-cols-[200px_1fr] sm:items-start sm:gap-8">
      <div className="sm:pt-1.5">
        <p className="text-[0.82rem] font-medium text-[#18181b]">{label}</p>
        {hint && <p className="mt-0.5 text-xs leading-5 text-[#71717a]">{hint}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

function TextRow({
  label,
  hint,
  value,
  lang,
  multiline,
  onChange,
}: {
  label: string;
  hint?: string;
  value: LocalizedText;
  lang: EditLang;
  multiline?: boolean;
  onChange: (next: LocalizedText) => void;
}) {
  const currentVal = lang === "vi" ? value.vi : value.en;
  const update = (v: string) =>
    onChange(lang === "vi" ? { ...value, vi: v } : { ...value, en: v });

  return (
    <SettingRow label={label} hint={hint}>
      {multiline ? (
        <textarea
          rows={3}
          value={currentVal}
          onChange={(e) => update(e.target.value)}
          placeholder={lang === "vi" ? "Nhập nội dung tiếng Việt..." : "Enter English copy..."}
          className={inputCls}
        />
      ) : (
        <input
          type="text"
          value={currentVal}
          onChange={(e) => update(e.target.value)}
          placeholder={lang === "vi" ? "Nhập nội dung tiếng Việt..." : "Enter English copy..."}
          className={inputCls}
        />
      )}
    </SettingRow>
  );
}

function LangSwitcher({
  lang,
  onChange,
}: {
  lang: EditLang;
  onChange: (next: EditLang) => void;
}) {
  return (
    <div className="inline-flex rounded-lg border border-[#e2e0da] bg-[#f2f1ed] p-0.5 text-xs font-medium">
      <button
        type="button"
        onClick={() => onChange("vi")}
        className={`cursor-pointer rounded-md px-3 py-1 transition ${
          lang === "vi" ? "bg-white text-[#18181b] shadow-sm" : "text-[#71717a] hover:text-[#18181b]"
        }`}
      >
        Tiếng Việt
      </button>
      <button
        type="button"
        onClick={() => onChange("en")}
        className={`cursor-pointer rounded-md px-3 py-1 transition ${
          lang === "en" ? "bg-white text-[#18181b] shadow-sm" : "text-[#71717a] hover:text-[#18181b]"
        }`}
      >
        English
      </button>
    </div>
  );
}

function ImageField({
  value,
  uploading,
  onChange,
  onUpload,
}: {
  value: string;
  uploading: boolean;
  onChange: (url: string) => void;
  onUpload: (file: File) => void;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg border border-[#e2e0da] bg-[#f2f1ed]">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="Preview" className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full w-full place-items-center text-[0.65rem] text-zinc-400">
            No image
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2">
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://... hoặc /images/..."
          className={inputCls}
        />
        <label className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-lg border border-[#e2e0da] bg-white px-3.5 py-1.5 text-xs font-medium text-[#18181b] transition hover:bg-[#f2f1ed]">
          <Upload className="size-3.5" />
          {uploading ? "Đang tải ảnh lên..." : "Tải ảnh từ máy"}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onUpload(f);
            }}
          />
        </label>
      </div>
    </div>
  );
}

function MetricsList({
  metrics,
  lang,
  onChange,
}: {
  metrics: SiteMetric[];
  lang: EditLang;
  onChange: (next: SiteMetric[]) => void;
}) {
  return (
    <div className="grid gap-3 py-5 sm:grid-cols-2">
      {metrics.map((m, idx) => (
        <div key={idx} className="space-y-2.5 rounded-xl border border-[#e7e5e0] bg-[#fafaf8] p-4">
          <p className="font-mono text-[0.65rem] font-medium uppercase tracking-wider text-[#71717a]">
            Chỉ số {idx + 1}
          </p>
          <input
            value={m.value}
            onChange={(e) => {
              const next = [...metrics];
              next[idx] = { ...next[idx], value: e.target.value };
              onChange(next);
            }}
            className={`${inputCls} font-semibold`}
            placeholder="100%"
          />
          <input
            value={lang === "vi" ? m.label_vi : m.label_en}
            onChange={(e) => {
              const next = [...metrics];
              next[idx] =
                lang === "vi"
                  ? { ...next[idx], label_vi: e.target.value }
                  : { ...next[idx], label_en: e.target.value };
              onChange(next);
            }}
            className={inputCls}
            placeholder={lang === "vi" ? "Nhãn mô tả (VI)" : "Description label (EN)"}
          />
        </div>
      ))}
    </div>
  );
}

function FaqEditor({
  items,
  lang,
  onChange,
}: {
  items: CareItem[];
  lang: EditLang;
  onChange: (next: CareItem[]) => void;
}) {
  return (
    <div className="space-y-4 py-5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-[#71717a]">
          {items.length} câu hỏi · đang sửa bản {lang === "vi" ? "Tiếng Việt" : "English"}
        </p>
        <button
          type="button"
          onClick={() =>
            onChange([
              ...items,
              {
                number: String(items.length + 1).padStart(2, "0"),
                title_vi: "Câu hỏi mới",
                title_en: "New question",
                summary_vi: "",
                summary_en: "",
                detail_vi: "",
                detail_en: "",
              },
            ])
          }
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#e2e0da] bg-white px-3 py-1.5 text-xs font-medium text-[#18181b] transition hover:bg-[#f2f1ed]"
        >
          <Plus className="size-3.5" /> Thêm câu hỏi
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#d8d5ce] py-10 text-center text-xs text-[#71717a]">
          Chưa có câu hỏi nào.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => (
            <div key={idx} className="space-y-3 rounded-xl border border-[#e7e5e0] bg-[#fafaf8] p-4">
              <div className="flex items-center justify-between">
                <span className="rounded-md bg-white px-2 py-0.5 font-mono text-[0.68rem] font-semibold text-[#52525b] border border-[#e7e5e0]">
                  {item.number}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onChange(
                      items
                        .filter((_, i) => i !== idx)
                        .map((it, i) => ({ ...it, number: String(i + 1).padStart(2, "0") }))
                    )
                  }
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700"
                >
                  <Trash2 className="size-3" /> Xóa
                </button>
              </div>
              <input
                value={lang === "vi" ? item.title_vi : item.title_en}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] =
                    lang === "vi"
                      ? { ...next[idx], title_vi: e.target.value }
                      : { ...next[idx], title_en: e.target.value };
                  onChange(next);
                }}
                placeholder={lang === "vi" ? "Câu hỏi (VI)" : "Question (EN)"}
                className={`${inputCls} font-medium`}
              />
              <input
                value={lang === "vi" ? item.summary_vi : item.summary_en}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] =
                    lang === "vi"
                      ? { ...next[idx], summary_vi: e.target.value }
                      : { ...next[idx], summary_en: e.target.value };
                  onChange(next);
                }}
                placeholder={lang === "vi" ? "Tóm tắt ngắn (VI)" : "Short summary (EN)"}
                className={inputCls}
              />
              <textarea
                rows={2}
                value={lang === "vi" ? item.detail_vi : item.detail_en}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] =
                    lang === "vi"
                      ? { ...next[idx], detail_vi: e.target.value }
                      : { ...next[idx], detail_en: e.target.value };
                  onChange(next);
                }}
                placeholder={lang === "vi" ? "Nội dung giải đáp chi tiết (VI)" : "Full answer (EN)"}
                className={inputCls}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function MaintenanceCard({
  name,
  domain,
  color,
  value,
  lang,
  saving,
  onChange,
  onSave,
}: {
  name: string;
  domain: string;
  color: string;
  value: MaintenanceConfig;
  lang: EditLang;
  saving: boolean;
  onChange: (next: MaintenanceConfig) => void;
  onSave: () => void;
}) {
  return (
    <section className="rounded-2xl border border-[#e7e5e0] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e7e5e0] px-6 py-5">
        <div className="flex items-center gap-3">
          <span className="size-3 rounded-full" style={{ backgroundColor: color }} />
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-[#18181b]">{name}</h2>
              <span
                className={`rounded-full px-2 py-0.5 text-[0.65rem] font-semibold ${
                  value.enabled
                    ? "bg-amber-100 text-amber-800"
                    : "bg-emerald-50 text-emerald-700"
                }`}
              >
                {value.enabled ? "Bảo trì" : "Đang Live"}
              </span>
            </div>
            <p className="text-xs text-[#71717a]">{domain}</p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={value.enabled}
          onClick={() => onChange({ ...value, enabled: !value.enabled })}
          className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition ${
            value.enabled ? "bg-amber-500" : "bg-zinc-200"
          }`}
        >
          <span
            className={`inline-block size-5 transform rounded-full bg-white shadow transition ${
              value.enabled ? "translate-x-6" : "translate-x-1"
            }`}
          />
        </button>
      </div>

      <div className="divide-y divide-[#f0eee9] px-6">
        <TextRow
          label="Tiêu đề"
          value={value.title}
          lang={lang}
          onChange={(title) => onChange({ ...value, title })}
        />
        <TextRow
          label="Thông báo gửi khách"
          value={value.message}
          lang={lang}
          multiline
          onChange={(message) => onChange({ ...value, message })}
        />
        <TextRow
          label="Dự kiến quay lại"
          value={value.eta}
          lang={lang}
          onChange={(eta) => onChange({ ...value, eta })}
        />
      </div>

      <div className="flex justify-end border-t border-[#e7e5e0] bg-[#fafaf8] px-6 py-4 rounded-b-2xl">
        <button
          type="button"
          disabled={saving}
          onClick={onSave}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#18181b] px-4 py-2 text-xs font-medium text-white transition hover:bg-zinc-800 disabled:opacity-60"
        >
          <Save className="size-3.5" />
          {saving ? "Đang lưu..." : `Lưu ${name}`}
        </button>
      </div>
    </section>
  );
}

export function AdminHub() {
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [siteScope, setSiteScope] = useState<SiteScope>("crochet");
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [editLang, setEditLang] = useState<EditLang>("vi");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notice, setNotice] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Crochet state
  const [crochetSettings, setCrochetSettings] = useState<CrochetSiteSettings>(defaultCrochetSettings);
  const [crochetDirty, setCrochetDirty] = useState(false);
  const [crochetProducts, setCrochetProducts] = useState<CrochetProduct[]>([]);
  const [crochetSamples, setCrochetSamples] = useState<CrochetSampleRequest[]>([]);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<CrochetProduct | null>(null);

  // Study state
  const [studySettings, setStudySettings] = useState<StudySiteSettings>(defaultStudySettings);
  const [studySettingsMissing, setStudySettingsMissing] = useState(false);
  const [studyDirty, setStudyDirty] = useState(false);
  const [studyTutorials, setStudyTutorials] = useState<StudyTutorial[]>([]);
  const [studyCanWrite, setStudyCanWrite] = useState(true);
  const [tutorialModalOpen, setTutorialModalOpen] = useState(false);
  const [editingTutorial, setEditingTutorial] = useState<StudyTutorial | null>(null);

  // RBAC, Activity & Media state
  const [currentRole, setCurrentRole] = useState<AdminRole>("admin");
  const [rolesList, setRolesList] = useState<RoleEntry[]>([]);
  const [rolesTableMissing, setRolesTableMissing] = useState(false);
  const [newRoleUserId, setNewRoleUserId] = useState("");
  const [newRoleEmail, setNewRoleEmail] = useState("");
  const [newRoleType, setNewRoleType] = useState<AdminRole>("marketing");
  const [roleSaving, setRoleSaving] = useState(false);

  const [activityLogs, setActivityLogs] = useState<ActivityLogItem[]>([]);
  const [activityTableMissing, setActivityTableMissing] = useState(false);
  const [activityLoading, setActivityLoading] = useState(false);

  const [mediaSite, setMediaSite] = useState<SiteScope>("crochet");
  const [mediaFiles, setMediaFiles] = useState<MediaItem[]>([]);
  const [mediaLoading, setMediaLoading] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  const isAdmin = currentRole === "admin";

  const updateCrochet = (next: CrochetSiteSettings) => {
    setCrochetSettings(next);
    setCrochetDirty(true);
  };

  const updateStudy = (next: StudySiteSettings) => {
    setStudySettings(next);
    setStudyDirty(true);
  };

  const systemNav: NavItem[] = [
    { id: "dashboard", label: "Tổng quan", desc: "Tình trạng live và số liệu cả hai trang.", icon: LayoutDashboard },
    ...(isAdmin
      ? [{ id: "maintenance" as AdminTab, label: "Chế độ bảo trì", desc: "Bật / tắt trang bảo trì độc lập cho từng website.", icon: ShieldAlert }]
      : []),
    { id: "media", label: "Thư viện ảnh", desc: "Xem, tải lên, sao chép link hoặc xóa ảnh từ hai kho lưu trữ.", icon: Images },
    { id: "activity", label: "Nhật ký chỉnh sửa", desc: "Theo dõi lịch sử thao tác của Admin và Marketing.", icon: History },
    ...(isAdmin
      ? [{ id: "access" as AdminTab, label: "Phân quyền", desc: "Quản lý tài khoản Admin và Marketing.", icon: Users }]
      : []),
  ];

  const crochetNav: NavItem[] = [
    { id: "crochet_products", label: "Sản phẩm", desc: "Thêm, sửa, đổi trạng thái hoặc xóa sản phẩm.", icon: Package },
    { id: "crochet_samples", label: "Mẫu khách gửi", desc: "Xem yêu cầu & cập nhật trạng thái xử lý.", icon: BookmarkCheck },
    { id: "crochet_announcement", label: "Thanh thông báo", desc: "Banner nhỏ ghim phía trên đầu trang.", icon: Megaphone },
    { id: "crochet_seo", label: "SEO & Chia sẻ", desc: "Tiêu đề, mô tả & ảnh preview khi gửi link.", icon: Search },
    { id: "crochet_hero", label: "Hero (Mở đầu)", desc: "Tiêu đề, mô tả, CTA & ảnh bìa đầu trang.", icon: Sparkles },
    { id: "crochet_overview", label: "Khối Tổng quan", desc: "Tiêu đề khối tối & 4 chỉ số nổi bật.", icon: BarChart3 },
    { id: "crochet_collection_header", label: "Tiêu đề bộ sưu tập", desc: "Nhãn, tiêu đề & phụ đề mục 01.", icon: LayoutGrid },
    { id: "crochet_about", label: "Câu chuyện", desc: "Nội dung mục 02 về sứ mệnh & dự án con.", icon: BookOpen },
    { id: "crochet_care", label: "Hướng dẫn & FAQ", desc: "Quản lý câu hỏi thường gặp ở mục 03.", icon: HelpCircle },
    ...(isAdmin
      ? [
          { id: "crochet_contact" as AdminTab, label: "Liên hệ & MXH", desc: "Instagram, Email, trang mẹ & tiêu đề Liên hệ.", icon: Phone },
          { id: "crochet_footer" as AdminTab, label: "Chân trang", desc: "Mô tả, bản quyền & tagline cuối trang.", icon: PanelBottom },
        ]
      : []),
  ];

  const studyNav: NavItem[] = [
    { id: "study_tutorials", label: "Bài viết & Video", desc: "Đăng, sửa, ẩn/hiện hoặc xóa hướng dẫn móc len.", icon: PlayCircle },
    { id: "study_announcement", label: "Thanh thông báo", desc: "Banner nhỏ ghim phía trên đầu trang.", icon: Megaphone },
    { id: "study_seo", label: "SEO & Chia sẻ", desc: "Tiêu đề, mô tả & ảnh preview khi gửi link.", icon: Search },
    { id: "study_hero", label: "Hero (Mở đầu)", desc: "Tiêu đề, mô tả, CTA & ảnh bìa đầu trang.", icon: Sparkles },
    { id: "study_overview", label: "Khối Tổng quan", desc: "Tiêu đề khối tối & 4 chỉ số nổi bật.", icon: BarChart3 },
    { id: "study_library_header", label: "Tiêu đề thư viện", desc: "Nhãn, tiêu đề & phụ đề mục 01.", icon: LayoutGrid },
    { id: "study_path", label: "Lộ trình 3 bước", desc: "Chỉnh các bước gợi ý cho người mới ở mục 02.", icon: Route },
    { id: "study_about", label: "Giới thiệu", desc: "Nội dung mục 03 về hệ sinh thái Portf.", icon: BookOpen },
    { id: "study_faq", label: "Hỏi đáp (FAQ)", desc: "Quản lý câu hỏi người mới ở mục 04.", icon: HelpCircle },
    ...(isAdmin
      ? [
          { id: "study_contact" as AdminTab, label: "Liên hệ & MXH", desc: "Instagram, Email, liên kết chéo & mục Liên hệ.", icon: Phone },
          { id: "study_footer" as AdminTab, label: "Chân trang", desc: "Mô tả, bản quyền & tagline cuối trang.", icon: PanelBottom },
        ]
      : []),
  ];

  const allNav = [...systemNav, ...crochetNav, ...studyNav];
  const currentNav = allNav.find((n) => n.id === activeTab) ?? allNav[0];
  const activeScopeNav = siteScope === "crochet" ? crochetNav : studyNav;

  const isCrochetSettingsTab =
    activeTab.startsWith("crochet_") &&
    activeTab !== "crochet_products" &&
    activeTab !== "crochet_samples";
  const isStudySettingsTab = activeTab.startsWith("study_") && activeTab !== "study_tutorials";
  const showLangToggle = isCrochetSettingsTab || isStudySettingsTab || activeTab === "maintenance";

  useEffect(() => {
    const client = getCrochetBrowserClient();
    if (!client) {
      queueMicrotask(() => setAuthReady(true));
      return;
    }

    client.auth.getSession().then(({ data }) => {
      setSession(data.session ?? null);
      setAuthReady(true);
    });

    const { data: sub } = client.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  const authHeaders = useCallback((): Record<string, string> => {
    if (!session?.access_token) return {};
    return { Authorization: `Bearer ${session.access_token}` };
  }, [session]);

  const loadActivity = useCallback(async () => {
    if (!session?.access_token) return;
    setActivityLoading(true);
    try {
      const res = await fetch("/api/activity", {
        headers: { Authorization: `Bearer ${session.access_token}` },
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        setActivityLogs(Array.isArray(data.logs) ? data.logs : []);
        setActivityTableMissing(Boolean(data.tableMissing));
      }
    } finally {
      setActivityLoading(false);
    }
  }, [session]);

  const loadMedia = useCallback(
    async (site: SiteScope) => {
      if (!session?.access_token) return;
      setMediaLoading(true);
      setMediaError(null);
      try {
        const res = await fetch(`/api/media?site=${site}`, {
          headers: { Authorization: `Bearer ${session.access_token}` },
          cache: "no-store",
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setMediaError(data.error || "Không tải được danh sách ảnh.");
          setMediaFiles([]);
          return;
        }
        setMediaFiles(Array.isArray(data.files) ? data.files : []);
      } catch {
        setMediaError("Lỗi kết nối khi tải thư viện ảnh.");
      } finally {
        setMediaLoading(false);
      }
    },
    [session]
  );

  const loadAllData = useCallback(async () => {
    if (!session?.access_token) return;
    const headers = { Authorization: `Bearer ${session.access_token}` };

    const [
      cSettingsRes,
      cProductsRes,
      cSamplesRes,
      sSettingsRes,
      sTutorialsRes,
      accessRes,
      activityRes,
    ] = await Promise.allSettled([
      fetch("/api/crochet/site-settings", { headers, cache: "no-store" }),
      fetch("/api/crochet/products", { headers, cache: "no-store" }),
      fetch("/api/crochet/samples", { headers, cache: "no-store" }),
      fetch("/api/study/site-settings", { headers, cache: "no-store" }),
      fetch("/api/study/tutorials", { headers, cache: "no-store" }),
      fetch("/api/access", { headers, cache: "no-store" }),
      fetch("/api/activity", { headers, cache: "no-store" }),
    ]);

    if (cSettingsRes.status === "fulfilled" && cSettingsRes.value.ok) {
      const data = await cSettingsRes.value.json();
      if (data.settings) {
        setCrochetSettings(data.settings);
        setCrochetDirty(false);
      }
    }
    if (cProductsRes.status === "fulfilled" && cProductsRes.value.ok) {
      const data = await cProductsRes.value.json();
      if (Array.isArray(data.products)) setCrochetProducts(data.products);
    }
    if (cSamplesRes.status === "fulfilled" && cSamplesRes.value.ok) {
      const data = await cSamplesRes.value.json();
      if (Array.isArray(data.samples)) setCrochetSamples(data.samples);
    }
    if (sSettingsRes.status === "fulfilled" && sSettingsRes.value.ok) {
      const data = await sSettingsRes.value.json();
      if (data.settings) {
        setStudySettings(data.settings);
        setStudyDirty(false);
      }
      setStudySettingsMissing(Boolean(data.tableMissing));
    }
    if (sTutorialsRes.status === "fulfilled") {
      const data = await sTutorialsRes.value.json().catch(() => ({}));
      if (Array.isArray(data.tutorials)) setStudyTutorials(data.tutorials);
      if (typeof data.canWrite === "boolean") setStudyCanWrite(data.canWrite);
    }
    if (accessRes.status === "fulfilled" && accessRes.value.ok) {
      const data = await accessRes.value.json();
      if (data.currentUser?.role === "marketing" || data.currentUser?.role === "admin") {
        setCurrentRole(data.currentUser.role);
      }
      setRolesList(Array.isArray(data.roles) ? data.roles : []);
      setRolesTableMissing(Boolean(data.tableMissing));
    }
    if (activityRes.status === "fulfilled" && activityRes.value.ok) {
      const data = await activityRes.value.json();
      setActivityLogs(Array.isArray(data.logs) ? data.logs : []);
      setActivityTableMissing(Boolean(data.tableMissing));
    }
  }, [session]);

  useEffect(() => {
    if (!session) return;
    queueMicrotask(() => {
      void loadAllData();
    });
  }, [session, loadAllData]);

  useEffect(() => {
    if (!session || activeTab !== "media") return;
    queueMicrotask(() => {
      void loadMedia(mediaSite);
    });
  }, [session, activeTab, mediaSite, loadMedia]);

  useEffect(() => {
    if (isAdmin) return;
    const restricted: AdminTab[] = [
      "maintenance",
      "access",
      "crochet_contact",
      "crochet_footer",
      "study_contact",
      "study_footer",
    ];
    if (restricted.includes(activeTab)) {
      queueMicrotask(() => setActiveTab("dashboard"));
    }
  }, [isAdmin, activeTab]);

  const switchTab = (next: AdminTab) => {
    setActiveTab(next);
    if (next.startsWith("crochet_")) setSiteScope("crochet");
    if (next.startsWith("study_")) setSiteScope("study");
    setSidebarOpen(false);
    setNotice(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const client = getCrochetBrowserClient();
    if (!client) {
      setAuthError("Hệ thống đăng nhập chưa sẵn sàng.");
      return;
    }
    setAuthLoading(true);
    setAuthError(null);
    const { data, error } = await client.auth.signInWithPassword({ email: email.trim(), password });
    setAuthLoading(false);
    if (error || !data.session) {
      setAuthError("Email hoặc mật khẩu chưa đúng. Vui lòng thử lại.");
      return;
    }
    setSession(data.session);
    setPassword("");
  };

  const handleLogout = async () => {
    const client = getCrochetBrowserClient();
    if (client) await client.auth.signOut();
    setSession(null);
  };

  const saveCrochetSettings = async (msg = "Đã lưu thay đổi lên Portf Crochet.") => {
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/crochet/site-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify(crochetSettings),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Chưa lưu được.");
      setCrochetDirty(false);
      setNotice({ kind: "ok", text: msg });
      void loadActivity();
    } catch (err) {
      setNotice({ kind: "err", text: err instanceof Error ? err.message : "Lưu thất bại." });
    } finally {
      setSaving(false);
    }
  };

  const saveStudySettings = async (msg = "Đã lưu thay đổi lên Portf Study.") => {
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/study/site-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify(studySettings),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Chưa lưu được.");
      setStudyDirty(false);
      setStudySettingsMissing(false);
      setNotice({ kind: "ok", text: msg });
      void loadActivity();
    } catch (err) {
      setNotice({ kind: "err", text: err instanceof Error ? err.message : "Lưu thất bại." });
    } finally {
      setSaving(false);
    }
  };

  const uploadCrochetImage = async (file: File, onUrl: (url: string) => void) => {
    const client = getCrochetBrowserClient();
    if (!client) return;
    setUploading(true);
    setNotice(null);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const filePath = `hero/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await client.storage.from("crochet-media").upload(filePath, file, { upsert: true });
      if (error) throw error;
      const { data } = client.storage.from("crochet-media").getPublicUrl(filePath);
      onUrl(data.publicUrl);
      setNotice({ kind: "ok", text: "Đã tải ảnh lên thành công." });
    } catch (err) {
      setNotice({ kind: "err", text: err instanceof Error ? err.message : "Chưa tải được ảnh." });
    } finally {
      setUploading(false);
    }
  };

  const uploadStudyImage = async (file: File, onUrl: (url: string) => void) => {
    setUploading(true);
    setNotice(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/study/upload", {
        method: "POST",
        headers: authHeaders(),
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Chưa tải được ảnh.");
      onUrl(data.url);
      setNotice({ kind: "ok", text: "Đã tải ảnh lên thành công." });
    } catch (err) {
      setNotice({ kind: "err", text: err instanceof Error ? err.message : "Chưa tải được ảnh." });
    } finally {
      setUploading(false);
    }
  };

  const handleQuickProductStatus = async (id: string, status: ProductStatus) => {
    setNotice(null);
    try {
      const res = await fetch("/api/crochet/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) throw new Error("Cập nhật thất bại");
      setCrochetProducts((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
      setNotice({ kind: "ok", text: "Đã cập nhật trạng thái sản phẩm." });
    } catch {
      setNotice({ kind: "err", text: "Cập nhật thất bại." });
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm("Bạn chắc chắn muốn xóa sản phẩm này?")) return;
    setNotice(null);
    try {
      const res = await fetch(`/api/crochet/products?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      if (!res.ok) throw new Error("Xóa thất bại");
      setCrochetProducts((prev) => prev.filter((p) => p.id !== id));
      setNotice({ kind: "ok", text: "Đã xóa sản phẩm." });
    } catch {
      setNotice({ kind: "err", text: "Xóa thất bại." });
    }
  };

  const handleSampleStatus = async (id: string, status: "new" | "reviewed" | "quoted" | "done") => {
    const res = await fetch("/api/crochet/samples", {
      method: "PATCH",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setCrochetSamples((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
    }
  };

  const handleToggleTutorialPublish = async (item: StudyTutorial) => {
    setNotice(null);
    try {
      const res = await fetch("/api/study/tutorials", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ id: item.id, published: !item.published }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Cập nhật thất bại");
      setStudyTutorials((prev) =>
        prev.map((t) => (t.id === item.id ? { ...t, published: !t.published } : t))
      );
      setNotice({ kind: "ok", text: !item.published ? "Đã xuất bản bài học." : "Đã chuyển về bản nháp." });
    } catch (err) {
      setNotice({ kind: "err", text: err instanceof Error ? err.message : "Cập nhật thất bại." });
    }
  };

  const handleDeleteTutorial = async (id: string) => {
    if (!window.confirm("Bạn chắc chắn muốn xóa bài hướng dẫn này?")) return;
    setNotice(null);
    try {
      const res = await fetch(`/api/study/tutorials?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      if (!res.ok) throw new Error("Xóa thất bại");
      setStudyTutorials((prev) => prev.filter((t) => t.id !== id));
      setNotice({ kind: "ok", text: "Đã xóa bài hướng dẫn." });
      void loadActivity();
    } catch {
      setNotice({ kind: "err", text: "Xóa thất bại." });
    }
  };

  const handleUploadLibraryImage = async (file: File) => {
    setUploading(true);
    setNotice(null);
    try {
      const formData = new FormData();
      formData.append("site", mediaSite);
      formData.append("file", file);
      const res = await fetch("/api/media", {
        method: "POST",
        headers: authHeaders(),
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Tải ảnh thất bại.");
      setNotice({ kind: "ok", text: `Đã tải ảnh lên kho ${mediaSite === "study" ? "Study" : "Crochet"}.` });
      await loadMedia(mediaSite);
      void loadActivity();
    } catch (err) {
      setNotice({ kind: "err", text: err instanceof Error ? err.message : "Tải ảnh thất bại." });
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteMedia = async (item: MediaItem) => {
    if (!window.confirm(`Xóa vĩnh viễn ảnh "${item.name}"? Các trang đang dùng URL này có thể bị lỗi hiển thị.`)) return;
    setNotice(null);
    try {
      const res = await fetch(
        `/api/media?site=${mediaSite}&path=${encodeURIComponent(item.path)}`,
        { method: "DELETE", headers: authHeaders() }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Xóa ảnh thất bại.");
      setMediaFiles((prev) => prev.filter((f) => f.path !== item.path));
      setNotice({ kind: "ok", text: `Đã xóa ảnh ${item.name}.` });
      void loadActivity();
    } catch (err) {
      setNotice({ kind: "err", text: err instanceof Error ? err.message : "Xóa ảnh thất bại." });
    }
  };

  const handleCopyMediaUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      setTimeout(() => {
        setCopiedUrl((prev) => (prev === url ? null : prev));
      }, 1800);
    } catch {
      setNotice({ kind: "err", text: "Không thể tự sao chép link trên trình duyệt này." });
    }
  };

  const handleSaveRole = async (e: React.FormEvent) => {
    e.preventDefault();
    setRoleSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/access", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({
          user_id: newRoleUserId.trim(),
          email: newRoleEmail.trim(),
          role: newRoleType,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Lưu phân quyền thất bại.");
      setNewRoleUserId("");
      setNewRoleEmail("");
      setNewRoleType("marketing");
      setNotice({ kind: "ok", text: "Đã cập nhật quyền truy cập." });
      await loadAllData();
    } catch (err) {
      setNotice({ kind: "err", text: err instanceof Error ? err.message : "Lưu phân quyền thất bại." });
    } finally {
      setRoleSaving(false);
    }
  };

  const handleRemoveRole = async (entry: RoleEntry) => {
    if (!window.confirm(`Thu hồi quyền của ${entry.email}?`)) return;
    setNotice(null);
    try {
      const res = await fetch(`/api/access?user_id=${encodeURIComponent(entry.user_id)}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không xóa được quyền.");
      setRolesList((prev) => prev.filter((r) => r.user_id !== entry.user_id));
      setNotice({ kind: "ok", text: `Đã thu hồi quyền của ${entry.email}.` });
      void loadActivity();
    } catch (err) {
      setNotice({ kind: "err", text: err instanceof Error ? err.message : "Không xóa được quyền." });
    }
  };

  if (!authReady) {
    return (
      <main className="grid min-h-svh place-items-center bg-[#f8f8f6] text-sm text-[#71717a]">
        Đang tải...
      </main>
    );
  }

  // CLEAN LIGHT LOGIN SCREEN
  if (!session) {
    return (
      <main className="grid min-h-svh place-items-center bg-[#f8f8f6] px-6">
        <div className="w-full max-w-[380px] rounded-2xl border border-[#e7e5e0] bg-white p-8 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-3">
            <span className="grid size-9 grid-cols-2 gap-0.5 rounded-xl bg-[#18181b] p-1.5">
              <span className="rounded-[2px] bg-[#f2ff5a]" />
              <span className="rounded-[2px] bg-[#c46547]" />
              <span className="rounded-[2px] bg-[#1f6f66]" />
              <span className="rounded-[2px] bg-white" />
            </span>
            <div>
              <h1 className="text-base font-semibold tracking-[-0.015em] text-[#18181b]">
                Portf Admin
              </h1>
              <p className="text-xs text-[#71717a]">Đăng nhập để quản lý hệ sinh thái</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="mt-7 space-y-4">
            <label className="block">
              <span className="text-xs font-medium text-[#52525b]">Email</span>
              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@portf.io.vn"
                className={`mt-1.5 ${inputCls}`}
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-[#52525b]">Mật khẩu</span>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={`mt-1.5 ${inputCls}`}
              />
            </label>
            {authError && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {authError}
              </p>
            )}
            <button
              type="submit"
              disabled={authLoading}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#18181b] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:opacity-60"
            >
              <Lock className="size-3.5" />
              {authLoading ? "Đang đăng nhập..." : "Đăng nhập"}
            </button>
          </form>
        </div>
      </main>
    );
  }

  const publishedTutorials = studyTutorials.filter((t) => t.published).length;
  const draftTutorials = studyTutorials.length - publishedTutorials;
  const newSamples = crochetSamples.filter((s) => s.status === "new").length;

  const getCountBadge = (id: AdminTab): number | null => {
    if (id === "crochet_products") return crochetProducts.length;
    if (id === "crochet_samples") return crochetSamples.length;
    if (id === "study_tutorials") return studyTutorials.length;
    return null;
  };

  const renderSidebar = () => (
    <div className="flex h-full flex-col justify-between bg-white">
      <div className="flex-1 overflow-y-auto">
        {/* Brand */}
        <div className="flex items-center justify-between border-b border-[#e7e5e0] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="grid size-7 grid-cols-2 gap-0.5 rounded-lg bg-[#18181b] p-1">
              <span className="rounded-[2px] bg-[#f2ff5a]" />
              <span className="rounded-[2px] bg-[#c46547]" />
              <span className="rounded-[2px] bg-[#1f6f66]" />
              <span className="rounded-[2px] bg-white" />
            </span>
            <span className="text-sm font-semibold tracking-[-0.015em]">Portf Admin</span>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="grid size-7 cursor-pointer place-items-center rounded-md text-[#71717a] hover:bg-[#f2f1ed] lg:hidden"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* System links */}
        <div className="px-3 pt-4">
          <p className="mb-1.5 px-2.5 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-[#a1a1aa]">
            Hệ thống
          </p>
          <div className="space-y-0.5">
            {systemNav.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              const anyMaintenance =
                crochetSettings.maintenance.enabled || studySettings.maintenance.enabled;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchTab(item.id)}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-left text-[0.82rem] font-medium transition ${
                    active
                      ? "bg-[#f2f1ed] text-[#18181b]"
                      : "text-[#52525b] hover:bg-[#f8f8f6] hover:text-[#18181b]"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="size-4 text-[#71717a]" />
                    {item.label}
                  </span>
                  {item.id === "maintenance" && anyMaintenance && (
                    <span className="size-2 rounded-full bg-amber-500" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Site Switcher (keeps sidebar calm & uncluttered!) */}
        <div className="px-3 pt-6">
          <p className="mb-2 px-2.5 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-[#a1a1aa]">
            Chọn website
          </p>
          <div className="grid grid-cols-2 gap-1 rounded-xl border border-[#e7e5e0] bg-[#f8f8f6] p-1">
            <button
              type="button"
              onClick={() => {
                setSiteScope("crochet");
                if (!activeTab.startsWith("crochet_")) setActiveTab("crochet_products");
              }}
              className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition ${
                siteScope === "crochet"
                  ? "bg-white text-[#18181b] shadow-sm"
                  : "text-[#71717a] hover:text-[#18181b]"
              }`}
            >
              <span className="size-2 rounded-full bg-[#c46547]" />
              Crochet
            </button>
            <button
              type="button"
              onClick={() => {
                setSiteScope("study");
                if (!activeTab.startsWith("study_")) setActiveTab("study_tutorials");
              }}
              className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition ${
                siteScope === "study"
                  ? "bg-white text-[#18181b] shadow-sm"
                  : "text-[#71717a] hover:text-[#18181b]"
              }`}
            >
              <span className="size-2 rounded-full bg-[#1f6f66]" />
              Study
            </button>
          </div>
        </div>

        {/* Scoped Navigation for selected site */}
        <nav className="px-3 pt-4 pb-6" aria-label="Site sections">
          <div className="space-y-0.5">
            {activeScopeNav.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              const count = getCountBadge(item.id);
              const accentBg = siteScope === "crochet" ? "text-[#c46547]" : "text-[#1f6f66]";
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchTab(item.id)}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-left text-[0.82rem] font-medium transition ${
                    active
                      ? "bg-[#18181b] text-white"
                      : "text-[#52525b] hover:bg-[#f8f8f6] hover:text-[#18181b]"
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className={`size-4 shrink-0 ${active ? "text-white" : accentBg}`} />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {count !== null && (
                    <span
                      className={`rounded-md px-1.5 py-0.5 font-mono text-[0.65rem] ${
                        active ? "bg-white/15 text-white" : "bg-[#f2f1ed] text-[#71717a]"
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Footer account bar */}
      <div className="space-y-2 border-t border-[#e7e5e0] p-3">
        <div className="grid grid-cols-2 gap-1.5">
          <a
            href="https://crochet.portf.io.vn"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#e7e5e0] py-1.5 text-[0.7rem] font-medium text-[#52525b] transition hover:bg-[#f8f8f6] hover:text-[#18181b]"
          >
            Crochet <ExternalLink className="size-3" />
          </a>
          <a
            href="https://study.portf.io.vn"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#e7e5e0] py-1.5 text-[0.7rem] font-medium text-[#52525b] transition hover:bg-[#f8f8f6] hover:text-[#18181b]"
          >
            Study <ExternalLink className="size-3" />
          </a>
        </div>
        <div className="flex items-center justify-between gap-2 rounded-lg bg-[#f8f8f6] px-2.5 py-2">
          <div className="min-w-0">
            <p className="truncate text-[0.7rem] font-medium text-[#52525b]">{session.user.email}</p>
            <span
              className={`mt-0.5 inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[0.6rem] font-semibold uppercase tracking-wide ${
                isAdmin ? "bg-[#18181b] text-white" : "bg-[#e2ebe7] text-[#1f6f66]"
              }`}
            >
              {isAdmin ? "Admin" : "Marketing"}
            </span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Đăng xuất"
            className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-[#71717a] transition hover:bg-red-50 hover:text-red-600"
          >
            <LogOut className="size-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-svh bg-[#f8f8f6] text-[#18181b]">
      {/* Desktop Light Sidebar */}
      <aside className="sticky top-0 hidden h-svh w-[252px] shrink-0 border-r border-[#e7e5e0] lg:block">
        {renderSidebar()}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/40 backdrop-blur-[2px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <aside className="h-full w-[264px] max-w-[85vw] shadow-xl" onClick={(e) => e.stopPropagation()}>
            {renderSidebar()}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-4 border-b border-[#e7e5e0] bg-white/90 px-6 py-3.5 backdrop-blur-md md:px-10">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="grid size-9 cursor-pointer place-items-center rounded-lg border border-[#e2e0da] bg-white lg:hidden"
            >
              <Menu className="size-4" />
            </button>
            <div>
              <div className="flex items-center gap-2 text-xs text-[#71717a]">
                {activeTab.startsWith("crochet_") && (
                  <>
                    <span className="inline-flex items-center gap-1 font-medium text-[#c46547]">
                      <span className="size-1.5 rounded-full bg-[#c46547]" /> Portf Crochet
                    </span>
                    <span>/</span>
                  </>
                )}
                {activeTab.startsWith("study_") && (
                  <>
                    <span className="inline-flex items-center gap-1 font-medium text-[#1f6f66]">
                      <span className="size-1.5 rounded-full bg-[#1f6f66]" /> Portf Study
                    </span>
                    <span>/</span>
                  </>
                )}
                <h1 className="text-sm font-semibold text-[#18181b]">{currentNav.label}</h1>
              </div>
              <p className="text-xs text-[#71717a]">{currentNav.desc}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {showLangToggle && <LangSwitcher lang={editLang} onChange={setEditLang} />}

            {((isCrochetSettingsTab && crochetDirty) || (isStudySettingsTab && studyDirty)) && (
              <span className="hidden items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-[0.68rem] font-semibold text-amber-800 sm:inline-flex">
                <span className="size-1.5 rounded-full bg-amber-500" /> Chưa lưu
              </span>
            )}

            {activeTab === "dashboard" && (
              <button
                type="button"
                onClick={() => void loadAllData()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#e2e0da] bg-white px-3.5 py-2 text-xs font-medium transition hover:bg-[#f2f1ed]"
              >
                <RefreshCw className="size-3.5" /> Làm mới
              </button>
            )}

            {activeTab === "activity" && (
              <button
                type="button"
                onClick={() => void loadActivity()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#e2e0da] bg-white px-3.5 py-2 text-xs font-medium transition hover:bg-[#f2f1ed]"
              >
                <RefreshCw className="size-3.5" /> Làm mới
              </button>
            )}

            {activeTab === "media" && (
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#18181b] px-4 py-2 text-xs font-medium text-white transition hover:bg-zinc-800">
                <Upload className="size-3.5" />
                {uploading ? "Đang tải lên..." : "Tải ảnh lên"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleUploadLibraryImage(f);
                    e.target.value = "";
                  }}
                />
              </label>
            )}

            {isCrochetSettingsTab && (
              <button
                type="button"
                disabled={saving}
                onClick={() => void saveCrochetSettings()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#c46547] px-4 py-2 text-xs font-medium text-white transition hover:opacity-90 disabled:opacity-60"
              >
                <Save className="size-3.5" /> {saving ? "Đang lưu..." : "Lưu thay đổi"}
              </button>
            )}

            {isStudySettingsTab && (
              <button
                type="button"
                disabled={saving}
                onClick={() => void saveStudySettings()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#1f6f66] px-4 py-2 text-xs font-medium text-white transition hover:opacity-90 disabled:opacity-60"
              >
                <Save className="size-3.5" /> {saving ? "Đang lưu..." : "Lưu thay đổi"}
              </button>
            )}

            {activeTab === "crochet_products" && (
              <button
                type="button"
                onClick={() => { setEditingProduct(null); setProductModalOpen(true); }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#c46547] px-4 py-2 text-xs font-medium text-white transition hover:opacity-90"
              >
                <Plus className="size-3.5" /> Thêm sản phẩm
              </button>
            )}

            {activeTab === "study_tutorials" && (
              <button
                type="button"
                onClick={() => { setEditingTutorial(null); setTutorialModalOpen(true); }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#1f6f66] px-4 py-2 text-xs font-medium text-white transition hover:opacity-90"
              >
                <Plus className="size-3.5" /> Thêm bài hướng dẫn
              </button>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-8 md:px-10">
          {notice && (
            <div
              className={`mb-6 flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-medium ${
                notice.kind === "err"
                  ? "border-red-200 bg-red-50 text-red-700"
                  : "border-emerald-200 bg-emerald-50 text-emerald-800"
              }`}
            >
              {notice.kind === "ok" ? <Check className="size-4 shrink-0" /> : <AlertCircle className="size-4 shrink-0" />}
              {notice.text}
            </div>
          )}

          {studySettingsMissing && (activeTab.startsWith("study_") || activeTab === "maintenance") && (
            <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">
              Chưa tạo bảng <code>study_site_settings</code> trong database Study. Hãy chạy đoạn SQL trong{" "}
              <code>study.portf/supabase/schema.sql</code> để lưu nội dung CMS &amp; bảo trì của Study.
            </div>
          )}

          {/* DASHBOARD */}
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              <div className="grid gap-5 md:grid-cols-2">
                {/* Crochet Card */}
                <section className="rounded-2xl border border-[#e7e5e0] bg-white p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="size-3 rounded-full bg-[#c46547]" />
                      <div>
                        <h2 className="text-sm font-semibold">Portf Crochet</h2>
                        <p className="text-xs text-[#71717a]">crochet.portf.io.vn</p>
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[0.68rem] font-semibold ${
                        crochetSettings.maintenance.enabled
                          ? "bg-amber-100 text-amber-800"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {crochetSettings.maintenance.enabled ? "Bảo trì" : "Đang Live"}
                    </span>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-4 rounded-xl bg-[#fafaf8] p-4">
                    <div>
                      <p className="text-2xl font-semibold tracking-[-0.02em]">{crochetProducts.length}</p>
                      <p className="text-xs text-[#71717a]">Sản phẩm</p>
                    </div>
                    <div>
                      <p className="text-2xl font-semibold tracking-[-0.02em]">{newSamples}</p>
                      <p className="text-xs text-[#71717a]">Yêu cầu mới</p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <button type="button" onClick={() => switchTab("crochet_products")} className="cursor-pointer rounded-lg bg-[#18181b] px-3.5 py-2 text-xs font-medium text-white hover:bg-zinc-800">
                      Mở sản phẩm
                    </button>
                    <button type="button" onClick={() => switchTab("crochet_hero")} className="cursor-pointer rounded-lg border border-[#e2e0da] px-3.5 py-2 text-xs font-medium text-[#52525b] hover:bg-[#f2f1ed]">
                      Sửa nội dung
                    </button>
                  </div>
                </section>

                {/* Study Card */}
                <section className="rounded-2xl border border-[#e7e5e0] bg-white p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="size-3 rounded-full bg-[#1f6f66]" />
                      <div>
                        <h2 className="text-sm font-semibold">Portf Study</h2>
                        <p className="text-xs text-[#71717a]">study.portf.io.vn</p>
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[0.68rem] font-semibold ${
                        studySettings.maintenance.enabled
                          ? "bg-amber-100 text-amber-800"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {studySettings.maintenance.enabled ? "Bảo trì" : "Đang Live"}
                    </span>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-4 rounded-xl bg-[#fafaf8] p-4">
                    <div>
                      <p className="text-2xl font-semibold tracking-[-0.02em]">{publishedTutorials}</p>
                      <p className="text-xs text-[#71717a]">Bài đang đăng</p>
                    </div>
                    <div>
                      <p className="text-2xl font-semibold tracking-[-0.02em]">{draftTutorials}</p>
                      <p className="text-xs text-[#71717a]">Bản nháp</p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <button type="button" onClick={() => switchTab("study_tutorials")} className="cursor-pointer rounded-lg bg-[#1f6f66] px-3.5 py-2 text-xs font-medium text-white hover:opacity-90">
                      Mở bài hướng dẫn
                    </button>
                    <button type="button" onClick={() => switchTab("study_hero")} className="cursor-pointer rounded-lg border border-[#e2e0da] px-3.5 py-2 text-xs font-medium text-[#52525b] hover:bg-[#f2f1ed]">
                      Sửa nội dung
                    </button>
                  </div>
                </section>
              </div>

              {!studyCanWrite && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                  Chưa phát hiện <code>STUDY_SUPABASE_SERVICE_ROLE_KEY</code> — hãy restart dev server nếu bạn vừa thêm vào <code>.env.local</code>.
                </div>
              )}
            </div>
          )}

          {/* MAINTENANCE */}
          {activeTab === "maintenance" && isAdmin && (
            <div className="grid gap-6 lg:grid-cols-2">
              <MaintenanceCard
                name="Portf Crochet"
                domain="crochet.portf.io.vn"
                color="#c46547"
                value={crochetSettings.maintenance}
                lang={editLang}
                saving={saving}
                onChange={(maintenance) => updateCrochet({ ...crochetSettings, maintenance })}
                onSave={() => void saveCrochetSettings("Đã lưu trạng thái bảo trì Portf Crochet.")}
              />
              <MaintenanceCard
                name="Portf Study"
                domain="study.portf.io.vn"
                color="#1f6f66"
                value={studySettings.maintenance}
                lang={editLang}
                saving={saving}
                onChange={(maintenance) => updateStudy({ ...studySettings, maintenance })}
                onSave={() => void saveStudySettings("Đã lưu trạng thái bảo trì Portf Study.")}
              />
            </div>
          )}

          {/* MEDIA LIBRARY */}
          {activeTab === "media" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex rounded-xl border border-[#e7e5e0] bg-white p-1">
                  <button
                    type="button"
                    onClick={() => setMediaSite("crochet")}
                    className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                      mediaSite === "crochet"
                        ? "bg-[#18181b] text-white"
                        : "text-[#52525b] hover:text-[#18181b]"
                    }`}
                  >
                    <span className="size-2 rounded-full bg-[#c46547]" />
                    Crochet (crochet-media)
                  </button>
                  <button
                    type="button"
                    onClick={() => setMediaSite("study")}
                    className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                      mediaSite === "study"
                        ? "bg-[#18181b] text-white"
                        : "text-[#52525b] hover:text-[#18181b]"
                    }`}
                  >
                    <span className="size-2 rounded-full bg-[#1f6f66]" />
                    Study (study-media)
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#71717a]">{mediaFiles.length} ảnh</span>
                  <button
                    type="button"
                    onClick={() => void loadMedia(mediaSite)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#e2e0da] bg-white px-3 py-1.5 text-xs font-medium hover:bg-[#f2f1ed]"
                  >
                    <RefreshCw className="size-3.5" /> Tải lại
                  </button>
                </div>
              </div>

              {mediaError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
                  {mediaError}
                </div>
              )}

              {mediaLoading ? (
                <div className="rounded-2xl border border-[#e7e5e0] bg-white py-20 text-center text-xs text-[#71717a]">
                  Đang tải danh sách ảnh...
                </div>
              ) : mediaFiles.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#d8d5ce] bg-white px-6 py-20 text-center">
                  <Images className="mx-auto size-8 text-zinc-300" />
                  <p className="mt-3 text-sm font-medium text-[#18181b]">Kho ảnh đang trống</p>
                  <p className="mt-1 text-xs text-[#71717a]">
                    Bấm &ldquo;Tải ảnh lên&rdquo; ở góc trên để thêm ảnh vào{" "}
                    <code>{mediaSite === "study" ? "study-media" : "crochet-media"}</code>.
                  </p>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {mediaFiles.map((file) => {
                    const isCopied = copiedUrl === file.url;
                    return (
                      <article
                        key={file.path}
                        className="group overflow-hidden rounded-2xl border border-[#e7e5e0] bg-white transition hover:border-[#d4d1c8]"
                      >
                        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f2f1ed]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={file.url}
                            alt={file.name}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                          />
                        </div>
                        <div className="space-y-2.5 p-3.5">
                          <div className="min-w-0">
                            <p className="truncate text-xs font-medium text-[#18181b]" title={file.path}>
                              {file.name}
                            </p>
                            <p className="mt-0.5 text-[0.68rem] text-[#71717a]">
                              {formatBytes(file.size)} · {file.path.split("/")[0]}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => void handleCopyMediaUrl(file.url)}
                              className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[0.72rem] font-medium transition ${
                                isCopied
                                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                  : "border-[#e2e0da] bg-white text-[#18181b] hover:bg-[#f2f1ed]"
                              }`}
                            >
                              {isCopied ? <Check className="size-3" /> : <Copy className="size-3" />}
                              {isCopied ? "Đã chép" : "Copy URL"}
                            </button>
                            <a
                              href={file.url}
                              target="_blank"
                              rel="noreferrer"
                              title="Mở ảnh gốc"
                              className="grid size-7 shrink-0 place-items-center rounded-lg border border-[#e2e0da] text-[#52525b] hover:bg-[#f2f1ed]"
                            >
                              <ExternalLink className="size-3" />
                            </a>
                            {isAdmin && (
                              <button
                                type="button"
                                onClick={() => void handleDeleteMedia(file)}
                                title="Xóa ảnh"
                                className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-lg border border-transparent text-[#71717a] hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 className="size-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ACTIVITY LOG */}
          {activeTab === "activity" && (
            <div className="space-y-4">
              {activityTableMissing && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">
                  Chưa tạo bảng <code>portf_activity_logs</code> trong database Crochet. Hãy chạy đoạn SQL mục 6 trong{" "}
                  <code>crochet.portf/supabase/schema.sql</code> để bắt đầu ghi nhật ký chỉnh sửa.
                </div>
              )}

              {activityLoading ? (
                <div className="rounded-2xl border border-[#e7e5e0] bg-white py-16 text-center text-xs text-[#71717a]">
                  Đang tải nhật ký...
                </div>
              ) : activityLogs.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#d8d5ce] bg-white px-6 py-20 text-center">
                  <History className="mx-auto size-8 text-zinc-300" />
                  <p className="mt-3 text-sm font-medium text-[#18181b]">Chưa có thao tác nào được ghi nhận</p>
                  <p className="mt-1 text-xs text-[#71717a]">
                    Mọi thay đổi sản phẩm, bài hướng dẫn, ảnh, cài đặt và phân quyền sẽ xuất hiện tại đây.
                  </p>
                </div>
              ) : (
                <div className="overflow-hidden rounded-2xl border border-[#e7e5e0] bg-white divide-y divide-[#f0eee9]">
                  {activityLogs.map((log) => {
                    const siteStyle =
                      log.site === "crochet"
                        ? "bg-[#f5d8c8]/60 text-[#8b3e26]"
                        : log.site === "study"
                          ? "bg-[#e2ebe7] text-[#1f6f66]"
                          : "bg-zinc-100 text-zinc-700";
                    return (
                      <div
                        key={log.id}
                        className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`rounded-md px-2 py-0.5 text-[0.65rem] font-semibold uppercase ${siteStyle}`}>
                              {log.site}
                            </span>
                            <span className="text-xs font-semibold text-[#18181b]">{log.action}</span>
                            {log.target && (
                              <span className="truncate text-xs text-[#52525b]">· {log.target}</span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-2 text-[0.7rem] text-[#71717a]">
                            <span>{log.actor_email}</span>
                            <span className="rounded bg-[#f2f1ed] px-1.5 py-0.5 font-mono text-[0.62rem] uppercase text-[#52525b]">
                              {log.actor_role}
                            </span>
                          </div>
                        </div>
                        <span className="shrink-0 font-mono text-[0.68rem] text-[#71717a]">
                          {formatDateTime(log.created_at)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ACCESS CONTROL / ROLES */}
          {activeTab === "access" && isAdmin && (
            <div className="space-y-6">
              {rolesTableMissing && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">
                  Chưa tạo bảng <code>portf_admin_roles</code> trong database Crochet. Hiện tại hệ thống tạm cho phép
                  tài khoản đầu tiên dùng quyền Admin. Hãy chạy mục 6 trong{" "}
                  <code>crochet.portf/supabase/schema.sql</code> để kích hoạt phân quyền thật.
                </div>
              )}

              {/* Permission guide */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#e7e5e0] bg-white p-5">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="size-4 text-[#18181b]" />
                    <h2 className="text-sm font-semibold">Admin</h2>
                  </div>
                  <p className="mt-2 text-xs leading-5 text-[#52525b]">
                    Toàn quyền chỉnh sửa nội dung, bật/tắt bảo trì, đổi thông tin liên hệ &amp; chân trang, xóa vĩnh
                    viễn sản phẩm / bài viết / ảnh và phân quyền tài khoản khác.
                  </p>
                </div>
                <div className="rounded-2xl border border-[#e7e5e0] bg-white p-5">
                  <div className="flex items-center gap-2">
                    <Users className="size-4 text-[#1f6f66]" />
                    <h2 className="text-sm font-semibold">Marketing</h2>
                  </div>
                  <p className="mt-2 text-xs leading-5 text-[#52525b]">
                    Thêm &amp; sửa sản phẩm, bài hướng dẫn, thanh thông báo, SEO, ảnh thư viện và nội dung hiển thị.
                    Không được bật bảo trì, sửa kênh liên hệ, xóa vĩnh viễn hay quản lý quyền.
                  </p>
                </div>
              </div>

              {/* Add role form */}
              <form
                onSubmit={(e) => void handleSaveRole(e)}
                className="rounded-2xl border border-[#e7e5e0] bg-white p-6 space-y-4"
              >
                <div>
                  <h2 className="text-sm font-semibold text-[#18181b]">Thêm hoặc cập nhật quyền tài khoản</h2>
                  <p className="mt-0.5 text-xs text-[#71717a]">
                    Tạo user trước trong Authentication → Users của dự án Crochet, sau đó sao chép User UID và email
                    vào đây.
                  </p>
                </div>
                <div className="grid gap-3 md:grid-cols-[1.4fr_1.2fr_150px_auto]">
                  <input
                    required
                    value={newRoleUserId}
                    onChange={(e) => setNewRoleUserId(e.target.value)}
                    placeholder="User UID (UUID)"
                    className={`${inputCls} font-mono text-xs`}
                  />
                  <input
                    required
                    type="email"
                    value={newRoleEmail}
                    onChange={(e) => setNewRoleEmail(e.target.value)}
                    placeholder="marketing@portf.io.vn"
                    className={inputCls}
                  />
                  <select
                    value={newRoleType}
                    onChange={(e) => setNewRoleType(e.target.value as AdminRole)}
                    className={inputCls}
                  >
                    <option value="marketing">Marketing</option>
                    <option value="admin">Admin</option>
                  </select>
                  <button
                    type="submit"
                    disabled={roleSaving}
                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#18181b] px-4 py-2 text-xs font-medium text-white transition hover:bg-zinc-800 disabled:opacity-60"
                  >
                    <Plus className="size-3.5" />
                    {roleSaving ? "Đang lưu..." : "Lưu quyền"}
                  </button>
                </div>
              </form>

              {/* Current list */}
              <div className="overflow-hidden rounded-2xl border border-[#e7e5e0] bg-white">
                <div className="border-b border-[#e7e5e0] px-5 py-3.5">
                  <p className="text-xs font-semibold text-[#18181b]">
                    Danh sách phân quyền ({rolesList.length})
                  </p>
                </div>
                {rolesList.length === 0 ? (
                  <div className="px-6 py-12 text-center text-xs text-[#71717a]">
                    Chưa có bản ghi nào. Bạn đang đăng nhập với tài khoản <strong>{session.user.email}</strong> (quyền
                    Admin mặc định).
                  </div>
                ) : (
                  <div className="divide-y divide-[#f0eee9]">
                    {rolesList.map((entry) => {
                      const isSelf = entry.user_id === session.user.id;
                      return (
                        <div
                          key={entry.user_id}
                          className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm font-medium text-[#18181b]">{entry.email}</p>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[0.65rem] font-semibold uppercase ${
                                  entry.role === "admin"
                                    ? "bg-[#18181b] text-white"
                                    : "bg-[#e2ebe7] text-[#1f6f66]"
                                }`}
                              >
                                {entry.role}
                              </span>
                              {isSelf && (
                                <span className="text-[0.68rem] text-[#71717a]">(bạn)</span>
                              )}
                            </div>
                            <p className="mt-0.5 truncate font-mono text-[0.68rem] text-[#71717a]">
                              {entry.user_id}
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => void handleRemoveRole(entry)}
                            className="inline-flex w-fit cursor-pointer items-center gap-1 rounded-lg border border-[#e2e0da] px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Trash2 className="size-3.5" /> Thu hồi
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* CROCHET LIST: PRODUCTS (Clean readable rows, zero truncation!) */}
          {activeTab === "crochet_products" && (
            crochetProducts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#d8d5ce] bg-white px-6 py-20 text-center">
                <Package className="mx-auto size-8 text-zinc-300" />
                <p className="mt-3 text-sm font-medium text-[#18181b]">Chưa có sản phẩm nào</p>
                <p className="mt-1 text-xs text-[#71717a]">Thêm sản phẩm đầu tiên để hiển thị trên crochet.portf.io.vn.</p>
                <button type="button" onClick={() => { setEditingProduct(null); setProductModalOpen(true); }} className="mt-5 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#c46547] px-4 py-2 text-xs font-medium text-white">
                  <Plus className="size-3.5" /> Thêm sản phẩm
                </button>
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-[#e7e5e0] bg-white">
                <div className="divide-y divide-[#f0eee9]">
                  {crochetProducts.map((p) => (
                    <article key={p.id} className="flex flex-col gap-4 px-5 py-4 transition hover:bg-[#fafaf8] sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex min-w-0 items-center gap-4">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={p.image_url} alt={p.title_vi} className="size-14 shrink-0 rounded-xl border border-[#e7e5e0] bg-[#efe5da] object-cover" />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[0.68rem] font-medium text-[#c46547]">{p.code}</span>
                            <span className="text-[0.68rem] text-[#71717a]">· {productCategoryLabels[p.category]}</span>
                          </div>
                          <h3 className="mt-0.5 text-sm font-semibold text-[#18181b]">{p.title_vi}</h3>
                          <p className="mt-0.5 text-xs text-[#71717a]">
                            {p.price_vnd ? formatVnd(p.price_vnd) : p.price_note_vi || "Báo giá riêng"}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <select
                          value={p.status}
                          onChange={(e) => void handleQuickProductStatus(p.id, e.target.value as ProductStatus)}
                          className="rounded-lg border border-[#e2e0da] bg-white px-2.5 py-1.5 text-xs font-medium text-[#18181b]"
                        >
                          {(Object.keys(productStatusLabels) as ProductStatus[]).map((st) => (
                            <option key={st} value={st}>{productStatusLabels[st]}</option>
                          ))}
                        </select>
                        <button type="button" onClick={() => { setEditingProduct(p); setProductModalOpen(true); }} className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#e2e0da] bg-white px-3 py-1.5 text-xs font-medium hover:bg-[#f2f1ed]">
                          <Edit3 className="size-3.5" /> Sửa
                        </button>
                        {isAdmin && (
                          <button type="button" onClick={() => void handleDeleteProduct(p.id)} className="grid size-8 cursor-pointer place-items-center rounded-lg border border-transparent text-[#71717a] hover:border-red-200 hover:bg-red-50 hover:text-red-600">
                            <Trash2 className="size-3.5" />
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )
          )}

          {/* CROCHET LIST: SAMPLES */}
          {activeTab === "crochet_samples" && (
            crochetSamples.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#d8d5ce] bg-white px-6 py-20 text-center text-sm text-[#71717a]">
                Chưa có mẫu yêu cầu nào.
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-[#e7e5e0] bg-white divide-y divide-[#f0eee9]">
                {crochetSamples.map((s) => (
                  <article key={s.id} className="flex flex-col justify-between gap-4 px-6 py-4 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-[0.68rem] font-medium uppercase tracking-wider text-[#c46547]">
                        {s.contact_channel} · {productCategoryLabels[s.category] ?? s.category}
                      </p>
                      <h3 className="mt-0.5 text-sm font-semibold">{s.sample_title}</h3>
                      <p className="mt-0.5 text-xs text-[#71717a]">{s.customer_name} — {s.contact_value}</p>
                      {s.notes && <p className="mt-1 text-xs text-[#52525b]">{s.notes}</p>}
                    </div>
                    <select
                      value={s.status}
                      onChange={(e) => void handleSampleStatus(s.id, e.target.value as "new" | "reviewed" | "quoted" | "done")}
                      className="w-fit rounded-lg border border-[#e2e0da] bg-[#fafaf8] px-3 py-1.5 text-xs font-medium"
                    >
                      <option value="new">Mới</option>
                      <option value="reviewed">Đã xem</option>
                      <option value="quoted">Đã báo giá</option>
                      <option value="done">Hoàn tất</option>
                    </select>
                  </article>
                ))}
              </div>
            )
          )}

          {/* STUDY LIST: TUTORIALS (Clean readable rows) */}
          {activeTab === "study_tutorials" && (
            studyTutorials.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#c9dbd5] bg-white px-6 py-20 text-center">
                <PlayCircle className="mx-auto size-8 text-zinc-300" />
                <p className="mt-3 text-sm font-medium text-[#18181b]">Chưa có bài hướng dẫn nào</p>
                <p className="mt-1 text-xs text-[#71717a]">Đăng bài ảnh hoặc video đầu tiên cho study.portf.io.vn.</p>
                <button type="button" onClick={() => { setEditingTutorial(null); setTutorialModalOpen(true); }} className="mt-5 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#1f6f66] px-4 py-2 text-xs font-medium text-white">
                  <Plus className="size-3.5" /> Thêm bài hướng dẫn
                </button>
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-[#e7e5e0] bg-white divide-y divide-[#f0eee9]">
                {studyTutorials.map((item) => (
                  <article key={item.id} className="flex flex-col gap-4 px-5 py-4 transition hover:bg-[#fafaf8] sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.cover_image} alt={item.title_vi} className="size-14 shrink-0 rounded-xl border border-[#e7e5e0] bg-[#e2ebe7] object-cover" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[0.68rem] font-medium text-[#1f6f66]">{item.code}</span>
                          <span className="text-[0.68rem] text-[#71717a]">
                            · {item.format === "video" ? "Video" : "Bài ảnh"} · {tutorialTopicLabels[item.topic]}
                          </span>
                        </div>
                        <h3 className="mt-0.5 text-sm font-semibold text-[#18181b]">{item.title_vi}</h3>
                        <p className="mt-0.5 text-xs text-[#71717a]">
                          {item.level === "beginner" ? "Cơ bản" : "Trung cấp"} · {item.steps.length} bước
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleToggleTutorialPublish(item)}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                          item.published
                            ? "border-[#1f6f66]/20 bg-[#e2ebe7] text-[#132321]"
                            : "border-[#e2e0da] bg-[#f8f8f6] text-[#71717a]"
                        }`}
                      >
                        {item.published ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
                        {item.published ? "Đang đăng" : "Nháp"}
                      </button>
                      <button type="button" onClick={() => { setEditingTutorial(item); setTutorialModalOpen(true); }} className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#e2e0da] bg-white px-3 py-1.5 text-xs font-medium hover:bg-[#f2f1ed]">
                        <Edit3 className="size-3.5" /> Sửa
                      </button>
                      {isAdmin && (
                        <button type="button" onClick={() => void handleDeleteTutorial(item.id)} className="grid size-8 cursor-pointer place-items-center rounded-lg border border-transparent text-[#71717a] hover:border-red-200 hover:bg-red-50 hover:text-red-600">
                          <Trash2 className="size-3.5" />
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )
          )}

          {/* CROCHET ANNOUNCEMENT & SEO */}
          {activeTab === "crochet_announcement" && (
            <AnnouncementEditor
              brandName="Portf Crochet"
              accentColor="#c46547"
              value={crochetSettings.announcement}
              lang={editLang}
              onChange={(announcement) => updateCrochet({ ...crochetSettings, announcement })}
            />
          )}

          {activeTab === "crochet_seo" && (
            <SeoEditor
              domain="crochet.portf.io.vn"
              value={crochetSettings.seo}
              lang={editLang}
              uploading={uploading}
              onChange={(seo) => updateCrochet({ ...crochetSettings, seo })}
              onUpload={(f) =>
                void uploadCrochetImage(f, (url) =>
                  updateCrochet({ ...crochetSettings, seo: { ...crochetSettings.seo, ogImage: url } })
                )
              }
            />
          )}

          {/* CROCHET SETTINGS PANELS (Clean row-based Vercel/Stripe style!) */}
          {activeTab === "crochet_hero" && (
            <section className="divide-y divide-[#f0eee9] rounded-2xl border border-[#e7e5e0] bg-white px-6">
              <TextRow label="Nhãn nhỏ (Eyebrow)" value={crochetSettings.hero.eyebrow} lang={editLang} onChange={(eyebrow) => updateCrochet({ ...crochetSettings, hero: { ...crochetSettings.hero, eyebrow } })} />
              <TextRow label="Tiêu đề dòng 1" value={crochetSettings.hero.titleLine1} lang={editLang} onChange={(titleLine1) => updateCrochet({ ...crochetSettings, hero: { ...crochetSettings.hero, titleLine1 } })} />
              <TextRow label="Tiêu đề dòng 2" hint="Hiển thị chữ serif nghiêng" value={crochetSettings.hero.titleLine2} lang={editLang} onChange={(titleLine2) => updateCrochet({ ...crochetSettings, hero: { ...crochetSettings.hero, titleLine2 } })} />
              <TextRow label="Mô tả ngắn" value={crochetSettings.hero.description} lang={editLang} multiline onChange={(description) => updateCrochet({ ...crochetSettings, hero: { ...crochetSettings.hero, description } })} />
              <TextRow label="Nút CTA Header" value={crochetSettings.hero.headerCta} lang={editLang} onChange={(headerCta) => updateCrochet({ ...crochetSettings, hero: { ...crochetSettings.hero, headerCta } })} />
              <TextRow label="Link phụ dưới Hero" value={crochetSettings.hero.secondaryCta} lang={editLang} onChange={(secondaryCta) => updateCrochet({ ...crochetSettings, hero: { ...crochetSettings.hero, secondaryCta } })} />
              <TextRow label="Chú thích trên ảnh" value={crochetSettings.hero.imageEyebrow} lang={editLang} onChange={(imageEyebrow) => updateCrochet({ ...crochetSettings, hero: { ...crochetSettings.hero, imageEyebrow } })} />
              <TextRow label="Tiêu đề trên ảnh" value={crochetSettings.hero.imageTitle} lang={editLang} onChange={(imageTitle) => updateCrochet({ ...crochetSettings, hero: { ...crochetSettings.hero, imageTitle } })} />
              <SettingRow label="Ảnh bìa Hero">
                <ImageField
                  value={crochetSettings.hero.imageUrl}
                  uploading={uploading}
                  onChange={(imageUrl) => updateCrochet({ ...crochetSettings, hero: { ...crochetSettings.hero, imageUrl } })}
                  onUpload={(f) => void uploadCrochetImage(f, (url) => updateCrochet({ ...crochetSettings, hero: { ...crochetSettings.hero, imageUrl: url } }))}
                />
              </SettingRow>
            </section>
          )}

          {activeTab === "crochet_overview" && (
            <section className="divide-y divide-[#f0eee9] rounded-2xl border border-[#e7e5e0] bg-white px-6">
              <TextRow label="Eyebrow" value={crochetSettings.overview.eyebrow} lang={editLang} onChange={(eyebrow) => updateCrochet({ ...crochetSettings, overview: { ...crochetSettings.overview, eyebrow } })} />
              <TextRow label="Tiêu đề dòng 1" value={crochetSettings.overview.titleLine1} lang={editLang} onChange={(titleLine1) => updateCrochet({ ...crochetSettings, overview: { ...crochetSettings.overview, titleLine1 } })} />
              <TextRow label="Tiêu đề dòng 2" value={crochetSettings.overview.titleLine2} lang={editLang} onChange={(titleLine2) => updateCrochet({ ...crochetSettings, overview: { ...crochetSettings.overview, titleLine2 } })} />
              <TextRow label="Mô tả bên phải" value={crochetSettings.overview.aside} lang={editLang} multiline onChange={(aside) => updateCrochet({ ...crochetSettings, overview: { ...crochetSettings.overview, aside } })} />
              <MetricsList metrics={crochetSettings.overview.metrics} lang={editLang} onChange={(metrics) => updateCrochet({ ...crochetSettings, overview: { ...crochetSettings.overview, metrics } })} />
            </section>
          )}

          {activeTab === "crochet_collection_header" && (
            <section className="divide-y divide-[#f0eee9] rounded-2xl border border-[#e7e5e0] bg-white px-6">
              <TextRow label="Eyebrow" value={crochetSettings.collection.eyebrow} lang={editLang} onChange={(eyebrow) => updateCrochet({ ...crochetSettings, collection: { ...crochetSettings.collection, eyebrow } })} />
              <TextRow label="Tiêu đề dòng 1" value={crochetSettings.collection.titleLine1} lang={editLang} onChange={(titleLine1) => updateCrochet({ ...crochetSettings, collection: { ...crochetSettings.collection, titleLine1 } })} />
              <TextRow label="Tiêu đề dòng 2" value={crochetSettings.collection.titleLine2} lang={editLang} onChange={(titleLine2) => updateCrochet({ ...crochetSettings, collection: { ...crochetSettings.collection, titleLine2 } })} />
              <TextRow label="Mô tả phụ" value={crochetSettings.collection.subtitle} lang={editLang} multiline onChange={(subtitle) => updateCrochet({ ...crochetSettings, collection: { ...crochetSettings.collection, subtitle } })} />
            </section>
          )}

          {activeTab === "crochet_about" && (
            <section className="divide-y divide-[#f0eee9] rounded-2xl border border-[#e7e5e0] bg-white px-6">
              <TextRow label="Eyebrow" value={crochetSettings.about.eyebrow} lang={editLang} onChange={(eyebrow) => updateCrochet({ ...crochetSettings, about: { ...crochetSettings.about, eyebrow } })} />
              <TextRow label="Tiêu đề dòng 1" value={crochetSettings.about.titleLine1} lang={editLang} onChange={(titleLine1) => updateCrochet({ ...crochetSettings, about: { ...crochetSettings.about, titleLine1 } })} />
              <TextRow label="Tiêu đề dòng 2" value={crochetSettings.about.titleLine2} lang={editLang} onChange={(titleLine2) => updateCrochet({ ...crochetSettings, about: { ...crochetSettings.about, titleLine2 } })} />
              <TextRow label="Đoạn 1" value={crochetSettings.about.body1} lang={editLang} multiline onChange={(body1) => updateCrochet({ ...crochetSettings, about: { ...crochetSettings.about, body1 } })} />
              <TextRow label="Đoạn 2" value={crochetSettings.about.body2} lang={editLang} multiline onChange={(body2) => updateCrochet({ ...crochetSettings, about: { ...crochetSettings.about, body2 } })} />
              <TextRow label="Link về trang mẹ" value={crochetSettings.about.backCta} lang={editLang} onChange={(backCta) => updateCrochet({ ...crochetSettings, about: { ...crochetSettings.about, backCta } })} />
            </section>
          )}

          {activeTab === "crochet_care" && (
            <section className="divide-y divide-[#f0eee9] rounded-2xl border border-[#e7e5e0] bg-white px-6">
              <TextRow label="Eyebrow" value={crochetSettings.care.eyebrow} lang={editLang} onChange={(eyebrow) => updateCrochet({ ...crochetSettings, care: { ...crochetSettings.care, eyebrow } })} />
              <TextRow label="Tiêu đề" value={crochetSettings.care.title} lang={editLang} onChange={(title) => updateCrochet({ ...crochetSettings, care: { ...crochetSettings.care, title } })} />
              <TextRow label="Phụ đề" value={crochetSettings.care.subtitle} lang={editLang} onChange={(subtitle) => updateCrochet({ ...crochetSettings, care: { ...crochetSettings.care, subtitle } })} />
              <FaqEditor items={crochetSettings.care.items} lang={editLang} onChange={(items) => updateCrochet({ ...crochetSettings, care: { ...crochetSettings.care, items } })} />
            </section>
          )}

          {activeTab === "crochet_contact" && isAdmin && (
            <section className="divide-y divide-[#f0eee9] rounded-2xl border border-[#e7e5e0] bg-white px-6">
              <SettingRow label="Instagram handle"><input value={crochetSettings.contact.instagramHandle} onChange={(e) => updateCrochet({ ...crochetSettings, contact: { ...crochetSettings.contact, instagramHandle: e.target.value } })} className={inputCls} /></SettingRow>
              <SettingRow label="Link Instagram"><input value={crochetSettings.contact.instagramUrl} onChange={(e) => updateCrochet({ ...crochetSettings, contact: { ...crochetSettings.contact, instagramUrl: e.target.value } })} className={inputCls} /></SettingRow>
              <SettingRow label="Email liên hệ"><input type="email" value={crochetSettings.contact.email} onChange={(e) => updateCrochet({ ...crochetSettings, contact: { ...crochetSettings.contact, email: e.target.value } })} className={inputCls} /></SettingRow>
              <SettingRow label="URL trang mẹ"><input value={crochetSettings.contact.parentUrl} onChange={(e) => updateCrochet({ ...crochetSettings, contact: { ...crochetSettings.contact, parentUrl: e.target.value } })} className={inputCls} /></SettingRow>
              <TextRow label="Eyebrow" value={crochetSettings.contactSection.eyebrow} lang={editLang} onChange={(eyebrow) => updateCrochet({ ...crochetSettings, contactSection: { ...crochetSettings.contactSection, eyebrow } })} />
              <TextRow label="Tiêu đề dòng 1" value={crochetSettings.contactSection.titleLine1} lang={editLang} onChange={(titleLine1) => updateCrochet({ ...crochetSettings, contactSection: { ...crochetSettings.contactSection, titleLine1 } })} />
              <TextRow label="Tiêu đề dòng 2" value={crochetSettings.contactSection.titleLine2} lang={editLang} onChange={(titleLine2) => updateCrochet({ ...crochetSettings, contactSection: { ...crochetSettings.contactSection, titleLine2 } })} />
              <TextRow label="Phụ đề" value={crochetSettings.contactSection.subtitle} lang={editLang} onChange={(subtitle) => updateCrochet({ ...crochetSettings, contactSection: { ...crochetSettings.contactSection, subtitle } })} />
              <TextRow label="Mô tả Instagram" value={crochetSettings.contactSection.instagramDesc} lang={editLang} onChange={(instagramDesc) => updateCrochet({ ...crochetSettings, contactSection: { ...crochetSettings.contactSection, instagramDesc } })} />
              <TextRow label="Mô tả Email" value={crochetSettings.contactSection.emailDesc} lang={editLang} onChange={(emailDesc) => updateCrochet({ ...crochetSettings, contactSection: { ...crochetSettings.contactSection, emailDesc } })} />
            </section>
          )}

          {activeTab === "crochet_footer" && isAdmin && (
            <section className="divide-y divide-[#f0eee9] rounded-2xl border border-[#e7e5e0] bg-white px-6">
              <TextRow label="Mô tả ngắn" value={crochetSettings.footer.desc} lang={editLang} multiline onChange={(desc) => updateCrochet({ ...crochetSettings, footer: { ...crochetSettings.footer, desc } })} />
              <TextRow label="Copyright" value={crochetSettings.footer.copyright} lang={editLang} onChange={(copyright) => updateCrochet({ ...crochetSettings, footer: { ...crochetSettings.footer, copyright } })} />
              <TextRow label="Tagline" value={crochetSettings.footer.tagline} lang={editLang} onChange={(tagline) => updateCrochet({ ...crochetSettings, footer: { ...crochetSettings.footer, tagline } })} />
            </section>
          )}

          {/* STUDY ANNOUNCEMENT & SEO */}
          {activeTab === "study_announcement" && (
            <AnnouncementEditor
              brandName="Portf Study"
              accentColor="#1f6f66"
              value={studySettings.announcement}
              lang={editLang}
              onChange={(announcement) => updateStudy({ ...studySettings, announcement })}
            />
          )}

          {activeTab === "study_seo" && (
            <SeoEditor
              domain="study.portf.io.vn"
              value={studySettings.seo}
              lang={editLang}
              uploading={uploading}
              onChange={(seo) => updateStudy({ ...studySettings, seo })}
              onUpload={(f) =>
                void uploadStudyImage(f, (url) =>
                  updateStudy({ ...studySettings, seo: { ...studySettings.seo, ogImage: url } })
                )
              }
            />
          )}

          {/* STUDY SETTINGS PANELS */}
          {activeTab === "study_hero" && (
            <section className="divide-y divide-[#f0eee9] rounded-2xl border border-[#e7e5e0] bg-white px-6">
              <TextRow label="Nhãn nhỏ (Eyebrow)" value={studySettings.hero.eyebrow} lang={editLang} onChange={(eyebrow) => updateStudy({ ...studySettings, hero: { ...studySettings.hero, eyebrow } })} />
              <TextRow label="Tiêu đề dòng 1" value={studySettings.hero.titleLine1} lang={editLang} onChange={(titleLine1) => updateStudy({ ...studySettings, hero: { ...studySettings.hero, titleLine1 } })} />
              <TextRow label="Tiêu đề dòng 2" hint="Hiển thị chữ serif nghiêng" value={studySettings.hero.titleLine2} lang={editLang} onChange={(titleLine2) => updateStudy({ ...studySettings, hero: { ...studySettings.hero, titleLine2 } })} />
              <TextRow label="Mô tả ngắn" value={studySettings.hero.description} lang={editLang} multiline onChange={(description) => updateStudy({ ...studySettings, hero: { ...studySettings.hero, description } })} />
              <TextRow label="Nút CTA Header" value={studySettings.hero.headerCta} lang={editLang} onChange={(headerCta) => updateStudy({ ...studySettings, hero: { ...studySettings.hero, headerCta } })} />
              <TextRow label="Link phụ dưới Hero" value={studySettings.hero.secondaryCta} lang={editLang} onChange={(secondaryCta) => updateStudy({ ...studySettings, hero: { ...studySettings.hero, secondaryCta } })} />
              <TextRow label="Chú thích trên ảnh" value={studySettings.hero.imageEyebrow} lang={editLang} onChange={(imageEyebrow) => updateStudy({ ...studySettings, hero: { ...studySettings.hero, imageEyebrow } })} />
              <TextRow label="Tiêu đề trên ảnh" value={studySettings.hero.imageTitle} lang={editLang} onChange={(imageTitle) => updateStudy({ ...studySettings, hero: { ...studySettings.hero, imageTitle } })} />
              <SettingRow label="Ảnh bìa Hero">
                <ImageField
                  value={studySettings.hero.imageUrl}
                  uploading={uploading}
                  onChange={(imageUrl) => updateStudy({ ...studySettings, hero: { ...studySettings.hero, imageUrl } })}
                  onUpload={(f) => void uploadStudyImage(f, (url) => updateStudy({ ...studySettings, hero: { ...studySettings.hero, imageUrl: url } }))}
                />
              </SettingRow>
            </section>
          )}

          {activeTab === "study_overview" && (
            <section className="divide-y divide-[#f0eee9] rounded-2xl border border-[#e7e5e0] bg-white px-6">
              <TextRow label="Eyebrow" value={studySettings.overview.eyebrow} lang={editLang} onChange={(eyebrow) => updateStudy({ ...studySettings, overview: { ...studySettings.overview, eyebrow } })} />
              <TextRow label="Tiêu đề dòng 1" value={studySettings.overview.titleLine1} lang={editLang} onChange={(titleLine1) => updateStudy({ ...studySettings, overview: { ...studySettings.overview, titleLine1 } })} />
              <TextRow label="Tiêu đề dòng 2" value={studySettings.overview.titleLine2} lang={editLang} onChange={(titleLine2) => updateStudy({ ...studySettings, overview: { ...studySettings.overview, titleLine2 } })} />
              <TextRow label="Mô tả bên phải" value={studySettings.overview.aside} lang={editLang} multiline onChange={(aside) => updateStudy({ ...studySettings, overview: { ...studySettings.overview, aside } })} />
              <MetricsList metrics={studySettings.overview.metrics} lang={editLang} onChange={(metrics) => updateStudy({ ...studySettings, overview: { ...studySettings.overview, metrics } })} />
            </section>
          )}

          {activeTab === "study_library_header" && (
            <section className="divide-y divide-[#f0eee9] rounded-2xl border border-[#e7e5e0] bg-white px-6">
              <TextRow label="Eyebrow" value={studySettings.library.eyebrow} lang={editLang} onChange={(eyebrow) => updateStudy({ ...studySettings, library: { ...studySettings.library, eyebrow } })} />
              <TextRow label="Tiêu đề dòng 1" value={studySettings.library.titleLine1} lang={editLang} onChange={(titleLine1) => updateStudy({ ...studySettings, library: { ...studySettings.library, titleLine1 } })} />
              <TextRow label="Tiêu đề dòng 2" value={studySettings.library.titleLine2} lang={editLang} onChange={(titleLine2) => updateStudy({ ...studySettings, library: { ...studySettings.library, titleLine2 } })} />
              <TextRow label="Mô tả phụ" value={studySettings.library.subtitle} lang={editLang} multiline onChange={(subtitle) => updateStudy({ ...studySettings, library: { ...studySettings.library, subtitle } })} />
            </section>
          )}

          {activeTab === "study_path" && (
            <section className="divide-y divide-[#f0eee9] rounded-2xl border border-[#e7e5e0] bg-white px-6">
              <TextRow label="Eyebrow" value={studySettings.path.eyebrow} lang={editLang} onChange={(eyebrow) => updateStudy({ ...studySettings, path: { ...studySettings.path, eyebrow } })} />
              <TextRow label="Tiêu đề dòng 1" value={studySettings.path.titleLine1} lang={editLang} onChange={(titleLine1) => updateStudy({ ...studySettings, path: { ...studySettings.path, titleLine1 } })} />
              <TextRow label="Tiêu đề dòng 2" value={studySettings.path.titleLine2} lang={editLang} onChange={(titleLine2) => updateStudy({ ...studySettings, path: { ...studySettings.path, titleLine2 } })} />
              <div className="space-y-4 py-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-[#71717a]">
                    {studySettings.path.steps.length} bước · đang sửa bản {editLang === "vi" ? "Tiếng Việt" : "English"}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const next: StudyPathStep = {
                        number: String(studySettings.path.steps.length + 1).padStart(2, "0"),
                        title_vi: "Bước mới",
                        title_en: "New step",
                        desc_vi: "",
                        desc_en: "",
                        slug: "",
                        cta_vi: "Xem bài học",
                        cta_en: "Open lesson",
                      };
                      updateStudy({ ...studySettings, path: { ...studySettings.path, steps: [...studySettings.path.steps, next] } });
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#e2e0da] bg-white px-3 py-1.5 text-xs font-medium hover:bg-[#f2f1ed]"
                  >
                    <Plus className="size-3.5" /> Thêm bước
                  </button>
                </div>
                {studySettings.path.steps.map((step, idx) => (
                  <div key={idx} className="space-y-3 rounded-xl border border-[#e7e5e0] bg-[#fafaf8] p-4">
                    <div className="flex items-center justify-between">
                      <span className="rounded-md border border-[#e7e5e0] bg-white px-2 py-0.5 font-mono text-[0.68rem] font-semibold text-[#1f6f66]">
                        {step.number}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateStudy({
                            ...studySettings,
                            path: {
                              ...studySettings.path,
                              steps: studySettings.path.steps
                                .filter((_, i) => i !== idx)
                                .map((it, i) => ({ ...it, number: String(i + 1).padStart(2, "0") })),
                            },
                          })
                        }
                        className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-red-600"
                      >
                        <Trash2 className="size-3" /> Xóa
                      </button>
                    </div>
                    <input
                      value={editLang === "vi" ? step.title_vi : step.title_en}
                      onChange={(e) => {
                        const next = [...studySettings.path.steps];
                        next[idx] = editLang === "vi" ? { ...next[idx], title_vi: e.target.value } : { ...next[idx], title_en: e.target.value };
                        updateStudy({ ...studySettings, path: { ...studySettings.path, steps: next } });
                      }}
                      placeholder="Tiêu đề bước"
                      className={`${inputCls} font-medium`}
                    />
                    <textarea
                      rows={2}
                      value={editLang === "vi" ? step.desc_vi : step.desc_en}
                      onChange={(e) => {
                        const next = [...studySettings.path.steps];
                        next[idx] = editLang === "vi" ? { ...next[idx], desc_vi: e.target.value } : { ...next[idx], desc_en: e.target.value };
                        updateStudy({ ...studySettings, path: { ...studySettings.path, steps: next } });
                      }}
                      placeholder="Mô tả bước"
                      className={inputCls}
                    />
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        value={editLang === "vi" ? step.cta_vi : step.cta_en}
                        onChange={(e) => {
                          const next = [...studySettings.path.steps];
                          next[idx] = editLang === "vi" ? { ...next[idx], cta_vi: e.target.value } : { ...next[idx], cta_en: e.target.value };
                          updateStudy({ ...studySettings, path: { ...studySettings.path, steps: next } });
                        }}
                        placeholder="Chữ trên nút"
                        className={inputCls}
                      />
                      <input
                        value={step.slug}
                        onChange={(e) => {
                          const next = [...studySettings.path.steps];
                          next[idx] = { ...next[idx], slug: e.target.value };
                          updateStudy({ ...studySettings, path: { ...studySettings.path, steps: next } });
                        }}
                        placeholder="Slug bài học liên kết"
                        className={inputCls}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {activeTab === "study_about" && (
            <section className="divide-y divide-[#f0eee9] rounded-2xl border border-[#e7e5e0] bg-white px-6">
              <TextRow label="Eyebrow" value={studySettings.about.eyebrow} lang={editLang} onChange={(eyebrow) => updateStudy({ ...studySettings, about: { ...studySettings.about, eyebrow } })} />
              <TextRow label="Tiêu đề dòng 1" value={studySettings.about.titleLine1} lang={editLang} onChange={(titleLine1) => updateStudy({ ...studySettings, about: { ...studySettings.about, titleLine1 } })} />
              <TextRow label="Tiêu đề dòng 2" value={studySettings.about.titleLine2} lang={editLang} onChange={(titleLine2) => updateStudy({ ...studySettings, about: { ...studySettings.about, titleLine2 } })} />
              <TextRow label="Đoạn 1" value={studySettings.about.body1} lang={editLang} multiline onChange={(body1) => updateStudy({ ...studySettings, about: { ...studySettings.about, body1 } })} />
              <TextRow label="Đoạn 2" value={studySettings.about.body2} lang={editLang} multiline onChange={(body2) => updateStudy({ ...studySettings, about: { ...studySettings.about, body2 } })} />
              <TextRow label="Link về trang mẹ" value={studySettings.about.parentCta} lang={editLang} onChange={(parentCta) => updateStudy({ ...studySettings, about: { ...studySettings.about, parentCta } })} />
              <TextRow label="Link sang Portf Crochet" value={studySettings.about.crochetCta} lang={editLang} onChange={(crochetCta) => updateStudy({ ...studySettings, about: { ...studySettings.about, crochetCta } })} />
            </section>
          )}

          {activeTab === "study_faq" && (
            <section className="divide-y divide-[#f0eee9] rounded-2xl border border-[#e7e5e0] bg-white px-6">
              <TextRow label="Eyebrow" value={studySettings.faq.eyebrow} lang={editLang} onChange={(eyebrow) => updateStudy({ ...studySettings, faq: { ...studySettings.faq, eyebrow } })} />
              <TextRow label="Tiêu đề" value={studySettings.faq.title} lang={editLang} onChange={(title) => updateStudy({ ...studySettings, faq: { ...studySettings.faq, title } })} />
              <TextRow label="Phụ đề" value={studySettings.faq.subtitle} lang={editLang} onChange={(subtitle) => updateStudy({ ...studySettings, faq: { ...studySettings.faq, subtitle } })} />
              <FaqEditor items={studySettings.faq.items} lang={editLang} onChange={(items) => updateStudy({ ...studySettings, faq: { ...studySettings.faq, items } })} />
            </section>
          )}

          {activeTab === "study_contact" && isAdmin && (
            <section className="divide-y divide-[#f0eee9] rounded-2xl border border-[#e7e5e0] bg-white px-6">
              <SettingRow label="Instagram handle"><input value={studySettings.contact.instagramHandle} onChange={(e) => updateStudy({ ...studySettings, contact: { ...studySettings.contact, instagramHandle: e.target.value } })} className={inputCls} /></SettingRow>
              <SettingRow label="Link Instagram"><input value={studySettings.contact.instagramUrl} onChange={(e) => updateStudy({ ...studySettings, contact: { ...studySettings.contact, instagramUrl: e.target.value } })} className={inputCls} /></SettingRow>
              <SettingRow label="Email liên hệ"><input type="email" value={studySettings.contact.email} onChange={(e) => updateStudy({ ...studySettings, contact: { ...studySettings.contact, email: e.target.value } })} className={inputCls} /></SettingRow>
              <SettingRow label="URL trang mẹ"><input value={studySettings.contact.parentUrl} onChange={(e) => updateStudy({ ...studySettings, contact: { ...studySettings.contact, parentUrl: e.target.value } })} className={inputCls} /></SettingRow>
              <SettingRow label="URL Portf Crochet"><input value={studySettings.contact.crochetUrl} onChange={(e) => updateStudy({ ...studySettings, contact: { ...studySettings.contact, crochetUrl: e.target.value } })} className={inputCls} /></SettingRow>
              <TextRow label="Eyebrow" value={studySettings.contactSection.eyebrow} lang={editLang} onChange={(eyebrow) => updateStudy({ ...studySettings, contactSection: { ...studySettings.contactSection, eyebrow } })} />
              <TextRow label="Tiêu đề dòng 1" value={studySettings.contactSection.titleLine1} lang={editLang} onChange={(titleLine1) => updateStudy({ ...studySettings, contactSection: { ...studySettings.contactSection, titleLine1 } })} />
              <TextRow label="Tiêu đề dòng 2" value={studySettings.contactSection.titleLine2} lang={editLang} onChange={(titleLine2) => updateStudy({ ...studySettings, contactSection: { ...studySettings.contactSection, titleLine2 } })} />
              <TextRow label="Phụ đề" value={studySettings.contactSection.subtitle} lang={editLang} onChange={(subtitle) => updateStudy({ ...studySettings, contactSection: { ...studySettings.contactSection, subtitle } })} />
              <TextRow label="Mô tả Instagram" value={studySettings.contactSection.instagramDesc} lang={editLang} onChange={(instagramDesc) => updateStudy({ ...studySettings, contactSection: { ...studySettings.contactSection, instagramDesc } })} />
              <TextRow label="Mô tả Email" value={studySettings.contactSection.emailDesc} lang={editLang} onChange={(emailDesc) => updateStudy({ ...studySettings, contactSection: { ...studySettings.contactSection, emailDesc } })} />
            </section>
          )}

          {activeTab === "study_footer" && isAdmin && (
            <section className="divide-y divide-[#f0eee9] rounded-2xl border border-[#e7e5e0] bg-white px-6">
              <TextRow label="Mô tả ngắn" value={studySettings.footer.desc} lang={editLang} multiline onChange={(desc) => updateStudy({ ...studySettings, footer: { ...studySettings.footer, desc } })} />
              <TextRow label="Copyright" value={studySettings.footer.copyright} lang={editLang} onChange={(copyright) => updateStudy({ ...studySettings, footer: { ...studySettings.footer, copyright } })} />
              <TextRow label="Tagline" value={studySettings.footer.tagline} lang={editLang} onChange={(tagline) => updateStudy({ ...studySettings, footer: { ...studySettings.footer, tagline } })} />
            </section>
          )}
        </main>
      </div>

      {productModalOpen && session && (
        <CrochetProductModal
          initial={editingProduct}
          accessToken={session.access_token}
          onClose={() => setProductModalOpen(false)}
          onSaved={async (msg) => {
            await loadAllData();
            setNotice({ kind: "ok", text: msg });
          }}
        />
      )}

      {tutorialModalOpen && session && (
        <StudyTutorialModal
          initial={editingTutorial}
          accessToken={session.access_token}
          onClose={() => setTutorialModalOpen(false)}
          onSaved={async (msg) => {
            await loadAllData();
            setNotice({ kind: "ok", text: msg });
          }}
        />
      )}
    </div>
  );
}
