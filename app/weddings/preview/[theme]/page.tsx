import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import InvitationPage from "@/components/weddings/invitation";
import { example, themeList, themes } from "@/lib/weddings/model";
import css from "@/components/weddings/studio.module.css";

export const metadata = { title: "Wedding invitation preview | Bondify", robots: { index: false } };
export default async function Preview({ params }: { params: Promise<{ theme: string }> }) {
  const { theme } = await params;
  const key = themeList.find((item) => item === theme);
  if (!key) notFound();
  return (
    <main>
      <header className={css.previewBar}>
        <Link href="/weddings">
          <ArrowLeft size={16} /> Designs
        </Link>
        <span>{themes[key].name}</span>
        <Link className={css.action} href={"/weddings/create?theme=" + key}>
          Use design <ArrowRight size={16} />
        </Link>
      </header>
      <InvitationPage data={example(key)} open={false} />
    </main>
  );
}
