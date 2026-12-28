import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-be-vietnam-pro",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Portf Admin — Quản trị hệ sinh thái",
  description: "Bảng điều khiển nội bộ cho Portf Crochet và Portf Study.",
  icons: {
    icon: "/portf-admin-icon.svg",
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={`${beVietnamPro.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#f7f5ef] text-[#11110f] font-sans">
        {children}
      </body>
    </html>
  );
}
