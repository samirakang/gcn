"use client";

import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";

export default function ConfirmedToast() {
  const searchParams = useSearchParams();
  const shown = useRef(false);

  useEffect(() => {
    if (shown.current) return;
    if (searchParams?.get("confirmed") === "true") {
      toast.success("Alerts confirmed. You will now receive Gulf Contract News updates.");
      shown.current = true;
    }
  }, [searchParams]);

  return null;
}
