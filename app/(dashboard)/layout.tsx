import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create Marriage Biodata PDF | Bondify",
  description:
    "Create a clean, professional marriage biodata PDF online. Customize templates, preview instantly, and download a print-ready biodata in minutes.",
  alternates: {
    canonical: "https://bondify.art/create",
  },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
