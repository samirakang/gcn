"use client";

import { useEffect, useMemo, useState } from "react";

interface Item {
  id: string;
  text: string;
}

export default function BreakingTicker({ initialItems }: { initialItems: Item[] }) {
  const [items, setItems] = useState<Item[]>(initialItems);
  useEffect(() => {
    const run = async () => {
      const res = await fetch("/api/ticker");
      if (!res.ok) return;
      const data = (await res.json()) as { items: Item[] };
      setItems(data.items);
    };
    const interval = setInterval(run, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);
  const content = useMemo(() => (items.length ? items.map((i) => i.text).join(" • ") : "No contract headlines yet"), [items]);
  return (
    <div className="w-full h-9 bg-secondary flex items-center overflow-hidden border-l-[3px] border-primary">
      <span className="text-[11px] font-bold text-primary px-4 shrink-0 uppercase tracking-wider">Latest:</span>
      <div className="overflow-hidden flex-1 relative">
        <div className="gcn-ticker-scroll flex items-center whitespace-nowrap">
          <span className="text-[12px] font-body text-muted-foreground">{content}</span>
          <span className="text-primary mx-6">•</span>
          <span className="text-[12px] font-body text-muted-foreground">{content}</span>
        </div>
      </div>
    </div>
  );
}
