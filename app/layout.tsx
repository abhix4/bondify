import localFont from "next/font/local";
import "./globals.css";
import "./print-fonts.css";
import { Toaster } from "@/components/ui/sonner";

const outfit = localFont({
  src: "../public/fonts/outfit.woff2",
  weight: "100 900",
  variable: "--font-outfit",
});

export const metadata = {
  title: "Free Marriage Biodata Maker | Bondify.art",
  description:
    "Create a marriage biodata for Indian families. Choose a template, add your details and download a free PDF.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={outfit.variable}>
      <body className="antialiased">
        {children}
        <Toaster mobileOffset={{ bottom: "calc(76px + env(safe-area-inset-bottom))" }} />
      </body>
    </html>
  );
}
