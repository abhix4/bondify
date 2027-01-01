import { StoreAccount, Purchases } from "@/components/store/account";
export const metadata = { title: "My purchases | Bondify", robots: { index: false } };
export default function Page() {
  return (
    <StoreAccount>
      <Purchases />
    </StoreAccount>
  );
}
