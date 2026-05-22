import type { HomepageSettings } from "@/lib/homepage-cms";

type Props = {
  settings: HomepageSettings | null;
};

export default function EditorsNote({ settings }: Props) {
  if (!settings?.editors_note_active || !settings.editors_note_title) return null;

  return (
    <section className="max-w-[1400px] mx-auto px-4 lg:px-8 pb-8">
      <div className="gcn-card gcn-gold-border-gradient">
        <p className="text-[11px] uppercase tracking-wider text-gcn-text-tertiary mb-2">Editor&apos;s Note</p>
        <h3 className="font-heading text-[20px] text-foreground mb-3">{settings.editors_note_title}</h3>
        {settings.editors_note_body ? (
          <p className="text-[14px] font-body text-muted-foreground whitespace-pre-line leading-relaxed">
            {settings.editors_note_body}
          </p>
        ) : null}
      </div>
    </section>
  );
}
