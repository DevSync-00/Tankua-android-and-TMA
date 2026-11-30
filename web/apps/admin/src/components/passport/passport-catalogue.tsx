"use client";

import { type FormEvent, type ReactNode, useEffect, useId, useState } from "react";
import { Edit, Plus, Trash2 } from "lucide-react";
import { Badge, Button, Card, InlineBanner, Input } from "@tankua/ui";
import { supabase } from "@/lib/supabase";
import { EDITIONS, MOTIFS, PALETTES } from "@/lib/passportArt";
import { CardPreview, StampPreview } from "./passport-preview";

const motifOptions = Object.entries(MOTIFS).map(([value, motif]) => ({ value, label: (motif as { label: string }).label }));
const paletteOptions = Object.entries(PALETTES).map(([value, palette]) => ({ value, label: (palette as { label: string }).label }));
const editionOptions = Object.entries(EDITIONS).map(([value, edition]) => ({ value, label: (edition as { label: string }).label }));
const slugPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export type Collection = { id: string; slug: string; title: string; description: string; sort_order: number; is_published: boolean };
type Place = {
  key: string; title: string; native_name: string | null; subtitle: string; motif: string; palette: string; edition: string;
  collection_id: string | null; match_terms: string[]; sort_order: number; is_active: boolean;
};
type Achievement = {
  id: string; slug: string; title: string; description: string; rule: string; threshold: number;
  collection_id: string | null; motif: string; sort_order: number; is_published: boolean;
};
type Edition = {
  trip_id: string; title: string; subtitle: string; motif: string | null; palette: string | null; edition: string;
  trips?: { departure_date: string | null; destinations: { name: string } | null } | null;
};
type Assignment = { destination_id: string; place_key: string; destinations: { name: string; city: string | null } | null };

function errorMessage(error: { code?: string; message?: string }, duplicate: string) {
  if (error.code === "23505") return duplicate;
  if (error.code === "PGRST205") return "The passport tables are not in the database yet. Apply the passport migration first.";
  return error.message || "That could not be saved. Check the fields and try again.";
}

function Field({ label, children, wide }: { label: string; children: (id: string) => ReactNode; wide?: boolean }) {
  const id = useId();
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <label htmlFor={id} className="mb-2 block text-sm font-medium">{label}</label>
      {children(id)}
    </div>
  );
}

function Select({ id, value, onChange, options, empty }: {
  id: string; value: string; onChange: (value: string) => void; options: { value: string; label: string }[]; empty?: string;
}) {
  return (
    <select id={id} className="h-10 w-full rounded-md border bg-background px-3 text-sm" value={value} onChange={(e) => onChange(e.target.value)}>
      {empty !== undefined ? <option value="">{empty}</option> : null}
      {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
  );
}

function Checkbox({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm font-medium sm:col-span-2">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

function FormShell({ title, error, saving, onSubmit, onCancel, children, aside }: {
  title: string; error: string; saving: boolean; onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void; children: ReactNode; aside?: ReactNode;
}) {
  return (
    <Card className="p-4 sm:p-6">
      <form className="flex flex-col gap-6 lg:flex-row" onSubmit={onSubmit}>
        <div className="min-w-0 flex-1 space-y-4">
          <h2 className="text-lg font-semibold">{title}</h2>
          {error ? <InlineBanner variant="error" message={error} /> : null}
          <fieldset disabled={saving} className="grid gap-4 sm:grid-cols-2">{children}</fieldset>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
            <Button type="button" variant="outline" disabled={saving} onClick={onCancel}>Cancel</Button>
          </div>
        </div>
        {aside ? <div className="flex shrink-0 flex-wrap items-start gap-4 lg:flex-col">{aside}</div> : null}
      </form>
    </Card>
  );
}

// --------------------------------------------------------------------------
// Places
// --------------------------------------------------------------------------

const newPlace: Place = {
  key: "", title: "", native_name: "", subtitle: "", motif: "adey", palette: "gold", edition: "classic",
  collection_id: null, match_terms: [], sort_order: 100, is_active: true,
};

export function PlacesEditor({ collections }: { collections: Collection[] }) {
  const [places, setPlaces] = useState<Place[]>([]);
  const [editor, setEditor] = useState<(Place & { isNew: boolean; terms: string }) | null>(null);
  const [error, setError] = useState("");
  const [banner, setBanner] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    const { data, error: loadError } = await supabase.from("passport_places").select("*").order("sort_order").order("key");
    if (loadError) setBanner(errorMessage(loadError, ""));
    else setPlaces(data as Place[]);
  }
  useEffect(() => { void load(); }, []);

  function edit(place: Place, isNew = false) {
    setError("");
    setEditor({ ...place, isNew, terms: place.match_terms.join(", "), native_name: place.native_name ?? "" });
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editor || saving) return;
    const { isNew, terms, ...place } = editor;
    const values = {
      ...place,
      key: place.key.trim(),
      title: place.title.trim(),
      native_name: place.native_name?.trim() || null,
      subtitle: place.subtitle.trim(),
      match_terms: terms.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean),
      sort_order: Number(place.sort_order) || 100,
    };
    if (!slugPattern.test(values.key) || values.key.startsWith("destination-")) {
      setError("Use a key made of lowercase letters, numbers and hyphens, not starting with “destination-”.");
      return;
    }
    setSaving(true);
    const query = isNew ? supabase.from("passport_places").insert(values) : supabase.from("passport_places").update(values).eq("key", values.key);
    const { error: saveError } = await query;
    setSaving(false);
    if (saveError) { setError(errorMessage(saveError, "Another place already uses that key.")); return; }
    setEditor(null);
    setBanner(`${values.title} saved.`);
    await load();
  }

  const collectionOptions = collections.map((c) => ({ value: c.id, label: c.title }));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="max-w-2xl text-sm text-muted-foreground">
          Every card and stamp belongs to a place. Destinations join a place when their name or city contains one of its match
          words, or when you assign them below. Destinations no place covers still get a card, drawn from their category and region.
        </p>
        <Button size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={() => edit(newPlace, true)}>New place</Button>
      </div>
      {banner ? <InlineBanner variant="success" message={banner} onDismiss={() => setBanner("")} /> : null}

      {editor ? (
        <FormShell
          title={editor.isNew ? "New place" : `Edit ${editor.title}`}
          error={error} saving={saving} onSubmit={save} onCancel={() => setEditor(null)}
          aside={<><CardPreview design={{ ...editor, title: editor.title || "Place name" }} /><StampPreview design={{ ...editor, title: editor.title || "Place", stamp_key: editor.key }} /></>}
        >
          <Field label="Key">{(id) => <Input id={id} value={editor.key} disabled={!editor.isNew} required maxLength={48}
            onChange={(e) => setEditor({ ...editor, key: e.target.value })} placeholder="lalibela" />}</Field>
          <Field label="Title">{(id) => <Input id={id} value={editor.title} required maxLength={60}
            onChange={(e) => setEditor({ ...editor, title: e.target.value })} />}</Field>
          <Field label="Amharic name (optional)">{(id) => <Input id={id} value={editor.native_name ?? ""} maxLength={60}
            onChange={(e) => setEditor({ ...editor, native_name: e.target.value })} />}</Field>
          <Field label="Subtitle">{(id) => <Input id={id} value={editor.subtitle} maxLength={120}
            onChange={(e) => setEditor({ ...editor, subtitle: e.target.value })} />}</Field>
          <Field label="Artwork">{(id) => <Select id={id} value={editor.motif} options={motifOptions} onChange={(motif) => setEditor({ ...editor, motif })} />}</Field>
          <Field label="Colours">{(id) => <Select id={id} value={editor.palette} options={paletteOptions} onChange={(palette) => setEditor({ ...editor, palette })} />}</Field>
          <Field label="Edition">{(id) => <Select id={id} value={editor.edition} options={editionOptions} onChange={(edition) => setEditor({ ...editor, edition })} />}</Field>
          <Field label="Collection">{(id) => <Select id={id} value={editor.collection_id ?? ""} options={collectionOptions} empty="No collection"
            onChange={(value) => setEditor({ ...editor, collection_id: value || null })} />}</Field>
          <Field label="Match words, comma separated" wide>{(id) => <Input id={id} value={editor.terms}
            onChange={(e) => setEditor({ ...editor, terms: e.target.value })} placeholder="lalibela, bete giyorgis" />}</Field>
          <Field label="Order">{(id) => <Input id={id} type="number" value={editor.sort_order}
            onChange={(e) => setEditor({ ...editor, sort_order: Number(e.target.value) })} />}</Field>
          <Checkbox label="Active (inactive places stop matching destinations)" checked={editor.is_active}
            onChange={(is_active) => setEditor({ ...editor, is_active })} />
        </FormShell>
      ) : null}

      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {places.map((place) => (
          <li key={place.key}>
            <Card className="flex gap-4 p-4">
              <CardPreview design={place} width={96} />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold">{place.title}</h3>
                  {!place.is_active ? <Badge variant="secondary">Inactive</Badge> : null}
                  {place.edition !== "classic" ? <Badge variant="warning">{place.edition}</Badge> : null}
                </div>
                <p className="text-sm text-muted-foreground">{place.native_name || place.subtitle}</p>
                <p className="break-words text-xs text-muted-foreground">Matches: {place.match_terms.join(", ") || "assigned destinations only"}</p>
                <Button variant="outline" size="sm" leftIcon={<Edit className="h-4 w-4" />} onClick={() => edit(place)}>
                  Edit<span className="sr-only"> {place.title}</span>
                </Button>
              </div>
            </Card>
          </li>
        ))}
      </ul>

      <DestinationAssignments places={places} />
    </div>
  );
}

function DestinationAssignments({ places }: { places: Place[] }) {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<{ id: string; name: string; city: string | null }[]>([]);
  const [placeKey, setPlaceKey] = useState("");
  const [message, setMessage] = useState<{ text: string; variant: "success" | "error" } | null>(null);
  const searchId = useId();
  const placeId = useId();

  async function load() {
    const { data } = await supabase.from("passport_destination_places")
      .select("destination_id, place_key, destinations(name, city)").order("place_key");
    setAssignments((data ?? []) as unknown as Assignment[]);
  }
  useEffect(() => { void load(); }, []);

  async function find(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const term = search.trim().replace(/[%_,()]/g, " ");
    if (term.length < 2) return;
    const { data } = await supabase.from("destinations").select("id, name, city").ilike("name", `%${term}%`).order("name").limit(12);
    setResults(data ?? []);
  }

  async function assign(destinationId: string) {
    if (!placeKey) { setMessage({ text: "Choose a place first.", variant: "error" }); return; }
    const { error } = await supabase.from("passport_destination_places").upsert({ destination_id: destinationId, place_key: placeKey });
    setMessage(error ? { text: errorMessage(error, ""), variant: "error" } : { text: "Destination assigned.", variant: "success" });
    await load();
  }

  async function unassign(destinationId: string) {
    const { error } = await supabase.from("passport_destination_places").delete().eq("destination_id", destinationId);
    setMessage(error ? { text: errorMessage(error, ""), variant: "error" } : { text: "Assignment removed.", variant: "success" });
    await load();
  }

  return (
    <Card className="space-y-4 p-4 sm:p-6">
      <div>
        <h2 className="text-lg font-semibold">Assign destinations to places</h2>
        <p className="text-sm text-muted-foreground">For destinations the match words miss or catch wrongly. Assignments win over match words.</p>
      </div>
      {message ? <InlineBanner variant={message.variant} message={message.text} onDismiss={() => setMessage(null)} /> : null}
      <form className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end" onSubmit={find}>
        <div>
          <label htmlFor={placeId} className="mb-2 block text-sm font-medium">Place</label>
          <Select id={placeId} value={placeKey} onChange={setPlaceKey} empty="Choose a place"
            options={places.map((p) => ({ value: p.key, label: p.title }))} />
        </div>
        <div>
          <label htmlFor={searchId} className="mb-2 block text-sm font-medium">Find a destination</label>
          <Input id={searchId} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name contains…" />
        </div>
        <Button type="submit" variant="outline">Search</Button>
      </form>
      {results.length ? (
        <ul className="divide-y rounded-md border">
          {results.map((d) => (
            <li key={d.id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
              <span className="min-w-0 break-words">{d.name}{d.city ? <span className="text-muted-foreground"> · {d.city}</span> : null}</span>
              <Button size="sm" variant="outline" onClick={() => assign(d.id)}>Assign</Button>
            </li>
          ))}
        </ul>
      ) : null}
      {assignments.length ? (
        <ul className="divide-y rounded-md border">
          {assignments.map((a) => (
            <li key={a.destination_id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
              <span className="min-w-0 break-words">
                {a.destinations?.name ?? a.destination_id} <span className="text-muted-foreground">→ {places.find((p) => p.key === a.place_key)?.title ?? a.place_key}</span>
              </span>
              <Button size="sm" variant="ghost" leftIcon={<Trash2 className="h-4 w-4" />} onClick={() => unassign(a.destination_id)}>
                Remove<span className="sr-only"> assignment for {a.destinations?.name}</span>
              </Button>
            </li>
          ))}
        </ul>
      ) : <p className="text-sm text-muted-foreground">No assignments yet.</p>}
    </Card>
  );
}

// --------------------------------------------------------------------------
// Collections
// --------------------------------------------------------------------------

export function CollectionsEditor({ collections, onChange }: { collections: Collection[]; onChange: () => Promise<void> }) {
  const [editor, setEditor] = useState<(Omit<Collection, "id"> & { id?: string }) | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editor || saving) return;
    const { id, ...fields } = editor;
    const values = { ...fields, slug: fields.slug.trim(), title: fields.title.trim(), description: fields.description.trim() };
    if (!slugPattern.test(values.slug)) { setError("Use a slug made of lowercase letters, numbers and hyphens."); return; }
    setSaving(true);
    const { error: saveError } = id
      ? await supabase.from("passport_collections").update(values).eq("id", id)
      : await supabase.from("passport_collections").insert(values);
    setSaving(false);
    if (saveError) { setError(errorMessage(saveError, "Another collection already uses that slug.")); return; }
    setEditor(null);
    await onChange();
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={() => { setError(""); setEditor({ slug: "", title: "", description: "", sort_order: 100, is_published: false }); }}>
          New collection
        </Button>
      </div>
      {editor ? (
        <FormShell title={editor.id ? `Edit ${editor.title}` : "New collection"} error={error} saving={saving} onSubmit={save} onCancel={() => setEditor(null)}>
          <Field label="Title">{(id) => <Input id={id} value={editor.title} required maxLength={80} onChange={(e) => setEditor({ ...editor, title: e.target.value })} />}</Field>
          <Field label="Slug">{(id) => <Input id={id} value={editor.slug} required maxLength={64} onChange={(e) => setEditor({ ...editor, slug: e.target.value })} />}</Field>
          <Field label="Description" wide>{(id) => (
            <textarea id={id} className="w-full rounded-md border bg-background px-3 py-2 text-sm" rows={3} maxLength={600}
              value={editor.description} onChange={(e) => setEditor({ ...editor, description: e.target.value })} />
          )}</Field>
          <Field label="Order">{(id) => <Input id={id} type="number" value={editor.sort_order} onChange={(e) => setEditor({ ...editor, sort_order: Number(e.target.value) })} />}</Field>
          <Checkbox label="Published (travellers see it and can earn it)" checked={editor.is_published} onChange={(is_published) => setEditor({ ...editor, is_published })} />
        </FormShell>
      ) : null}
      <ul className="grid gap-3 lg:grid-cols-2">
        {collections.map((c) => (
          <li key={c.id}>
            <Card className="flex items-start justify-between gap-3 p-4">
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2"><h3 className="font-semibold">{c.title}</h3>
                  <Badge variant={c.is_published ? "success" : "secondary"}>{c.is_published ? "Published" : "Draft"}</Badge></div>
                <p className="text-sm text-muted-foreground">{c.description}</p>
              </div>
              <Button size="sm" variant="outline" leftIcon={<Edit className="h-4 w-4" />} onClick={() => { setError(""); setEditor(c); }}>
                Edit<span className="sr-only"> {c.title}</span>
              </Button>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}

// --------------------------------------------------------------------------
// Achievements
// --------------------------------------------------------------------------

const ruleOptions = [
  { value: "trips", label: "Completed trips" },
  { value: "places", label: "Different places" },
  { value: "regions", label: "Different regions" },
  { value: "year_trips", label: "Trips in one calendar year" },
  { value: "legendary", label: "Legendary cards" },
  { value: "collection", label: "Complete a collection" },
];

export function AchievementsEditor({ collections }: { collections: Collection[] }) {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [editor, setEditor] = useState<(Omit<Achievement, "id"> & { id?: string }) | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    const { data } = await supabase.from("passport_achievements").select("*").order("sort_order");
    setAchievements((data ?? []) as Achievement[]);
  }
  useEffect(() => { void load(); }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editor || saving) return;
    const { id, ...fields } = editor;
    const values = {
      ...fields,
      slug: fields.slug.trim(), title: fields.title.trim(), description: fields.description.trim(),
      collection_id: fields.rule === "collection" ? fields.collection_id : null,
      threshold: fields.rule === "collection" ? 1 : Math.max(1, Number(fields.threshold) || 1),
    };
    if (!slugPattern.test(values.slug)) { setError("Use a slug made of lowercase letters, numbers and hyphens."); return; }
    if (values.rule === "collection" && !values.collection_id) { setError("Choose the collection to complete."); return; }
    setSaving(true);
    const { error: saveError } = id
      ? await supabase.from("passport_achievements").update(values).eq("id", id)
      : await supabase.from("passport_achievements").insert(values);
    setSaving(false);
    if (saveError) { setError(errorMessage(saveError, "Another achievement already uses that slug.")); return; }
    setEditor(null);
    await load();
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={() => {
          setError("");
          setEditor({ slug: "", title: "", description: "", rule: "trips", threshold: 1, collection_id: null, motif: "adey", sort_order: 100, is_published: false });
        }}>New achievement</Button>
      </div>
      {editor ? (
        <FormShell title={editor.id ? `Edit ${editor.title}` : "New achievement"} error={error} saving={saving} onSubmit={save} onCancel={() => setEditor(null)}>
          <Field label="Title">{(id) => <Input id={id} value={editor.title} required maxLength={60} onChange={(e) => setEditor({ ...editor, title: e.target.value })} />}</Field>
          <Field label="Slug">{(id) => <Input id={id} value={editor.slug} required maxLength={64} onChange={(e) => setEditor({ ...editor, slug: e.target.value })} />}</Field>
          <Field label="Description" wide>{(id) => <Input id={id} value={editor.description} required maxLength={200} onChange={(e) => setEditor({ ...editor, description: e.target.value })} />}</Field>
          <Field label="Earned for">{(id) => <Select id={id} value={editor.rule} options={ruleOptions} onChange={(rule) => setEditor({ ...editor, rule })} />}</Field>
          {editor.rule === "collection" ? (
            <Field label="Collection">{(id) => <Select id={id} value={editor.collection_id ?? ""} empty="Choose a collection"
              options={collections.map((c) => ({ value: c.id, label: c.title }))} onChange={(value) => setEditor({ ...editor, collection_id: value || null })} />}</Field>
          ) : (
            <Field label="How many">{(id) => <Input id={id} type="number" min={1} max={1000} value={editor.threshold}
              onChange={(e) => setEditor({ ...editor, threshold: Number(e.target.value) })} />}</Field>
          )}
          <Field label="Badge artwork">{(id) => <Select id={id} value={editor.motif} options={motifOptions} onChange={(motif) => setEditor({ ...editor, motif })} />}</Field>
          <Field label="Order">{(id) => <Input id={id} type="number" value={editor.sort_order} onChange={(e) => setEditor({ ...editor, sort_order: Number(e.target.value) })} />}</Field>
          <Checkbox label="Published" checked={editor.is_published} onChange={(is_published) => setEditor({ ...editor, is_published })} />
        </FormShell>
      ) : null}
      <ul className="grid gap-3 lg:grid-cols-2">
        {achievements.map((a) => (
          <li key={a.id}>
            <Card className="flex items-start justify-between gap-3 p-4">
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2"><h3 className="font-semibold">{a.title}</h3>
                  {!a.is_published ? <Badge variant="secondary">Draft</Badge> : null}</div>
                <p className="text-sm text-muted-foreground">{a.description}</p>
              </div>
              <Button size="sm" variant="outline" leftIcon={<Edit className="h-4 w-4" />} onClick={() => { setError(""); setEditor(a); }}>
                Edit<span className="sr-only"> {a.title}</span>
              </Button>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}

// --------------------------------------------------------------------------
// Event editions
// --------------------------------------------------------------------------

export function EventEditionsEditor() {
  const [editions, setEditions] = useState<Edition[]>([]);
  const [trips, setTrips] = useState<{ id: string; label: string }[]>([]);
  const [editor, setEditor] = useState<(Edition & { isNew: boolean }) | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    const [{ data: editionRows }, { data: tripRows }] = await Promise.all([
      supabase.from("passport_trip_editions").select("*, trips(departure_date, destinations(name))").order("created_at", { ascending: false }),
      supabase.from("trips").select("id, departure_date, destinations(name)").order("departure_date", { ascending: false }).limit(150),
    ]);
    setEditions((editionRows ?? []) as unknown as Edition[]);
    setTrips(((tripRows ?? []) as unknown as { id: string; departure_date: string | null; destinations: { name: string } | null }[]).map((t) => ({
      id: t.id,
      label: `${t.destinations?.name ?? "Trip"} · ${t.departure_date ? new Date(t.departure_date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "no date"}`,
    })));
  }
  useEffect(() => { void load(); }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editor || saving) return;
    const { isNew, trips: _trip, ...fields } = editor;
    const values = { ...fields, title: fields.title.trim(), subtitle: fields.subtitle.trim(), motif: fields.motif || null, palette: fields.palette || null };
    if (!values.trip_id) { setError("Choose the trip."); return; }
    setSaving(true);
    const { error: saveError } = isNew
      ? await supabase.from("passport_trip_editions").insert(values)
      : await supabase.from("passport_trip_editions").update(values).eq("trip_id", values.trip_id);
    setSaving(false);
    if (saveError) { setError(errorMessage(saveError, "That trip already has an event edition.")); return; }
    setEditor(null);
    await load();
  }

  async function remove(tripId: string) {
    await supabase.from("passport_trip_editions").delete().eq("trip_id", tripId);
    await load();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="max-w-2xl text-sm text-muted-foreground">
          Give a special trip, such as Timkat in Gondar, its own card. Leave artwork or colours empty to use the place’s.
        </p>
        <Button size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={() => {
          setError("");
          setEditor({ isNew: true, trip_id: "", title: "", subtitle: "", motif: null, palette: null, edition: "rare" });
        }}>New event edition</Button>
      </div>
      {editor ? (
        <FormShell title={editor.isNew ? "New event edition" : `Edit ${editor.title}`} error={error} saving={saving} onSubmit={save} onCancel={() => setEditor(null)}
          aside={<CardPreview design={{ title: editor.title || "Event title", motif: editor.motif || "adey", palette: editor.palette || "gold", edition: editor.edition }} />}>
          <Field label="Trip" wide>{(id) => <Select id={id} value={editor.trip_id} empty="Choose a trip" options={trips.map((t) => ({ value: t.id, label: t.label }))}
            onChange={(trip_id) => editor.isNew && setEditor({ ...editor, trip_id })} />}</Field>
          <Field label="Card title">{(id) => <Input id={id} value={editor.title} required maxLength={60} onChange={(e) => setEditor({ ...editor, title: e.target.value })} />}</Field>
          <Field label="Subtitle">{(id) => <Input id={id} value={editor.subtitle} maxLength={120} onChange={(e) => setEditor({ ...editor, subtitle: e.target.value })} />}</Field>
          <Field label="Artwork">{(id) => <Select id={id} value={editor.motif ?? ""} empty="The place’s artwork" options={motifOptions} onChange={(value) => setEditor({ ...editor, motif: value || null })} />}</Field>
          <Field label="Colours">{(id) => <Select id={id} value={editor.palette ?? ""} empty="The place’s colours" options={paletteOptions} onChange={(value) => setEditor({ ...editor, palette: value || null })} />}</Field>
          <Field label="Edition">{(id) => <Select id={id} value={editor.edition} options={editionOptions} onChange={(edition) => setEditor({ ...editor, edition })} />}</Field>
        </FormShell>
      ) : null}
      {editions.length === 0 ? <Card className="p-6 text-sm text-muted-foreground">No event editions yet.</Card> : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {editions.map((e) => (
            <li key={e.trip_id}>
              <Card className="flex items-start justify-between gap-3 p-4">
                <div className="min-w-0">
                  <h3 className="font-semibold">{e.title}</h3>
                  <p className="text-sm text-muted-foreground">{e.trips?.destinations?.name ?? "Trip"}{e.subtitle ? ` · ${e.subtitle}` : ""}</p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => { setError(""); setEditor({ ...e, isNew: false }); }}>Edit<span className="sr-only"> {e.title}</span></Button>
                  <Button size="sm" variant="ghost" onClick={() => remove(e.trip_id)}>Remove<span className="sr-only"> {e.title}</span></Button>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
