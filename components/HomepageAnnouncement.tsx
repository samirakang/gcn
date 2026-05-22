import type { HomepageAnnouncement } from "@/lib/homepage-cms";

type Props = {
  announcement: HomepageAnnouncement | null;
};

export default function HomepageAnnouncementBanner({ announcement }: Props) {
  if (!announcement?.is_active || !announcement.title) return null;

  return (
    <section className="bg-gcn-navy-light border-y border-border">
      <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="font-heading text-[18px] text-primary mb-1">{announcement.title}</h2>
          {announcement.message ? (
            <p className="text-[14px] font-body text-muted-foreground">{announcement.message}</p>
          ) : null}
        </div>
        {announcement.button_text && announcement.button_url ? (
          <a
            href={announcement.button_url}
            className="gcn-gold-button shrink-0 text-center"
            target={announcement.button_url.startsWith("http") ? "_blank" : undefined}
            rel={announcement.button_url.startsWith("http") ? "noopener noreferrer" : undefined}
          >
            {announcement.button_text}
          </a>
        ) : null}
      </div>
    </section>
  );
}
