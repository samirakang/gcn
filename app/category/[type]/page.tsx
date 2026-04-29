import { redirect } from "next/navigation";

export default async function CategoryRoot({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  redirect(`/category/${type}/page/1`);
}
