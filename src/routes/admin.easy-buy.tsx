import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Pencil, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/admin/easy-buy")({ component: Programs });

type Form = { name: string; description: string; min_down_pct: string; max_months: string; active: boolean };
const empty: Form = { name: "", description: "", min_down_pct: "20", max_months: "12", active: true };

function Programs() {
  const qc = useQueryClient();
  const { data = [] } = useQuery({ queryKey: ["easy_buy_programs"], queryFn: async () => { const { data, error } = await supabase.from("easy_buy_programs").select("*").order("sort"); if (error) throw error; return data; } });
  const [f, setF] = useState<Form>(empty);
  const [editing, setEditing] = useState<string | null>(null);
  const refresh = () => qc.invalidateQueries({ queryKey: ["easy_buy_programs"] });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!f.name.trim()) { toast.error("Enter a program name"); return; }
    const row = { name: f.name.trim(), description: f.description || null, min_down_pct: Number(f.min_down_pct) || 0, max_months: Number(f.max_months) || 1, active: f.active };
    const { error } = editing ? await supabase.from("easy_buy_programs").update(row).eq("id", editing) : await supabase.from("easy_buy_programs").insert({ ...row, sort: data.length + 1 });
    if (error) { toast.error(error.message); return; }
    toast.success(editing ? "Program updated" : "Program added");
    setF(empty); setEditing(null); refresh();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary-deep">Easy Buy Programs</h1>
      <form onSubmit={save} className="grid gap-3 rounded-2xl border bg-card p-4 sm:grid-cols-2">
        <Input placeholder="Program name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <Input placeholder="Short description" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
        <label className="text-sm">Minimum down payment (%)<Input type="number" min={0} max={100} value={f.min_down_pct} onChange={(e) => setF({ ...f, min_down_pct: e.target.value })} /></label>
        <label className="text-sm">Maximum months to pay<Input type="number" min={1} value={f.max_months} onChange={(e) => setF({ ...f, max_months: e.target.value })} /></label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.active} onChange={(e) => setF({ ...f, active: e.target.checked })} /> Show on website</label>
        <div className="flex gap-2 sm:justify-end">
          {editing && <Button type="button" variant="outline" onClick={() => { setEditing(null); setF(empty); }}>Cancel</Button>}
          <Button type="submit">{editing ? "Save changes" : "Add program"}</Button>
        </div>
      </form>
      <div className="grid gap-3 md:grid-cols-2">
        {data.map((p) => (
          <div key={p.id} className="rounded-2xl border bg-card p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-display font-bold">{p.name} {!p.active && <span className="text-xs text-muted-foreground">(hidden)</span>}</div>
                <div className="text-sm text-muted-foreground">{p.description}</div>
                <div className="mt-1 text-xs font-semibold text-primary">From {p.min_down_pct}% down · up to {p.max_months} months</div>
              </div>
              <div className="flex gap-3">
                <button aria-label="Edit program" onClick={() => { setEditing(p.id); setF({ name: p.name, description: p.description ?? "", min_down_pct: String(p.min_down_pct), max_months: String(p.max_months), active: p.active }); }}><Pencil className="size-4" /></button>
                <button aria-label="Delete program" className="text-destructive" onClick={async () => { if (!confirm(`Delete "${p.name}"?`)) return; const { error } = await supabase.from("easy_buy_programs").delete().eq("id", p.id); if (error) toast.error(error.message); else refresh(); }}><Trash2 className="size-4" /></button>
              </div>
            </div>
          </div>
        ))}
        {!data.length && <p className="text-sm text-muted-foreground">No programs yet.</p>}
      </div>
    </div>
  );
}
