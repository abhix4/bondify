import Footer from "@/components/landing/footer";

export const metadata = {
  title: "Create Marriage Biodata PDF | Bondify",
  alternates: {
    canonical: "https://bondify.art/pricing",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <Footer />
    </>
  );
}
