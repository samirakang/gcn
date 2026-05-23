import type { HomepageSettings } from "@/lib/homepage-cms";

type Props = {
  settings: HomepageSettings | null;
};

export default function HomepageCta({ settings }: Props) {
  if (!settings?.primary_button_text && !settings?.secondary_button_text) return null;

  return (
    <section className="max-w-[1400px] mx-auto px-4 lg:px-8 py-6 border-t border-border/50">
      <div className="flex flex-wrap gap-4 justify-center">
        {settings.primary_button_text && settings.primary_button_url ? (
          <a href={settings.primary_button_url} className="gcn-gold-button">
            {settings.primary_button_text}
          </a>
        ) : null}
        {settings.secondary_button_text && settings.secondary_button_url ? (
          <a
            href={settings.secondary_button_url}
            className="inline-flex items-center justify-center px-6 py-2.5 rounded-md border border-border text-[14px] font-body text-foreground hover:border-primary/50 transition-colors"
          >
            {settings.secondary_button_text}
          </a>
        ) : null}
      </div>
    </section>
  );
}
