import Editor from "@/components/weddings/editor";

export const metadata = {
  title: "Design your wedding website | Bondify",
  robots: { index: false },
};

export default async function Create({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; theme?: string }>;
}) {
  const { id, theme } = await searchParams;
  return <Editor key={id || theme} id={id} theme={theme} />;
}
