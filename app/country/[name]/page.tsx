import { redirect } from "next/navigation";

export default async function CountryRoot({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  redirect(`/country/${name}/page/1`);
}
