import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-gcn-footer border-t border-border">
      <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
          {/* Col 1 */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="font-heading text-[20px] font-bold text-primary">GCN</span>
              <span className="w-px h-5 bg-primary/40" />
              <span className="text-[12px] font-body text-muted-foreground">Gulf Contract News</span>
            </div>
            <p className="text-[13px] text-gcn-text-tertiary mb-4 leading-relaxed">
              The GCC's Most Trusted Construction Intelligence
            </p>
            <div className="flex items-center gap-3">
              {["LinkedIn", "X", "RSS"].map((s) => (
                <span key={s} className="text-[11px] text-primary font-body hover:text-gcn-gold-hover cursor-pointer transition-colors duration-200">
                  {s}
                </span>
              ))}
            </div>
          </div>

          {/* Col 2 */}
          <div>
            <h4 className="text-[11px] font-body text-primary uppercase tracking-[2px] mb-4 font-semibold">Coverage</h4>
            <div className="space-y-2">
              {["🇦🇪 UAE", "🇸🇦 Saudi Arabia", "🇶🇦 Qatar", "🇰🇼 Kuwait", "🇴🇲 Oman", "🇧🇭 Bahrain"].map((c) => (
                <Link key={c} to="/" className="block text-[13px] text-muted-foreground hover:text-foreground transition-colors duration-200">
                  {c}
                </Link>
              ))}
            </div>
          </div>

          {/* Col 3 */}
          <div>
            <h4 className="text-[11px] font-body text-primary uppercase tracking-[2px] mb-4 font-semibold">Categories</h4>
            <div className="space-y-2">
              {["Contract Awards", "Tenders", "EPC", "Infrastructure", "Dredging", "Real Estate"].map((c) => (
                <Link key={c} to="/" className="block text-[13px] text-muted-foreground hover:text-foreground transition-colors duration-200">
                  {c}
                </Link>
              ))}
            </div>
          </div>

          {/* Col 4 */}
          <div>
            <h4 className="text-[11px] font-body text-primary uppercase tracking-[2px] mb-4 font-semibold">Company</h4>
            <div className="space-y-2">
              {["About Us", "Editorial Policy", "Contact", "Advertise With Us", "RSS Feed", "Privacy Policy"].map((c) => (
                <Link key={c} to="/" className="block text-[13px] text-muted-foreground hover:text-foreground transition-colors duration-200">
                  {c}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-border pt-6 flex flex-col sm:flex-row justify-between items-center gap-2">
          <p className="text-[11px] text-gcn-text-tertiary text-center sm:text-left">
            © 2026 Gulf Contract News. All rights reserved. Independent construction intelligence for the GCC.
          </p>
          <p className="text-[11px] text-gcn-text-tertiary">
            Not affiliated with any government or contractor entity
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
