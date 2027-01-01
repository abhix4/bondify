"use client";
import { PageHero } from "@/components/landing/sunshine";
import Link from "next/link";
import { useShop } from "@/components/store/shop";
import { rupees } from "@/lib/store/model";

export default function PricingPage() {
  const { data, error } = useShop();
  const collections = [
    [
      "website",
      "Wedding websites",
      "/weddings",
      "Preview your site before you publish. A paid theme covers one website for 12 months from the first publication, with edits and guest RSVPs included. No automatic renewal.",
    ],
    [
      "video",
      "Video invitations",
      "/videos",
      "Try your photos, music and events. A paid template includes a clean video export and repeat edits for personal use.",
    ],
    [
      "biodata",
      "Biodata PDFs",
      "/templates",
      "Download an A4 PDF. Personal details, photos and imported files stay in your browser. Edit and export a purchased design again for personal use.",
    ],
  ];
  return (
    <>
      <PageHero title="Pricing">
        <p>Try every design for free. Choose a free template or pay once for a premium design.</p>
        <Link href="/purchases" className="app-button">
          My purchases ↗
        </Link>
      </PageHero>
      <article className="reading help">
        {error && (
          <p role="alert">Prices are currently unavailable. Please refresh before checkout.</p>
        )}
        {collections.map(([key, title, url, description]) => {
          const items = data?.items.filter((p) => p.key.startsWith(key + ":"));
          const amounts = items?.map((t) => t.price).filter(Boolean);
          return (
            <section key={key}>
              <h2>{title}</h2>
              {items && amounts && (
                <strong>
                  {items.length > amounts.length ? "Free designs" : ""}
                  {items.length > amounts.length && amounts.length > 0 ? " · " : ""}
                  {amounts.length > 0 ? "Premium from " + rupees(Math.min(...amounts)) : ""}
                </strong>
              )}
              <p>{description}</p>
              <Link href={url}>Browse {title.toLowerCase()} ↗</Link>
            </section>
          );
        })}
        <section>
          <h2>Payment and privacy</h2>
          <p>
            Check the total in rupees before paying through Razorpay. No sign-up is needed for PDF
            or video checkout. Publishing a website requires an email code. We save your receipt
            email, design, order and payment references to deliver your purchase and provide
            support.
          </p>
          <p>
            On this device a secure checkout cookie lets you access guest purchases for up to 30
            days. On a shared device, clear site data when finished after saving your files.
            Clearing site data also removes local drafts. To restore access elsewhere, verify your
            email in <Link href="/purchases">My purchases</Link>. Drafts do not transfer between
            devices.
          </p>
          <p>
            A failed export can be retried without buying again. Check our{" "}
            <Link href="/refund-policy">refund policy</Link> or{" "}
            <Link href="/contact-us">contact us</Link> for help.
          </p>
        </section>
      </article>
    </>
  );
}
