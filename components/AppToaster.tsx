"use client";

import { Toaster } from "sonner";

export default function AppToaster() {
  return (
    <Toaster
      position="top-right"
      richColors
      toastOptions={{
        style: {
          background: "#1a2636",
          color: "#f2eadf",
          border: "1px solid rgba(201,168,76,0.25)",
        },
      }}
    />
  );
}
