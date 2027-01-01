import { StoreProvider } from "@/components/store/shop";
import localFont from "next/font/local";
import "./globals.css";
import "./sunshine.css";
import "./buttons.css";
import "./dialogs.css";
import "./interactions.css";
import "./print-fonts.css";
import { Toaster } from "@/components/ui/sonner";
import { LocaleProvider } from "@/components/locale-provider";

const outfit = localFont({
  src: "../public/fonts/outfit.woff2",
  weight: "100 900",
  variable: "--font-outfit",
});

const caveatBrush = localFont({
  src: "../public/fonts/caveat-brush.woff2",
  weight: "700",
  variable: "--font-caveat-brush",
  preload: true,
  display: "fallback",
  adjustFontFallback: false,
});

export const metadata = {
  title: "Marriage Biodata, Wedding Websites & Invitation Videos | Bondify.art",
  description:
    "Create a marriage biodata PDF, invitation video or wedding website with Bondify. Choose a design, share your story, invite guests and collect RSVPs.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${outfit.variable} ${caveatBrush.variable}`}>
      <body className="antialiased">
        <LocaleProvider>
          <StoreProvider>{children}</StoreProvider>
          <Toaster mobileOffset={{ bottom: "calc(76px + env(safe-area-inset-bottom))" }} />
        </LocaleProvider>
      </body>
    </html>
  );
}
