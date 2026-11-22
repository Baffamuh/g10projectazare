// Free, offline property matcher: ranks available listings by budget, zone and keywords.
export type MatchInput = { budget: number; zone: string; needs: string };
export type Matchable = {
  code: string; title: string; category: string; transaction: string; condition: string | null;
  price: number | string; status: string; units_available: number; published?: boolean;
  zones: { name: string } | null; areas: { name: string } | null;
};
export type Pick = { code: string; reason: string; score: number };

const CAT_WORDS: Record<string, string[]> = {
  house: ["house", "home", "flat", "apartment", "bungalow", "duplex", "room", "gida"],
  residential_land: ["plot", "land", "residential", "build", "fili", "family"],
  commercial_land: ["commercial", "business", "plaza", "office", "filling", "warehouse"],
  farm: ["farm", "farmland", "agric", "agricultural", "gona", "poultry", "crop"],
  shop: ["shop", "store", "kanti", "shago", "market", "unit"],
};

export function matchProperties(list: Matchable[], input: MatchInput, max = 4): Pick[] {
  const needs = input.needs.toLowerCase();
  const wantsRent = /\b(rent|lease|haya)\b/.test(needs);
  const wantsSale = /\b(buy|sale|purchase|own|saya)\b/.test(needs);
  const wantedCats = Object.entries(CAT_WORDS).filter(([, w]) => w.some((x) => needs.includes(x))).map(([c]) => c);
  const qty = Number(needs.match(/\b(\d{1,2})\s*(plots?|houses?|shops?|units?|farms?)/)?.[1] ?? 1);

  const scored = list
    .filter((p) => p.status === "available" && p.published !== false && p.units_available > 0)
    .map((p) => {
      const price = Number(p.price) || 0;
      const total = price * qty;
      const reasons: string[] = [];
      let score = 0;
      if (input.budget > 0) {
        if (total <= input.budget) { score += 40; reasons.push("within your budget"); }
        else if (total <= input.budget * 1.2) { score += 15; reasons.push("slightly above your budget"); }
        else score -= 1000;
      }
      if (input.zone) {
        if (p.zones?.name === input.zone) { score += 30; reasons.push(`in ${input.zone}`); }
        else score -= 10;
      }
      if (wantedCats.length) {
        if (wantedCats.includes(p.category)) { score += 25; reasons.push("matches the type you want"); }
        else score -= 40;
      }
      if (wantsRent && !wantsSale) score += p.transaction === "rent" ? 15 : -20;
      if (wantsSale && !wantsRent) score += p.transaction === "sale" ? 15 : -20;
      if (qty > 1 && p.units_available >= qty) { score += 10; reasons.push(`${p.units_available} available`); }
      const words = needs.split(/\W+/).filter((w) => w.length > 3);
      const text = `${p.title} ${p.areas?.name ?? ""}`.toLowerCase();
      if (words.some((w) => text.includes(w))) score += 5;
      return { code: p.code, score, reason: reasons.length ? `Good fit: ${reasons.join(", ")}.` : "Available option you may like." };
    })
    .filter((p) => p.score > 0)
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, max);
}
