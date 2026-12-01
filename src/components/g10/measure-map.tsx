import { useEffect, useRef, useState } from "react";
import type * as LT from "leaflet";
import { Button } from "@/components/ui/button";
import { AZARE, areaSummary, distanceM, M_TO_FT, finishBoundary, usableGpsFix, MAX_GPS_ACCURACY_M, type GpsFix, type LatLng } from "@/lib/geo";
import { MapPin, Undo2, Trash2, Play, Pause, Flag, Crosshair } from "lucide-react";
import { toast } from "sonner";

type WalkState = "idle" | "walking" | "paused" | "done";
const fmt = (n: number, d = 1) => n.toLocaleString("en-NG", { maximumFractionDigits: d, minimumFractionDigits: d });

export type MeasureResult = { m2: number; ft2: number; plots: number; lat: number; lng: number };
export default function MeasureMap({ onUse }: { onUse?: (r: MeasureResult) => void } = {}) {
  const el = useRef<HTMLDivElement>(null);
  const L = useRef<typeof LT | null>(null);
  const map = useRef<LT.Map | null>(null);
  const layers = useRef<{ street?: LT.TileLayer; sat?: LT.TileLayer; group?: LT.LayerGroup; me?: LT.CircleMarker }>({});
  const [pts, setPts] = useState<LatLng[]>([]);
  const [base, setBase] = useState<"street" | "sat">("street");
  const [walk, setWalk] = useState<WalkState>("idle");
  const [pos, setPos] = useState<GpsFix | null>(null);
  const [ready, setReady] = useState(false);
  const colors = useRef({ boundary: "", fill: "", track: "", pin: "" });
  const [flash, setFlash] = useState<number | null>(null);
  const [trail, setTrail] = useState<LatLng[]>([]);
  const trailLayer = useRef<LT.Polyline | null>(null);
  const watchId = useRef<number | null>(null);
  const walkRef = useRef<WalkState>("idle");
  walkRef.current = walk;

  useEffect(() => {
    let cancelled = false;
    import("leaflet").then((Lmod) => {
      if (cancelled || !el.current) return;
      const css = getComputedStyle(el.current);
      colors.current = { boundary: css.getPropertyValue("--map-boundary").trim(), fill: css.getPropertyValue("--map-fill").trim(), track: css.getPropertyValue("--map-track").trim(), pin: css.getPropertyValue("--map-pin").trim() };
      L.current = Lmod;
      const m = Lmod.map(el.current, { scrollWheelZoom: false, zoomControl: true }).setView([AZARE.lat, AZARE.lng], 16);
      layers.current.street = Lmod.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap contributors", maxZoom: 19 }).addTo(m);
      layers.current.sat = Lmod.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", { attribution: "Imagery © Esri", maxZoom: 19 });
      layers.current.group = Lmod.layerGroup().addTo(m);
      m.on("click", (e: LT.LeafletMouseEvent) => {
        if (walkRef.current === "idle" || walkRef.current === "done")
        setPts((p) => [...p, { lat: e.latlng.lat, lng: e.latlng.lng }]);
      });
      map.current = m;
      setReady(true);
    });
    return () => { cancelled = true; map.current?.remove(); map.current = null; if (watchId.current != null) navigator.geolocation.clearWatch(watchId.current); };
  }, []);

  useEffect(() => {
    const m = map.current; const { street, sat } = layers.current;
    if (!m || !street || !sat) return;
    if (base === "sat") { m.removeLayer(street); sat.addTo(m); } else { m.removeLayer(sat); street.addTo(m); }
  }, [base, ready]);

  useEffect(() => {
    const Lm = L.current; const g = layers.current.group;
    if (!Lm || !g) return;
    g.clearLayers();
    const ll = pts.map((p) => [p.lat, p.lng] as [number, number]);
    if (pts.length >= 3) Lm.polygon(ll, { color: colors.current.boundary, weight: 5, fillColor: colors.current.fill, fillOpacity: 0.35 }).addTo(g);
    else if (pts.length === 2) Lm.polyline(ll, { color: colors.current.boundary, weight: 5 }).addTo(g);
    const n = pts.length;
    const edges = n >= 3 ? n : n - 1;
    for (let i = 0; i < edges; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      if (!a || !b) continue;
      const d = distanceM(a, b);
      Lm.marker([(a.lat + b.lat) / 2, (a.lng + b.lng) / 2], {
        interactive: false,
        icon: Lm.divIcon({ className: "", html: `<div class="measure-edge">${fmt(d * M_TO_FT, 0)} ft · ${fmt(d)} m</div>`, iconSize: [0, 0] }),
      }).addTo(g);
    }
    pts.forEach((p, i) => {
      const mk = Lm.marker([p.lat, p.lng], {
        draggable: walk === "idle" || walk === "done",
        icon: Lm.divIcon({ className: "", html: `<div class="measure-pin">${i + 1}</div>`, iconSize: [0, 0] }),
      }).addTo(g);
      mk.on("dragend", () => { const q = mk.getLatLng(); setPts((arr) => arr.map((x, j) => (j === i ? { lat: q.lat, lng: q.lng } : x))); });
    });
  }, [pts, ready, walk]);

  useEffect(() => {
    const Lm = L.current; const m = map.current;
    if (!Lm || !m) return;
    if (!pos) { layers.current.me?.remove(); delete layers.current.me; return; }
    if (!layers.current.me) layers.current.me = Lm.circleMarker([pos.lat, pos.lng], { radius: 8, color: colors.current.pin, weight: 3, fillColor: colors.current.track, fillOpacity: 1 }).addTo(m);
    else layers.current.me.setLatLng([pos.lat, pos.lng]);
  }, [pos, ready]);

  useEffect(() => {
    const Lm = L.current; const m = map.current;
    if (!Lm || !m) return;
    const ll = trail.map((p) => [p.lat, p.lng] as [number, number]);
    if (!trailLayer.current) trailLayer.current = Lm.polyline(ll, { color: colors.current.track, weight: 4 }).addTo(m);
    else trailLayer.current.setLatLngs(ll);
  }, [trail, ready]);

  function startWalk() {
    if (!("geolocation" in navigator)) { toast.error("GPS is not available on this device"); return; }
    setWalk("walking");
    walkRef.current = "walking";
    if (watchId.current != null) return;
    let first = true;
    watchId.current = navigator.geolocation.watchPosition(
      (g) => {
        const p = { lat: g.coords.latitude, lng: g.coords.longitude, acc: g.coords.accuracy, timestamp: g.timestamp };
        setPos(p);
        if (walkRef.current === "walking" && usableGpsFix(p)) {
          setTrail((t) => { const last = t[t.length - 1]; return !last || distanceM(last, p) >= 0.8 ? [...t, { lat: p.lat, lng: p.lng }] : t; });
          if (first) { map.current?.setView([p.lat, p.lng], 19); first = false; }
          else map.current?.panTo([p.lat, p.lng], { animate: false });
        }
      },
      (err) => { toast.error("GPS error: " + err.message); if (err.code === 1) { stopWatch(); walkRef.current = "idle"; setWalk("idle"); } },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 },
    );
  }
  function stopWatch() { if (watchId.current != null) navigator.geolocation.clearWatch(watchId.current); watchId.current = null; }
  function markCorner() {
    if (!usableGpsFix(pos)) { toast.error(`Wait for a fresh GPS signal within ±${MAX_GPS_ACCURACY_M} m.`); return; }
    const last = pts[pts.length - 1];
    if (last && distanceM(last, pos) < 0.8) { toast.error("Move to a different corner before marking again."); return; }
    setPts((p) => [...p, { lat: pos.lat, lng: pos.lng }]);
    if (navigator.vibrate) navigator.vibrate(120);
    setFlash(pts.length + 1); setTimeout(() => setFlash(null), 1800);
    toast.success(`Corner ${pts.length + 1} marked (±${Math.round(pos.acc)} m)`);
  }

  function finishWalk() {
    try {
      const boundary = finishBoundary(pts, trail);
      stopWatch(); walkRef.current = "done"; setWalk("done"); setPts(boundary); setPos(null);
      toast.success("Walk finished — boundary closed and estimated area calculated.");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not finish boundary"); }
  }

  function clearMeasurement() {
    stopWatch(); walkRef.current = "idle"; setWalk("idle"); setPts([]); setTrail([]); setPos(null); setFlash(null);
  }

  const s = areaSummary(pts);
  const perimeter = pts.length >= 2 ? pts.reduce((sum, p, i) => { const next = pts[(i + 1) % pts.length]; return !next || (i === pts.length - 1 && pts.length < 3) ? sum : sum + distanceM(p, next); }, 0) : 0;

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border bg-card p-1">
            {(["street", "sat"] as const).map((b) => (
              <Button type="button" key={b} size="sm" variant={base === b ? "default" : "ghost"} onClick={() => setBase(b)}>{b === "street" ? "Street" : "Satellite"}</Button>
            ))}
          </div>
          <Button type="button" size="sm" variant="outline" onClick={() => setPts((p) => p.slice(0, -1))} disabled={!pts.length || walk === "walking" || walk === "paused"}><Undo2 /> Undo</Button>
          <Button type="button" size="sm" variant="outline" onClick={clearMeasurement} disabled={!pts.length && !trail.length && walk === "idle"}><Trash2 /> Clear</Button>
        </div>
        <div className="relative">
          <div ref={el} className="h-[60vh] min-h-[380px] w-full overflow-hidden rounded-2xl border" />
          {walk === "walking" && <div className="pointer-events-none absolute left-3 top-3 z-[500] rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground shadow">● Recording walk · {trail.length} points</div>}
          {flash != null && <div className="pointer-events-none absolute inset-x-0 top-1/3 z-[500] mx-auto w-fit rounded-2xl bg-primary px-6 py-4 text-center font-display text-xl font-bold text-primary-foreground shadow-lg">Corner {flash} marked ✓</div>}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">Tap the map to drop numbered corner pins. Drag pins to adjust.</p>
      </div>
      <aside className="space-y-4">
        <div className="rounded-2xl border bg-card p-5 shadow-card">
          <h3 className="font-display font-bold text-primary-deep">Area</h3>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Stat label="Square metres" value={`${fmt(s.m2)} m²`} />
            <Stat label="Square feet" value={`${fmt(s.ft2, 0)} ft²`} />
            <Stat label="50×100ft plots" value={fmt(s.plots, 2)} highlight />
            <Stat label="Perimeter" value={`${fmt(perimeter)} m`} />
          </div>
          {onUse && pts.length >= 3 && s.m2 >= 1 && (walk === "idle" || walk === "done") && <Button type="button" className="mt-3 w-full" onClick={() => onUse({ m2: s.m2, ft2: s.ft2, plots: s.plots, lat: pts.reduce((a, p) => a + p.lat, 0) / pts.length, lng: pts.reduce((a, p) => a + p.lng, 0) / pts.length })}>Use this measurement</Button>}
          <div className="mt-3 text-xs text-muted-foreground">{pts.length} corner{pts.length === 1 ? "" : "s"}{pts.length < 3 && " · add at least 3"}</div>
        </div>
        <div className="rounded-2xl border bg-card p-5">
          <h3 className="flex items-center gap-2 font-display font-bold text-primary-deep"><MapPin className="size-4" /> GPS Walk Mode</h3>
          <p className="mt-1 text-sm text-muted-foreground">Phone GPS gives indicative estimates, not survey-grade boundaries.</p>
          {pos && <p className="mt-2 text-xs">GPS accuracy: ±{Math.round(pos.acc)} m{!usableGpsFix(pos) && " · Weak or stale signal — not recording"}</p>}
          <div className="mt-3 grid grid-cols-2 gap-2">
            {walk === "idle" || walk === "done" ? (
              <Button type="button" className="col-span-2" onClick={() => { clearMeasurement(); startWalk(); }}><Play /> Start</Button>
            ) : walk === "walking" ? (
              <>
                <Button type="button" variant="gold" className="col-span-2" onClick={markCorner} disabled={!usableGpsFix(pos)}><Crosshair /> Mark corner</Button>
                <Button type="button" variant="outline" onClick={() => { walkRef.current = "paused"; setWalk("paused"); }}><Pause /> Pause</Button>
                <Button type="button" onClick={finishWalk}><Flag /> Finish</Button>
              </>
            ) : (
              <>
                <Button type="button" onClick={() => { walkRef.current = "walking"; setWalk("walking"); }}><Play /> Resume</Button>
                <Button type="button" variant="outline" onClick={finishWalk}><Flag /> Finish</Button>
              </>
            )}
          </div>
          {walk === "done" && pts.length >= 3 && <p className="mt-3 text-sm font-medium text-primary">Walk finished — boundary closed.</p>}
        </div>
        <div className="rounded-2xl border border-gold bg-gold-soft p-4 text-sm font-medium text-gold-foreground">
          Estimated Map Boundary Calculation — For indicative planning only. Not a certified cadastral survey.
        </div>
      </aside>
    </div>
  );
}

function Stat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`rounded-xl p-3 ${highlight ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>
      <div className={`text-[11px] ${highlight ? "text-primary-foreground/70" : "text-muted-foreground"}`}>{label}</div>
      <div className="font-display text-base font-bold">{value}</div>
    </div>
  );
}
