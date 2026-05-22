"use client";

import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

type Sponsor = {
  id: string;
  name: string;
  description: string;
  logo_url: string;
  website_url: string;
  display_order: number;
  is_active: boolean;
};

type Announcement = {
  id: string;
  title: string;
  message: string;
  button_text: string;
  button_url: string;
  is_active: boolean;
};

type Settings = {
  primary_button_text: string;
  primary_button_url: string;
  secondary_button_text: string;
  secondary_button_url: string;
  editors_note_title: string;
  editors_note_body: string;
  editors_note_active: boolean;
};

const emptySponsor = (): Sponsor => ({
  id: "",
  name: "",
  description: "",
  logo_url: "",
  website_url: "",
  display_order: 0,
  is_active: true,
});

const emptyAnnouncement = (): Announcement => ({
  id: "",
  title: "",
  message: "",
  button_text: "",
  button_url: "",
  is_active: false,
});

const defaultSettings = (): Settings => ({
  primary_button_text: "",
  primary_button_url: "",
  secondary_button_text: "",
  secondary_button_url: "",
  editors_note_title: "",
  editors_note_body: "",
  editors_note_active: false,
});

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="block text-[11px] uppercase tracking-wider text-gcn-text-tertiary mb-1.5">
      {children}
    </label>
  );
}

function TextInput({
  value,
  onChange,
  type = "text",
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <input
      type={type}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-md border border-border bg-background px-3 py-2 text-[14px] text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
    />
  );
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <label className="inline-flex items-center gap-2 cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="rounded border-border"
      />
      <span className="text-[13px] text-muted-foreground">{label}</span>
    </label>
  );
}

export default function AdminDashboard({ adminEmail }: { adminEmail: string }) {
  const router = useRouter();
  const [sponsors, setSponsors] = useState<Sponsor[]>([]);
  const [announcement, setAnnouncement] = useState<Announcement>(emptyAnnouncement());
  const [settings, setSettings] = useState<Settings>(defaultSettings());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    const supabase = createBrowserSupabaseClient();

    const [sponsorsRes, announcementRes, settingsRes] = await Promise.all([
      supabase.from("sponsors").select("*").order("display_order", { ascending: true }),
      supabase.from("homepage_announcements").select("*").order("updated_at", { ascending: false }).limit(1),
      supabase.from("homepage_settings").select("*").eq("id", "default").maybeSingle(),
    ]);

    setSponsors(
      (sponsorsRes.data ?? []).map((s) => ({
        id: s.id,
        name: s.name ?? "",
        description: s.description ?? "",
        logo_url: s.logo_url ?? "",
        website_url: s.website_url ?? "",
        display_order: s.display_order ?? 0,
        is_active: s.is_active ?? true,
      }))
    );

    const ann = announcementRes.data?.[0];
    if (ann) {
      setAnnouncement({
        id: ann.id,
        title: ann.title ?? "",
        message: ann.message ?? "",
        button_text: ann.button_text ?? "",
        button_url: ann.button_url ?? "",
        is_active: ann.is_active ?? false,
      });
    } else {
      setAnnouncement(emptyAnnouncement());
    }

    if (settingsRes.data) {
      const s = settingsRes.data;
      setSettings({
        primary_button_text: s.primary_button_text ?? "",
        primary_button_url: s.primary_button_url ?? "",
        secondary_button_text: s.secondary_button_text ?? "",
        secondary_button_url: s.secondary_button_url ?? "",
        editors_note_title: s.editors_note_title ?? "",
        editors_note_body: s.editors_note_body ?? "",
        editors_note_active: s.editors_note_active ?? false,
      });
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleSignOut() {
    const supabase = createBrowserSupabaseClient();
    await supabase.auth.signOut();
    router.push("/adminlogin");
    router.refresh();
  }

  async function handleSave() {
    setSaving(true);
    const supabase = createBrowserSupabaseClient();
    const now = new Date().toISOString();

    for (const sponsor of sponsors) {
      const payload = {
        name: sponsor.name,
        description: sponsor.description || null,
        logo_url: sponsor.logo_url || null,
        website_url: sponsor.website_url || null,
        display_order: sponsor.display_order,
        is_active: sponsor.is_active,
        updated_at: now,
      };

      if (sponsor.id) {
        const { error } = await supabase.from("sponsors").update(payload).eq("id", sponsor.id);
        if (error) {
          toast.error(`Sponsor save failed: ${error.message}`);
          setSaving(false);
          return;
        }
      } else if (sponsor.name.trim()) {
        const { error } = await supabase.from("sponsors").insert(payload);
        if (error) {
          toast.error(`Sponsor create failed: ${error.message}`);
          setSaving(false);
          return;
        }
      }
    }

    const annPayload = {
      title: announcement.title || null,
      message: announcement.message || null,
      button_text: announcement.button_text || null,
      button_url: announcement.button_url || null,
      is_active: announcement.is_active,
      updated_at: now,
    };

    if (announcement.id) {
      const { error } = await supabase
        .from("homepage_announcements")
        .update(annPayload)
        .eq("id", announcement.id);
      if (error) {
        toast.error(`Announcement save failed: ${error.message}`);
        setSaving(false);
        return;
      }
    } else if (announcement.title.trim()) {
      const { error } = await supabase.from("homepage_announcements").insert(annPayload);
      if (error) {
        toast.error(`Announcement create failed: ${error.message}`);
        setSaving(false);
        return;
      }
    }

    const { error: settingsError } = await supabase
      .from("homepage_settings")
      .update({
        primary_button_text: settings.primary_button_text || null,
        primary_button_url: settings.primary_button_url || null,
        secondary_button_text: settings.secondary_button_text || null,
        secondary_button_url: settings.secondary_button_url || null,
        editors_note_title: settings.editors_note_title || null,
        editors_note_body: settings.editors_note_body || null,
        editors_note_active: settings.editors_note_active,
        updated_at: now,
      })
      .eq("id", "default");

    if (settingsError) {
      toast.error(`Settings save failed: ${settingsError.message}`);
      setSaving(false);
      return;
    }

    await fetch("/api/admin/revalidate", { method: "POST" });
    toast.success("Changes saved. Homepage updated.");
    await loadData();
    setSaving(false);
    router.refresh();
  }

  async function removeSponsor(id: string) {
    if (!id) {
      setSponsors((prev) => prev.filter((s) => s.id !== ""));
      return;
    }
    const supabase = createBrowserSupabaseClient();
    const { error } = await supabase.from("sponsors").delete().eq("id", id);
    if (error) toast.error(error.message);
    else {
      setSponsors((prev) => prev.filter((s) => s.id !== id));
      toast.success("Sponsor removed.");
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">
        Loading dashboard…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-gcn-navy-light sticky top-0 z-10">
        <div className="max-w-[1100px] mx-auto px-4 lg:px-8 py-4 flex items-center justify-between gap-4">
          <div>
            <h1 className="font-heading text-[24px] text-foreground">Admin Dashboard</h1>
            <p className="text-[13px] text-muted-foreground">{adminEmail}</p>
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={handleSignOut} className="text-[13px] text-muted-foreground hover:text-foreground">
              Sign out
            </button>
            <button type="button" onClick={handleSave} disabled={saving} className="gcn-gold-button disabled:opacity-60">
              {saving ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1100px] mx-auto px-4 lg:px-8 py-8 space-y-10">
        <section className="gcn-card space-y-4">
          <h2 className="font-heading text-[20px] text-primary">Corporate Sponsors</h2>
          {sponsors.map((sponsor, index) => (
            <div key={sponsor.id || `new-${index}`} className="border border-border rounded-md p-4 space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <FieldLabel>Sponsor name</FieldLabel>
                  <TextInput value={sponsor.name} onChange={(v) => setSponsors((p) => p.map((s, i) => (i === index ? { ...s, name: v } : s)))} />
                </div>
                <div>
                  <FieldLabel>Display order</FieldLabel>
                  <TextInput
                    type="number"
                    value={String(sponsor.display_order)}
                    onChange={(v) =>
                      setSponsors((p) =>
                        p.map((s, i) => (i === index ? { ...s, display_order: parseInt(v, 10) || 0 } : s))
                      )
                    }
                  />
                </div>
              </div>
              <div>
                <FieldLabel>Description</FieldLabel>
                <textarea
                  value={sponsor.description}
                  onChange={(e) => setSponsors((p) => p.map((s, i) => (i === index ? { ...s, description: e.target.value } : s)))}
                  rows={2}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-[14px] text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <FieldLabel>Logo URL</FieldLabel>
                  <TextInput value={sponsor.logo_url} onChange={(v) => setSponsors((p) => p.map((s, i) => (i === index ? { ...s, logo_url: v } : s)))} />
                </div>
                <div>
                  <FieldLabel>Website URL</FieldLabel>
                  <TextInput value={sponsor.website_url} onChange={(v) => setSponsors((p) => p.map((s, i) => (i === index ? { ...s, website_url: v } : s)))} />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <Toggle
                  checked={sponsor.is_active}
                  onChange={(v) => setSponsors((p) => p.map((s, i) => (i === index ? { ...s, is_active: v } : s)))}
                  label="Active"
                />
                <button type="button" onClick={() => removeSponsor(sponsor.id)} className="text-[12px] text-destructive hover:underline">
                  Remove
                </button>
              </div>
            </div>
          ))}
          <button type="button" onClick={() => setSponsors((p) => [...p, emptySponsor()])} className="text-[13px] text-primary hover:underline">
            + Add sponsor
          </button>
        </section>

        <section className="gcn-card space-y-4">
          <h2 className="font-heading text-[20px] text-primary">Homepage Announcement Banner</h2>
          <div>
            <FieldLabel>Banner title</FieldLabel>
            <TextInput value={announcement.title} onChange={(v) => setAnnouncement((a) => ({ ...a, title: v }))} />
          </div>
          <div>
            <FieldLabel>Banner message</FieldLabel>
            <textarea
              value={announcement.message}
              onChange={(e) => setAnnouncement((a) => ({ ...a, message: e.target.value }))}
              rows={3}
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-[14px] text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <FieldLabel>Button text</FieldLabel>
              <TextInput value={announcement.button_text} onChange={(v) => setAnnouncement((a) => ({ ...a, button_text: v }))} />
            </div>
            <div>
              <FieldLabel>Button URL</FieldLabel>
              <TextInput value={announcement.button_url} onChange={(v) => setAnnouncement((a) => ({ ...a, button_url: v }))} />
            </div>
          </div>
          <Toggle checked={announcement.is_active} onChange={(v) => setAnnouncement((a) => ({ ...a, is_active: v }))} label="Banner active" />
        </section>

        <section className="gcn-card space-y-4">
          <h2 className="font-heading text-[20px] text-primary">Homepage CTA Buttons</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <FieldLabel>Primary button text</FieldLabel>
              <TextInput value={settings.primary_button_text} onChange={(v) => setSettings((s) => ({ ...s, primary_button_text: v }))} />
            </div>
            <div>
              <FieldLabel>Primary button URL</FieldLabel>
              <TextInput value={settings.primary_button_url} onChange={(v) => setSettings((s) => ({ ...s, primary_button_url: v }))} />
            </div>
            <div>
              <FieldLabel>Secondary button text</FieldLabel>
              <TextInput value={settings.secondary_button_text} onChange={(v) => setSettings((s) => ({ ...s, secondary_button_text: v }))} />
            </div>
            <div>
              <FieldLabel>Secondary button URL</FieldLabel>
              <TextInput value={settings.secondary_button_url} onChange={(v) => setSettings((s) => ({ ...s, secondary_button_url: v }))} />
            </div>
          </div>
        </section>

        <section className="gcn-card space-y-4">
          <h2 className="font-heading text-[20px] text-primary">Editor&apos;s Note / Market Note</h2>
          <div>
            <FieldLabel>Title</FieldLabel>
            <TextInput value={settings.editors_note_title} onChange={(v) => setSettings((s) => ({ ...s, editors_note_title: v }))} />
          </div>
          <div>
            <FieldLabel>Body text</FieldLabel>
            <textarea
              value={settings.editors_note_body}
              onChange={(e) => setSettings((s) => ({ ...s, editors_note_body: e.target.value }))}
              rows={5}
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-[14px] text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          <Toggle
            checked={settings.editors_note_active}
            onChange={(v) => setSettings((s) => ({ ...s, editors_note_active: v }))}
            label="Note active"
          />
        </section>

        <div className="flex justify-end pb-12">
          <button type="button" onClick={handleSave} disabled={saving} className="gcn-gold-button disabled:opacity-60">
            {saving ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </main>
    </div>
  );
}
