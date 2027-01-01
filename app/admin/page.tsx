import { StoreAccount } from "@/components/store/account";
import Admin from "@/components/store/admin";
export const metadata = { title: "Manage the template store | Bondify", robots: { index: false } };
export default function Page() {
  return (
    <StoreAccount admin>
      <Admin />
    </StoreAccount>
  );
}
