import AdminDashboard from "@/components/admin/AdminDashboard";
import { getAdminUser } from "@/lib/admin-auth";
import { redirect } from "next/navigation";

export const metadata = {
  title: "Admin Dashboard | Gulf Contract News",
  robots: "noindex, nofollow",
};

export default async function AdminDashboardPage() {
  const admin = await getAdminUser();
  if (!admin) redirect("/adminlogin");

  return <AdminDashboard adminEmail={admin.user.email ?? ""} />;
}
