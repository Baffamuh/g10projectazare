import { DivisionsSection } from "@/components/g10/divisions-section";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ShieldCheck, Wallet, MapPinned, Building2, Search } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { CATEGORY_LABEL } from "@/lib/codes";
import heroImg from "@/assets/hero-estate.jpg";
import { Button } from "@/components/ui/button";
import { FeaturedEstates } from "@/components/g10/featured-estates";
import { EasyBuyCalculator } from "@/components/g10/easy-buy-calculator";
import { useEasyBuy } from "@/lib/settings";
import { PropertyCard } from "@/components/g10/property-card";
import { TrustStats, TestimonialsAndCta } from "@/components/g10/trust-section";
import { WhatsAppIcon } from "@/components/g10/whatsapp-icon";
import { propertiesQuery, zonesQuery } from "@/lib/data";
import { COMPANY, waLink } from "@/lib/brand";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "G10 City Project — Plots & Houses in Azare" },
      { name: "description", content: "Buy land, houses, shops and farms in Azare, Bauchi State. Verified plots and trusted documentation." },
      { property: "og:title", content: "G10 City Project — Plots & Houses in Azare" },
      { property: "og:description", content: "Fatara Phase 3, Chara-Chara G.R.A and more. Plots, houses, shops and farms." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  const easyBuy = useEasyBuy();
  const { data: props = [] } = useQuery(propertiesQuery());
  const { data: zones = [] } = useQuery(zonesQuery());
  const latest = props.filter((p) => p.status !== "sold").slice(0, 6);

  const nav = useNavigate();
  const [qz, setQz] = useState("");
  const [qc, setQc] = useState("");
  const [qt, setQt] = useState<"" | "sale" | "rent">("");
  const qf = "h-11 w-full rounded-lg border bg-card px-3 text-sm text-foreground";
  return (
    <>
      <section className="relative isolate overflow-hidden">
        <img src={heroImg} alt="G10 estate in Azare" width={1600} height={640} className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-hero-overlay" />
        <div className="mx-auto max-w-7xl px-4 pb-14 pt-24 sm:pb-20 sm:pt-36">
          <span className="inline-block rounded-full bg-gold px-3 py-1 text-xs font-bold text-gold-foreground">{easyBuy ? "EASY BUY · Biya a hankali" : "Azare · Bauchi State"}</span>
          <h1 className="mt-4 max-w-3xl text-4xl font-extrabold leading-tight text-primary-foreground sm:text-6xl">
            Own land in Azare — <span className="text-gold">without the pressure.</span>
          </h1>
          <p className="mt-4 max-w-xl text-base text-primary-foreground/85 sm:text-lg">{COMPANY.motto}. Plots, houses, shops and farmland with {easyBuy ? "flexible zero-interest installments" : "trusted documentation"}.</p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Button asChild variant="gold" size="lg"><Link to="/properties">Browse properties</Link></Button>
            <Button asChild variant="heroOutline" size="lg">
              <a href={waLink("Hello G10 City Project, I'm interested in your properties.")} target="_blank" rel="noreferrer"><WhatsAppIcon /> Chat on WhatsApp</a>
            </Button>
          </div>
          <form onSubmit={(e) => { e.preventDefault(); nav({ to: "/properties", search: { tx: qt || undefined, cat: qc || undefined, cond: undefined, zone: qz || undefined, easy: undefined } }); }}
            className="mt-8 grid max-w-3xl grid-cols-2 gap-2 rounded-2xl bg-card/95 p-3 shadow-card backdrop-blur sm:grid-cols-4">
            <select aria-label="Zone" className={qf} value={qz} onChange={(e) => setQz(e.target.value)}>
              <option value="">All zones</option>{zones.map((z) => <option key={z.id} value={z.name}>{z.name}</option>)}
            </select>
            <select aria-label="Category" className={qf} value={qc} onChange={(e) => setQc(e.target.value)}>
              <option value="">All types</option>{Object.entries(CATEGORY_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <select aria-label="Sale or rent" className={qf} value={qt} onChange={(e) => setQt(e.target.value as "" | "sale" | "rent")}>
              <option value="">Sale or rent</option><option value="sale">For Sale</option><option value="rent">For Rent</option>
            </select>
            <Button type="submit" size="lg" className="h-11"><Search className="size-4" /> Search</Button>
          </form>
        </div>
      </section>

      <section className="border-b bg-card">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-6 lg:grid-cols-4">
          {[
            easyBuy ? { icon: Wallet, t: "0% interest", d: "Easy Buy installments" } : { icon: Wallet, t: "Fair prices", d: "Plots, houses & shops" },
            { icon: ShieldCheck, t: "Verified plots", d: "Surveyed 50×100ft" },
            { icon: MapPinned, t: "6 zones", d: "Across Azare" },
            { icon: Building2, t: "7 Business Services", d: "Property, blocks & more" },
          ].map(({ icon: I, t, d }) => (
            <div key={t} className="flex items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary"><I className="size-5" /></span>
              <div><div className="font-display text-sm font-bold">{t}</div><div className="text-xs text-muted-foreground">{d}</div></div>
            </div>
          ))}
        </div>
      </section>

      <TrustStats />

      <FeaturedEstates />

      <DivisionsSection />

      {easyBuy && <section className="bg-secondary/60">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 lg:grid-cols-2">
          <div>
            <div className="text-sm font-semibold uppercase tracking-wider text-gold">The EASY BUY plan</div>
            <h2 className="mt-1 text-3xl font-bold text-primary-deep">Tsarin biyan kudi a hankali ba tare da matsin lamba ba</h2>
            <p className="mt-4 text-muted-foreground">Built for first-time buyers, young builders and investors. Pay a down payment, then spread the balance over 3 to 24 months — with zero interest.</p>
            <ol className="mt-6 space-y-3">
              {["Pick a plot or house with the EASY BUY badge", "Choose your down payment and duration", "Tap Apply — we reply on WhatsApp"].map((s, i) => (
                <li key={s} className="flex items-center gap-3"><span className="grid size-8 place-items-center rounded-full bg-primary font-bold text-primary-foreground">{i + 1}</span>{s}</li>
              ))}
            </ol>
          </div>
          <EasyBuyCalculator />
        </div>
      </section>}

      <section className="mx-auto max-w-7xl px-4 py-14">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="text-2xl font-bold text-primary-deep sm:text-3xl">Latest listings</h2>
          <Link to="/properties" className="text-sm font-semibold text-primary">See all →</Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {latest.map((p) => <PropertyCard key={p.id} p={p} />)}
        </div>
      </section>

      <ZonePicker zones={zones} props={props} />

      <TestimonialsAndCta />
    </>
  );
}

function ZonePicker({ zones, props }: { zones: { id: string; name: string; description: string | null }[]; props: { zone_id: string | null }[] }) {
  const [id, setId] = useState("");
  const z = zones.find((x) => x.id === id) ?? zones[0];
  if (!z) return null;
  const count = props.filter((p) => p.zone_id === z.id).length;
  return (
    <section className="mx-auto max-w-3xl px-4 pb-16">
      <div className="rounded-3xl border bg-card p-6 shadow-card">
        <p className="text-xs font-semibold uppercase tracking-widest text-gold-foreground">Explore by location</p>
        <h2 className="mt-1 text-2xl font-bold text-primary-deep">Zones in Azare</h2>
        <label htmlFor="zone-pick" className="sr-only">Choose a zone</label>
        <select id="zone-pick" value={z.id} onChange={(e) => setId(e.target.value)} className="mt-4 h-12 w-full rounded-xl border bg-background px-4 font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-ring">
          {zones.map((x) => <option key={x.id} value={x.id}>{x.name}{x.description ? ` — ${x.description}` : ""}</option>)}
        </select>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-secondary p-4">
          <div>
            <div className="font-display text-lg font-bold text-primary-deep">{z.name}</div>
            <div className="text-sm text-muted-foreground">{z.description}</div>
            <div className="mt-1 text-xs font-semibold text-primary">{count} listing{count === 1 ? "" : "s"} available</div>
          </div>
          <Button asChild><Link to="/properties" search={{ zone: z.name }}>View properties</Link></Button>
        </div>
      </div>
    </section>
  );
}
