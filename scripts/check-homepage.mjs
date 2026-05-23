const r = await fetch("http://localhost:3000");
const h = await r.text();
console.log("status", r.status);
console.log("has_css_bundle", h.includes("/_next/static/css"));
console.log("has_gcn_card", h.includes("gcn-card"));
console.log("has_hero", h.includes("Today's Gulf Construction"));
console.log("has_market_watch", h.includes("Regional Market Watch"));
console.log("has_announcement", h.includes("GCC Contract Intelligence"));
console.log("has_muted_bg", h.includes("bg-muted") && !h.includes("gcn-grid-pattern"));
