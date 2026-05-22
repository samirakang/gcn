import { getAdminUser } from "@/lib/admin-auth";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

export async function POST() {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  revalidatePath("/");

  return NextResponse.json({ success: true, revalidated: true });
}
