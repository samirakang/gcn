import type { Metadata } from "next";
import "@/src/index.css";
import AppToaster from "@/components/AppToaster";

export const metadata: Metadata = {
  title: "Gulf Contract News",
  description: "The GCC's most trusted construction intelligence.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <AppToaster />
      </body>
    </html>
  );
}
