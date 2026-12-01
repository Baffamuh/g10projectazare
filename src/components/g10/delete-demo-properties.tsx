import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel } from "@/components/ui/alert-dialog";

export function DeleteDemoProperties() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const { data: admin = false } = useQuery({ queryKey: ["cleanup-admin"], queryFn: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return false;
    const { data: allowed, error } = await supabase.rpc("has_role", { _user_id: data.user.id, _role: "admin" });
    if (error) throw error;
    return Boolean(allowed);
  }});
  if (!admin) return null;
  return <><Button variant="outline" className="text-destructive" onClick={() => { setText(""); setOpen(true); }}><Trash2 /> Delete demo properties</Button>
    <AlertDialog open={open} onOpenChange={(v) => { if (!busy) setOpen(v); }}><AlertDialogContent>
      <AlertDialogHeader><AlertDialogTitle>Delete original sample listings?</AlertDialogTitle><AlertDialogDescription>Only original, unedited demo properties without photos, sales or inquiries will be deleted. Real listings and transaction records stay safe. This cannot be undone.</AlertDialogDescription></AlertDialogHeader>
      <label className="text-sm font-medium">Type DELETE DEMO to confirm<Input className="mt-1" value={text} onChange={(e) => setText(e.target.value)} /></label>
      <AlertDialogFooter><AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel><Button variant="destructive" disabled={busy || text !== "DELETE DEMO"} onClick={async () => {
        setBusy(true);
        try { const { data, error } = await supabase.rpc("delete_demo_properties"); if (error) throw error;
          await qc.invalidateQueries(); setOpen(false); toast.success(`${data ?? 0} demo properties deleted. Protected records were retained.`);
        } catch (error) { toast.error(error instanceof Error ? error.message : "Could not delete demo properties"); } finally { setBusy(false); }
      }}>{busy ? "Deleting…" : "Delete demo properties"}</Button></AlertDialogFooter>
    </AlertDialogContent></AlertDialog></>;
}