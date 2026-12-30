import Site from "@/components/landing/site";
import Dashboard from "@/components/weddings/dashboard";

export const metadata = { title: "My wedding invitations | Bondify", robots: { index: false } };

export default function Page() {
  return (
    <Site>
      <Dashboard />
    </Site>
  );
}
