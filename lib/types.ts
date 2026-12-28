export type ProductCategory = "bags" | "flowers" | "amigurumi" | "accessories" | "custom";
export type ProductStatus = "in_stock" | "made_to_order" | "custom_only" | "sold_out";

export interface MaintenanceConfig {
  enabled: boolean;
  title: LocalizedText;
  message: LocalizedText;
  eta: LocalizedText;
}

export interface CrochetProduct {
  id: string;
  slug: string;
  code: string;
  category: ProductCategory;
  status: ProductStatus;
  title_vi: string;
  title_en: string;
  summary_vi: string;
  summary_en: string;
  description_vi: string;
  description_en: string;
  price_vnd: number | null;
  price_note_vi?: string | null;
  price_note_en?: string | null;
  image_url: string;
  material_vi: string;
  material_en: string;
  size_vi: string;
  size_en: string;
  lead_time_vi: string;
  lead_time_en: string;
  colors: string[];
  featured: boolean;
  sort_order: number;
  created_at?: string;
}

export interface CrochetSampleRequest {
  id: string;
  product_code?: string | null;
  customer_name: string;
  contact_channel: string;
  contact_value: string;
  sample_title: string;
  category: ProductCategory;
  preferred_colors: string;
  reference_url?: string | null;
  notes: string;
  status: "new" | "reviewed" | "quoted" | "done";
  created_at: string;
}

export type TutorialFormat = "photo" | "video";
export type TutorialLevel = "beginner" | "intermediate";
export type TutorialTopic = "basics" | "bags" | "flowers" | "amigurumi" | "accessories";

export interface TutorialAbbreviation {
  code: string;
  meaning_vi: string;
  meaning_en: string;
}

export interface TutorialStep {
  number: string;
  title_vi: string;
  title_en: string;
  body_vi: string;
  body_en: string;
  image?: string;
  tip_vi?: string;
  tip_en?: string;
}

export interface StudyTutorial {
  id: string;
  slug: string;
  code: string;
  format: TutorialFormat;
  level: TutorialLevel;
  topic: TutorialTopic;
  title_vi: string;
  title_en: string;
  summary_vi: string;
  summary_en: string;
  cover_image: string;
  duration_or_read_vi: string;
  duration_or_read_en: string;
  published_at: string;
  video_embed_url?: string | null;
  materials_vi: string[];
  materials_en: string[];
  abbreviations: TutorialAbbreviation[];
  steps: TutorialStep[];
  published: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface LocalizedText {
  vi: string;
  en: string;
}

export interface SiteMetric {
  value: string;
  label_vi: string;
  label_en: string;
}

export interface CareItem {
  number: string;
  title_vi: string;
  title_en: string;
  summary_vi: string;
  summary_en: string;
  detail_vi: string;
  detail_en: string;
}

export interface StudyPathStep {
  number: string;
  title_vi: string;
  title_en: string;
  desc_vi: string;
  desc_en: string;
  slug: string;
  cta_vi: string;
  cta_en: string;
}

export interface AnnouncementConfig {
  enabled: boolean;
  text: LocalizedText;
  ctaLabel: LocalizedText;
  href: string;
}

export interface SeoConfig {
  title: LocalizedText;
  description: LocalizedText;
  ogImage: string;
}

export interface CrochetSiteSettings {
  maintenance: MaintenanceConfig;
  announcement: AnnouncementConfig;
  seo: SeoConfig;
  contact: {
    instagramHandle: string;
    instagramUrl: string;
    email: string;
    parentUrl: string;
    siteUrl: string;
    domainLabel: string;
  };
  hero: {
    eyebrow: LocalizedText;
    titleLine1: LocalizedText;
    titleLine2: LocalizedText;
    description: LocalizedText;
    secondaryCta: LocalizedText;
    headerCta: LocalizedText;
    imageUrl: string;
    imageEyebrow: LocalizedText;
    imageTitle: LocalizedText;
  };
  overview: {
    eyebrow: LocalizedText;
    titleLine1: LocalizedText;
    titleLine2: LocalizedText;
    aside: LocalizedText;
    metrics: SiteMetric[];
  };
  collection: {
    eyebrow: LocalizedText;
    titleLine1: LocalizedText;
    titleLine2: LocalizedText;
    subtitle: LocalizedText;
  };
  about: {
    eyebrow: LocalizedText;
    titleLine1: LocalizedText;
    titleLine2: LocalizedText;
    body1: LocalizedText;
    body2: LocalizedText;
    backCta: LocalizedText;
  };
  care: {
    eyebrow: LocalizedText;
    title: LocalizedText;
    subtitle: LocalizedText;
    items: CareItem[];
  };
  contactSection: {
    eyebrow: LocalizedText;
    titleLine1: LocalizedText;
    titleLine2: LocalizedText;
    subtitle: LocalizedText;
    instagramDesc: LocalizedText;
    emailDesc: LocalizedText;
  };
  footer: {
    desc: LocalizedText;
    copyright: LocalizedText;
    tagline: LocalizedText;
  };
}

export interface StudySiteSettings {
  maintenance: MaintenanceConfig;
  announcement: AnnouncementConfig;
  seo: SeoConfig;
  contact: {
    instagramHandle: string;
    instagramUrl: string;
    email: string;
    parentUrl: string;
    crochetUrl: string;
  };
  hero: {
    eyebrow: LocalizedText;
    titleLine1: LocalizedText;
    titleLine2: LocalizedText;
    description: LocalizedText;
    headerCta: LocalizedText;
    secondaryCta: LocalizedText;
    imageUrl: string;
    imageEyebrow: LocalizedText;
    imageTitle: LocalizedText;
  };
  overview: {
    eyebrow: LocalizedText;
    titleLine1: LocalizedText;
    titleLine2: LocalizedText;
    aside: LocalizedText;
    metrics: SiteMetric[];
  };
  library: {
    eyebrow: LocalizedText;
    titleLine1: LocalizedText;
    titleLine2: LocalizedText;
    subtitle: LocalizedText;
  };
  path: {
    eyebrow: LocalizedText;
    titleLine1: LocalizedText;
    titleLine2: LocalizedText;
    steps: StudyPathStep[];
  };
  about: {
    eyebrow: LocalizedText;
    titleLine1: LocalizedText;
    titleLine2: LocalizedText;
    body1: LocalizedText;
    body2: LocalizedText;
    parentCta: LocalizedText;
    crochetCta: LocalizedText;
  };
  faq: {
    eyebrow: LocalizedText;
    title: LocalizedText;
    subtitle: LocalizedText;
    items: CareItem[];
  };
  contactSection: {
    eyebrow: LocalizedText;
    titleLine1: LocalizedText;
    titleLine2: LocalizedText;
    subtitle: LocalizedText;
    instagramDesc: LocalizedText;
    emailDesc: LocalizedText;
  };
  footer: {
    desc: LocalizedText;
    copyright: LocalizedText;
    tagline: LocalizedText;
  };
}

export const defaultCrochetSettings: CrochetSiteSettings = {
  maintenance: {
    enabled: false,
    title: {
      vi: "Portf Crochet đang tạm nghỉ bảo trì.",
      en: "Portf Crochet is taking a short break.",
    },
    message: {
      vi: "Tụi mình đang cập nhật thêm mẫu len mới và tối ưu trải nghiệm xem sản phẩm. Bạn vẫn có thể nhắn trực tiếp qua Instagram hoặc Email nhé!",
      en: "We are refreshing new handmade pieces and polishing the showcase. You can still reach us via Instagram or Email!",
    },
    eta: { vi: "Sẽ quay lại sớm nhất có thể", en: "Back online shortly" },
  },
  announcement: {
    enabled: false,
    text: {
      vi: "Đang nhận đặt trước các mẫu hoa len & quà tặng thủ công.",
      en: "Now accepting pre-orders for handmade crochet flowers & gifts.",
    },
    ctaLabel: { vi: "Xem ngay", en: "View" },
    href: "#collection",
  },
  seo: {
    title: {
      vi: "Portf Crochet — Thủ công từ sợi len",
      en: "Portf Crochet — Handmade Crochet Studio",
    },
    description: {
      vi: "Trưng bày túi len, hoa len, thú bông amigurumi và phụ kiện thủ công thuộc hệ sinh thái Portf.",
      en: "Handmade crochet bags, flowers, amigurumi, and gifts inside the Portf ecosystem.",
    },
    ogImage: "/images/hero-crochet.jpg",
  },
  contact: {
    instagramHandle: "@dii.khnah",
    instagramUrl: "https://www.instagram.com/dii.khnah/",
    email: "contact@portf.io.vn",
    parentUrl: "https://portf.io.vn",
    siteUrl: "https://crochet.portf.io.vn",
    domainLabel: "crochet.portf.io.vn",
  },
  hero: {
    eyebrow: { vi: "Một góc thủ công thuộc Portf", en: "A handmade corner of Portf" },
    titleLine1: { vi: "Đan từng mũi nhỏ.", en: "Stitched by hand." },
    titleLine2: { vi: "Gói trọn yêu thương.", en: "Made to be kept." },
    description: { vi: "", en: "" },
    secondaryCta: { vi: "Xem bộ sưu tập", en: "Browse collection" },
    headerCta: { vi: "Đặt làm riêng", en: "Custom order" },
    imageUrl: "/images/hero-crochet.jpg",
    imageEyebrow: { vi: "Thủ công từ TP. Hồ Chí Minh", en: "Handcrafted in Ho Chi Minh City" },
    imageTitle: { vi: "Sợi cotton mềm · Hoàn thiện bằng tay", en: "Soft cotton yarn" },
  },
  overview: {
    eyebrow: { vi: "Tổng quan", en: "Overview" },
    titleLine1: { vi: "Móc bằng tay.", en: "Slow-made craft." },
    titleLine2: { vi: "Làm để giữ lâu.", en: "Built to last." },
    aside: { vi: "", en: "" },
    metrics: [
      { value: "100%", label_vi: "móc tay thủ công", label_en: "handmade crochet" },
      { value: "04+", label_vi: "nhóm sản phẩm sẵn", label_en: "ready categories" },
      { value: "Custom", label_vi: "làm theo ý tưởng riêng", label_en: "made to your brief" },
      { value: "HCMC", label_vi: "thực hiện tại Việt Nam", label_en: "crafted in Vietnam" },
    ],
  },
  collection: {
    eyebrow: { vi: "01 — Bộ sưu tập", en: "01 — Collection" },
    titleLine1: { vi: "Sẵn hàng &", en: "Ready pieces &" },
    titleLine2: { vi: "nhận đặt móc.", en: "custom slots." },
    subtitle: { vi: "", en: "" },
  },
  about: {
    eyebrow: { vi: "02 — Về dự án con", en: "02 — Sub-project story" },
    titleLine1: { vi: "Một nhánh sáng tạo", en: "A tactile branch of" },
    titleLine2: { vi: "nuôi dưỡng hệ sinh thái Portf.", en: "the Portf ecosystem." },
    body1: { vi: "", en: "" },
    body2: { vi: "", en: "" },
    backCta: { vi: "Khám phá trang mẹ portf.io.vn", en: "Visit parent site portf.io.vn" },
  },
  care: {
    eyebrow: { vi: "03 — Hướng dẫn & Hỏi đáp", en: "03 — Care & FAQ" },
    title: { vi: "Chăm sóc sản phẩm len.", en: "Keeping your pieces lovely." },
    subtitle: { vi: "", en: "" },
    items: [],
  },
  contactSection: {
    eyebrow: { vi: "Sẵn sàng lắng nghe bạn", en: "Always happy to chat" },
    titleLine1: { vi: "Chọn một món xinh.", en: "Claim a ready piece." },
    titleLine2: { vi: "Hoặc đặt làm riêng.", en: "Or dream up your own." },
    subtitle: { vi: "", en: "" },
    instagramDesc: { vi: "Xem thêm hình & reels", en: "More shots & reels" },
    emailDesc: { vi: "Hợp tác & đặt số lượng lớn", en: "Collabs & bulk orders" },
  },
  footer: {
    desc: { vi: "", en: "" },
    copyright: { vi: "© 2026 Portf Crochet", en: "© 2026 Portf Crochet" },
    tagline: { vi: "Thủ công · Tối giản", en: "Handmade · Minimal" },
  },
};

export const defaultStudySettings: StudySiteSettings = {
  maintenance: {
    enabled: false,
    title: {
      vi: "Portf Study đang cập nhật bài học mới.",
      en: "Portf Study is updating new lessons.",
    },
    message: {
      vi: "Tụi mình đang biên tập thêm video và hướng dẫn ảnh từng bước. Trong lúc chờ, bạn vẫn có thể nhắn gợi ý bài học qua Instagram hoặc Email nhé!",
      en: "We are polishing new video walkthroughs and photo guides. Feel free to suggest a lesson on Instagram or Email!",
    },
    eta: { vi: "Sẽ sớm mở lại", en: "Back online soon" },
  },
  announcement: {
    enabled: false,
    text: {
      vi: "Vừa ra mắt loạt bài hướng dẫn móc len cơ bản cho người mới.",
      en: "New beginner-friendly crochet guides are live now.",
    },
    ctaLabel: { vi: "Học ngay", en: "Explore" },
    href: "#tutorials",
  },
  seo: {
    title: {
      vi: "Portf Study — Hướng dẫn móc len bằng ảnh & video",
      en: "Portf Study — Learn to Crochet, Stitch by Stitch",
    },
    description: {
      vi: "Thư viện bài viết ảnh từng bước và video hướng dẫn móc len miễn phí thuộc hệ sinh thái Portf.",
      en: "Free photo and video crochet tutorials inside the Portf ecosystem.",
    },
    ogImage: "/images/product-amigurumi.jpg",
  },
  contact: {
    instagramHandle: "@dii.khnah",
    instagramUrl: "https://www.instagram.com/dii.khnah/",
    email: "contact@portf.io.vn",
    parentUrl: "https://portf.io.vn",
    crochetUrl: "https://crochet.portf.io.vn",
  },
  hero: {
    eyebrow: { vi: "Góc học móc len miễn phí", en: "Free crochet learning hub" },
    titleLine1: { vi: "Học móc len.", en: "Learn to crochet." },
    titleLine2: { vi: "Từng mũi một.", en: "Stitch by stitch." },
    description: {
      vi: "Portf Study tổng hợp bài viết hình ảnh chi tiết và video hướng dẫn móc len từ cơ bản đến thực hành — hoàn toàn miễn phí.",
      en: "Portf Study gathers clear step-by-step photo guides and video crochet tutorials—completely free.",
    },
    headerCta: { vi: "Bắt đầu học", en: "Start learning" },
    secondaryCta: { vi: "Khám phá bài học", en: "Explore tutorials" },
    imageUrl: "/images/product-amigurumi.jpg",
    imageEyebrow: { vi: "Bài ảnh & Video hướng dẫn", en: "Photo & Video Guides" },
    imageTitle: {
      vi: "Chậm rãi, rõ mũi, dễ thực hành tại nhà",
      en: "Slow, clear stitches you can follow at home",
    },
  },
  overview: {
    eyebrow: { vi: "Tổng quan", en: "Overview" },
    titleLine1: { vi: "Học từ số 0.", en: "Start from zero." },
    titleLine2: { vi: "Tự tay làm nên.", en: "Make something real." },
    aside: { vi: "", en: "" },
    metrics: [
      { value: "0đ", label_vi: "học hoàn toàn miễn phí", label_en: "open learning for everyone" },
      { value: "Ảnh", label_vi: "hướng dẫn từng bước", label_en: "step-by-step photo guides" },
      { value: "Video", label_vi: "quay chậm dễ theo dõi", label_en: "slow visual walkthroughs" },
      { value: "HCMC", label_vi: "hệ sinh thái Portf", label_en: "part of the Portf ecosystem" },
    ],
  },
  library: {
    eyebrow: { vi: "01 — Thư viện bài hướng dẫn", en: "01 — Tutorial library" },
    titleLine1: { vi: "Đọc bài ảnh &", en: "Photo guides &" },
    titleLine2: { vi: "xem video từng bước.", en: "step-by-step videos." },
    subtitle: { vi: "", en: "" },
  },
  path: {
    eyebrow: { vi: "02 — Lộ trình cho người mới", en: "02 — Beginner path" },
    titleLine1: { vi: "Ba bước để", en: "Three steps to" },
    titleLine2: { vi: "hoàn thành món đầu tay.", en: "your very first piece." },
    steps: [],
  },
  about: {
    eyebrow: { vi: "03 — Về Portf Study", en: "03 — About Portf Study" },
    titleLine1: { vi: "Góc chia sẻ kỹ năng", en: "An open skill-sharing hub" },
    titleLine2: { vi: "trong hệ sinh thái Portf.", en: "inside the Portf ecosystem." },
    body1: { vi: "", en: "" },
    body2: { vi: "", en: "" },
    parentCta: { vi: "Về trang mẹ portf.io.vn", en: "Visit portf.io.vn" },
    crochetCta: { vi: "Ghé Portf Crochet", en: "Visit Portf Crochet" },
  },
  faq: {
    eyebrow: { vi: "04 — Hỏi đáp nhanh", en: "04 — Quick FAQ" },
    title: { vi: "Dành cho người mới bắt đầu.", en: "Before your first stitch." },
    subtitle: { vi: "", en: "" },
    items: [],
  },
  contactSection: {
    eyebrow: { vi: "Đề xuất bài học mới", en: "Suggest a lesson" },
    titleLine1: { vi: "Cần hướng dẫn thêm?", en: "Stuck on a stitch?" },
    titleLine2: { vi: "Nhắn cho tụi mình.", en: "Say hello." },
    subtitle: { vi: "", en: "" },
    instagramDesc: { vi: "Hỏi nhanh & xem clip ngắn", en: "Quick questions & short reels" },
    emailDesc: { vi: "Gửi ảnh bài tập hoặc đề xuất hướng dẫn", en: "Share photos or suggest a topic" },
  },
  footer: {
    desc: { vi: "", en: "" },
    copyright: { vi: "© 2026 Portf Study", en: "© 2026 Portf Study" },
    tagline: { vi: "Học mở · Ảnh & Video", en: "Open learning · Photo & Video" },
  },
};

export function mergeCrochetSettings(
  partial?: Partial<CrochetSiteSettings> | null
): CrochetSiteSettings {
  if (!partial) return defaultCrochetSettings;
  return {
    maintenance: {
      enabled: Boolean(partial.maintenance?.enabled),
      title: partial.maintenance?.title ?? defaultCrochetSettings.maintenance.title,
      message: partial.maintenance?.message ?? defaultCrochetSettings.maintenance.message,
      eta: partial.maintenance?.eta ?? defaultCrochetSettings.maintenance.eta,
    },
    announcement: {
      enabled: Boolean(partial.announcement?.enabled),
      text: partial.announcement?.text ?? defaultCrochetSettings.announcement.text,
      ctaLabel: partial.announcement?.ctaLabel ?? defaultCrochetSettings.announcement.ctaLabel,
      href: partial.announcement?.href ?? defaultCrochetSettings.announcement.href,
    },
    seo: {
      title: partial.seo?.title ?? defaultCrochetSettings.seo.title,
      description: partial.seo?.description ?? defaultCrochetSettings.seo.description,
      ogImage: partial.seo?.ogImage ?? defaultCrochetSettings.seo.ogImage,
    },
    contact: { ...defaultCrochetSettings.contact, ...(partial.contact ?? {}) },
    hero: { ...defaultCrochetSettings.hero, ...(partial.hero ?? {}) },
    overview: {
      ...defaultCrochetSettings.overview,
      ...(partial.overview ?? {}),
      metrics:
        Array.isArray(partial.overview?.metrics) && partial.overview.metrics.length > 0
          ? partial.overview.metrics
          : defaultCrochetSettings.overview.metrics,
    },
    collection: { ...defaultCrochetSettings.collection, ...(partial.collection ?? {}) },
    about: { ...defaultCrochetSettings.about, ...(partial.about ?? {}) },
    care: {
      ...defaultCrochetSettings.care,
      ...(partial.care ?? {}),
      items: Array.isArray(partial.care?.items) ? partial.care.items : [],
    },
    contactSection: {
      ...defaultCrochetSettings.contactSection,
      ...(partial.contactSection ?? {}),
    },
    footer: { ...defaultCrochetSettings.footer, ...(partial.footer ?? {}) },
  };
}

export function mergeStudySettings(
  partial?: Partial<StudySiteSettings> | null
): StudySiteSettings {
  if (!partial) return defaultStudySettings;
  return {
    maintenance: {
      enabled: Boolean(partial.maintenance?.enabled),
      title: partial.maintenance?.title ?? defaultStudySettings.maintenance.title,
      message: partial.maintenance?.message ?? defaultStudySettings.maintenance.message,
      eta: partial.maintenance?.eta ?? defaultStudySettings.maintenance.eta,
    },
    announcement: {
      enabled: Boolean(partial.announcement?.enabled),
      text: partial.announcement?.text ?? defaultStudySettings.announcement.text,
      ctaLabel: partial.announcement?.ctaLabel ?? defaultStudySettings.announcement.ctaLabel,
      href: partial.announcement?.href ?? defaultStudySettings.announcement.href,
    },
    seo: {
      title: partial.seo?.title ?? defaultStudySettings.seo.title,
      description: partial.seo?.description ?? defaultStudySettings.seo.description,
      ogImage: partial.seo?.ogImage ?? defaultStudySettings.seo.ogImage,
    },
    contact: { ...defaultStudySettings.contact, ...(partial.contact ?? {}) },
    hero: { ...defaultStudySettings.hero, ...(partial.hero ?? {}) },
    overview: {
      ...defaultStudySettings.overview,
      ...(partial.overview ?? {}),
      metrics:
        Array.isArray(partial.overview?.metrics) && partial.overview.metrics.length > 0
          ? partial.overview.metrics
          : defaultStudySettings.overview.metrics,
    },
    library: { ...defaultStudySettings.library, ...(partial.library ?? {}) },
    path: {
      ...defaultStudySettings.path,
      ...(partial.path ?? {}),
      steps: Array.isArray(partial.path?.steps) ? partial.path.steps : [],
    },
    about: { ...defaultStudySettings.about, ...(partial.about ?? {}) },
    faq: {
      ...defaultStudySettings.faq,
      ...(partial.faq ?? {}),
      items: Array.isArray(partial.faq?.items) ? partial.faq.items : [],
    },
    contactSection: {
      ...defaultStudySettings.contactSection,
      ...(partial.contactSection ?? {}),
    },
    footer: { ...defaultStudySettings.footer, ...(partial.footer ?? {}) },
  };
}

export const productCategoryLabels: Record<ProductCategory, string> = {
  bags: "Túi & Ví",
  flowers: "Hoa len",
  amigurumi: "Thú bông",
  accessories: "Phụ kiện",
  custom: "Theo yêu cầu",
};

export const productStatusLabels: Record<ProductStatus, string> = {
  in_stock: "Có sẵn",
  made_to_order: "Đặt móc",
  custom_only: "Nhận custom",
  sold_out: "Tạm hết",
};

export const tutorialTopicLabels: Record<TutorialTopic, string> = {
  basics: "Kỹ thuật cơ bản",
  bags: "Túi & Ví",
  flowers: "Hoa len",
  amigurumi: "Thú bông",
  accessories: "Phụ kiện",
};
