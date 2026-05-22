import AdminLoginForm from "@/components/admin/AdminLoginForm";
import { Suspense } from "react";

export const metadata = {
  title: "Admin Login | Gulf Contract News",
  robots: "noindex, nofollow",
};

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen bg-background gcn-grid-pattern flex items-center justify-center px-4">
      <div className="relative w-full max-w-md">
        <div className="absolute inset-0 gcn-shimmer rounded-lg" />
        <div className="relative gcn-card gcn-gold-border-gradient p-8">
          <h1 className="font-heading text-[28px] text-foreground mb-2">Admin Login</h1>
          <p className="text-[14px] font-body text-muted-foreground mb-6">
            Sign in with your authorized Gulf Contract News account.
          </p>
          <Suspense fallback={<p className="text-muted-foreground text-[14px]">Loading…</p>}>
            <AdminLoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
