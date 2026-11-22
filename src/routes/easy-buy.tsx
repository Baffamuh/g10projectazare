import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { siteSettingsQuery } from "@/lib/settings";
import { EasyBuyCalculator } from "@/components/g10/easy-buy-calculator";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/easy-buy")({
  beforeLoad: async ({ context }) => {
    const s = await context.queryClient.ensureQueryData(siteSettingsQuery());
    if (!s.easyBuyEnabled) throw redirect({ to: "/properties" });
  },
  head: () => ({
    meta: [
      { title: "EASY BUY Installment Plan — G10 City Project Azare" },
      { name: "description", content: "Zero-interest installment plan for plots and houses in Azare. Pay over 3, 6, 12 or 24 months." },
      { property: "og:title", content: "G10 EASY BUY — pay small-small, no interest" },
      { property: "og:description", content: "Calculate your monthly payment and apply on WhatsApp." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-2">
      <div>
        <span className="rounded-full bg-gold px-3 py-1 text-xs font-bold text-gold-foreground">EASY BUY</span>
        <h1 className="mt-4 text-4xl font-extrabold text-primary-deep">Pay small-small. Own it for life.</h1>
        <p className="mt-4 text-lg text-muted-foreground">Tsarin biyan kudi a hankali ba tare da matsin lamba ba — a flexible installment plan for first-time buyers, young builders and investors.</p>
        <ul className="mt-6 space-y-3">
          {["Zero interest — you pay exactly the listed price", "Down payment from 20%", "Durations of 3, 6, 12 or 24 months", "Allocation on completion of payment"].map((t) => (
            <li key={t} className="rounded-xl border bg-card p-3 font-medium">{t}</li>
          ))}
        </ul>
        <Programs />
        <Button asChild size="lg" className="mt-6"><Link to="/properties" search={{ easy: true }}>See Easy Buy properties</Link></Button>
      </div>
      <EasyBuyCalculator />
    </div>
  ),
});

function Programs() {
  const { data = [] } = useQuery({ queryKey: ["easy_buy_programs", "public"], queryFn: async () => { const { data } = await supabase.from("easy_buy_programs").select("id,name,description,min_down_pct,max_months").eq("active", true).order("sort"); return data ?? []; } });
  if (!data.length) return null;
  return (
    <div className="mt-6 space-y-3">
      <h2 className="font-display text-xl font-bold text-primary-deep">Our programs</h2>
      {data.map((p) => (
        <div key={p.id} className="rounded-xl border-2 border-gold bg-card p-4">
          <div className="font-display font-bold">{p.name}</div>
          {p.description && <div className="text-sm text-muted-foreground">{p.description}</div>}
          <div className="mt-1 text-xs font-semibold text-primary">From {p.min_down_pct}% down · up to {p.max_months} months</div>
        </div>
      ))}
    </div>
  );
}
