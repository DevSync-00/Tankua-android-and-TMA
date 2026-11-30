"use client";

import { type FormEvent, useEffect, useState } from "react";
import { BookOpen, RefreshCw, RotateCcw, Stamp } from "lucide-react";
import { Badge, Button, Card, InlineBanner, Input, StatCard } from "@tankua/ui";
import { Header } from "@/components/header";
import { supabase } from "@/lib/supabase";
import {
  AchievementsEditor, CollectionsEditor, EventEditionsEditor, PlacesEditor, type Collection,
} from "@/components/passport/passport-catalogue";

type Overview = { issued: number; revoked: number; travellers: number; missing: number };
type IssuedCard = {
  id: string; serial_number: number; issued_place_key: string; issued_at: string; travelled_on: string | null;
  verification: string; issue_source: string; revoked_at: string | null; revoked_kind: string | null; revoked_reason: string | null;
  snapshot: { destination_name?: string };
  users: { name: string | null } | null;
};

const tabs = [
  { key: "cards", label: "Issued cards" },
  { key: "places", label: "Places & designs" },
  { key: "collections", label: "Collections" },
  { key: "achievements", label: "Achievements" },
  { key: "events", label: "Event editions" },
] as const;
type Tab = (typeof tabs)[number]["key"];

const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default function PassportAdminPage() {
  const [tab, setTab] = useState<Tab>("cards");
  const [overview, setOverview] = useState<Overview | null>(null);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [banner, setBanner] = useState<{ message: string; variant: "success" | "error" } | null>(null);
  const [issuing, setIssuing] = useState(false);

  async function loadOverview() {
    const { data, error } = await supabase.rpc("admin_passport_overview");
    if (error) {
      setBanner({ variant: "error", message: error.code === "PGRST202"
        ? "The Travel Passport will be available after the database migration is applied."
        : "Passport figures could not be loaded. Try refreshing." });
      return;
    }
    setOverview(data as Overview);
  }

  async function loadCollections() {
    const { data } = await supabase.from("passport_collections").select("*").order("sort_order");
    setCollections((data ?? []) as Collection[]);
  }

  useEffect(() => { void loadOverview(); void loadCollections(); }, []);

  async function issueMissing() {
    setIssuing(true);
    const { data, error } = await supabase.rpc("admin_issue_missing_passport_cards");
    setIssuing(false);
    setBanner(error
      ? { variant: "error", message: "Cards could not be issued. Try again." }
      : { variant: "success", message: data ? `Issued ${data} missing card${data === 1 ? "" : "s"}.` : "Every qualifying booking already has its card." });
    await loadOverview();
  }

  return (
    <div className="min-h-screen">
      <Header title="Travel Passport" subtitle="Cards, stamps and achievements travellers earn from completed trips." actions={(
        <Button variant="outline" size="sm" leftIcon={<RefreshCw className="h-4 w-4" />} onClick={() => { void loadOverview(); void loadCollections(); }}>Refresh</Button>
      )} />
      <div className="space-y-6 p-4 sm:p-6">
        {banner ? <InlineBanner {...banner} onDismiss={() => setBanner(null)} /> : null}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard title="Cards issued" value={overview?.issued ?? "—"} icon={<BookOpen className="h-5 w-5" />} />
          <StatCard title="Travellers with a passport card" value={overview?.travellers ?? "—"} icon={<Stamp className="h-5 w-5" />} />
          <StatCard title="Revoked cards" value={overview?.revoked ?? "—"} />
          <Card className="flex flex-col justify-between gap-3 p-5">
            <div>
              <p className="text-sm text-muted-foreground">Qualifying bookings without a card</p>
              <p className="text-2xl font-bold">{overview?.missing ?? "—"}</p>
            </div>
            <Button size="sm" disabled={issuing || !overview?.missing} onClick={issueMissing}>
              {issuing ? "Issuing…" : "Issue missing cards"}
            </Button>
          </Card>
        </div>

        <p className="text-sm text-muted-foreground">
          A card is issued automatically when a trip is marked completed and the traveller’s booking is paid and completed.
          Cards record booking completion only; attendance is not verified. Refunded or cancelled bookings lose their card.
        </p>

        <div role="tablist" aria-label="Passport sections" className="flex flex-wrap gap-2 border-b pb-2">
          {tabs.map((t) => (
            <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} onClick={() => setTab(t.key)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${tab === t.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent"}`}>
              {t.label}
            </button>
          ))}
        </div>

        <div role="tabpanel">
          {tab === "cards" ? <IssuedCards onChange={loadOverview} /> : null}
          {tab === "places" ? <PlacesEditor collections={collections} /> : null}
          {tab === "collections" ? <CollectionsEditor collections={collections} onChange={loadCollections} /> : null}
          {tab === "achievements" ? <AchievementsEditor collections={collections} /> : null}
          {tab === "events" ? <EventEditionsEditor /> : null}
        </div>
      </div>
    </div>
  );
}

function IssuedCards({ onChange }: { onChange: () => Promise<void> }) {
  const [cards, setCards] = useState<IssuedCard[]>([]);
  const [filter, setFilter] = useState<"active" | "revoked">("active");
  const [revoking, setRevoking] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState<{ message: string; variant: "success" | "error" } | null>(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    let query = supabase.from("passport_cards")
      .select("id, serial_number, issued_place_key, issued_at, travelled_on, verification, issue_source, revoked_at, revoked_kind, revoked_reason, snapshot, users(name)")
      .order("issued_at", { ascending: false }).limit(100);
    query = filter === "active" ? query.is("revoked_at", null) : query.not("revoked_at", "is", null);
    const { data } = await query;
    setCards((data ?? []) as unknown as IssuedCard[]);
  }
  useEffect(() => { void load(); }, [filter]);

  async function revoke(event: FormEvent<HTMLFormElement>, cardId: string) {
    event.preventDefault();
    setBusy(true);
    const { error } = await supabase.rpc("admin_revoke_passport_card", { p_card_id: cardId, p_reason: reason });
    setBusy(false);
    if (error) { setMessage({ variant: "error", message: error.message }); return; }
    setRevoking(null);
    setReason("");
    setMessage({ variant: "success", message: "Card revoked. The traveller no longer sees it." });
    await Promise.all([load(), onChange()]);
  }

  async function restore(cardId: string) {
    setBusy(true);
    const { error } = await supabase.rpc("admin_restore_passport_card", { p_card_id: cardId });
    setBusy(false);
    setMessage(error ? { variant: "error", message: error.message } : { variant: "success", message: "Card restored." });
    await Promise.all([load(), onChange()]);
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Button size="sm" variant={filter === "active" ? "default" : "outline"} onClick={() => setFilter("active")}>Active</Button>
        <Button size="sm" variant={filter === "revoked" ? "default" : "outline"} onClick={() => setFilter("revoked")}>Revoked</Button>
      </div>
      {message ? <InlineBanner {...message} onDismiss={() => setMessage(null)} /> : null}
      {cards.length === 0 ? <Card className="p-6 text-sm text-muted-foreground">No {filter} cards.</Card> : (
        <ul className="divide-y rounded-lg border bg-card">
          {cards.map((card) => (
            <li key={card.id} className="space-y-3 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{card.snapshot?.destination_name ?? card.issued_place_key}</span>
                    <span className="text-sm text-muted-foreground">No. {String(card.serial_number).padStart(4, "0")}</span>
                    {card.issue_source === "admin" ? <Badge variant="secondary">Issued by admin</Badge> : null}
                    {card.revoked_kind ? <Badge variant="warning">{card.revoked_kind === "system" ? "Withdrawn automatically" : "Revoked"}</Badge> : null}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {card.users?.name || "Traveller"} · travelled {card.travelled_on ? day.format(new Date(card.travelled_on)) : "—"} · issued {day.format(new Date(card.issued_at))}
                  </p>
                  {card.revoked_reason ? <p className="text-sm text-muted-foreground">Reason: {card.revoked_reason}</p> : null}
                </div>
                {card.revoked_at ? (
                  <Button size="sm" variant="outline" disabled={busy} leftIcon={<RotateCcw className="h-4 w-4" />} onClick={() => restore(card.id)}>Restore</Button>
                ) : revoking === card.id ? null : (
                  <Button size="sm" variant="outline" disabled={busy} onClick={() => { setRevoking(card.id); setReason(""); }}>Revoke</Button>
                )}
              </div>
              {revoking === card.id ? (
                <form className="flex flex-wrap items-center gap-2" onSubmit={(event) => revoke(event, card.id)}>
                  <Input aria-label="Reason for revoking" className="min-w-64 flex-1" value={reason} required maxLength={300}
                    onChange={(e) => setReason(e.target.value)} placeholder="Why is this card being revoked?" />
                  <Button size="sm" variant="destructive" type="submit" disabled={busy}>Revoke card</Button>
                  <Button size="sm" variant="ghost" type="button" onClick={() => setRevoking(null)}>Cancel</Button>
                </form>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
