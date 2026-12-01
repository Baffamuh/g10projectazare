import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ShieldCheck, BookOpen } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { approveRegisteredOwner, completeOwnerHandover } from "@/lib/handover.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel } from "@/components/ui/alert-dialog";

export function OwnerHandover() {
  const qc = useQueryClient();
  const approve = useServerFn(approveRegisteredOwner);
  const complete = useServerFn(completeOwnerHandover);
  const [email, setEmail] = useState("");
  const [confirm, setConfirm] = useState<"approve" | "complete" | null>(null);
  const [busy, setBusy] = useState(false);
  const { data } = useQuery({ queryKey: ["owner-handover"], queryFn: async () => {
    const { data: user, error: userError } = await supabase.auth.getUser();
    if (userError || !user.user) return null;
    const { data: roles, error: roleError } = await supabase.from("user_roles").select("role").eq("user_id", user.user.id);
    if (roleError) throw roleError;
    if (!roles?.some((r) => r.role === "admin")) return null;
    const { data: handover, error } = await supabase.from("owner_handovers").select("*").eq("id", 1).maybeSingle();
    if (error) throw error;
    return { userId: user.user.id, handover };
  }});
  if (!data) return null;
  const h = data.handover;
  const owner = h?.owner_user_id === data.userId;
  return <section className="no-print mt-8 border-t pt-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="flex items-center gap-2 text-lg font-bold text-primary-deep"><ShieldCheck className="size-5" /> Owner handover</h2>
      <Button asChild variant="outline"><Link to="/admin/guide"><BookOpen /> Operating manual</Link></Button>
    </div>
    {h?.completed ? <p className="mt-3 text-primary">Handover completed. The previous administrator account has been removed.</p>
      : h ? <div className="mt-3 space-y-3"><p className="text-sm text-muted-foreground">{owner ? "Your owner access is active. Complete handover to permanently remove the previous administrator account." : "Owner approved. Ask them to sign in and complete handover; your account stays active until then."}</p>{owner && <Button onClick={() => setConfirm("complete")}>Complete handover</Button>}</div>
      : <form className="mt-3 max-w-lg space-y-3" onSubmit={(e) => { e.preventDefault(); setConfirm("approve"); }}>
        <p className="text-sm text-muted-foreground">After the owner registers and confirms their email, approve their account here. Other registrations receive no staff access.</p>
        <label className="block text-sm font-medium">Registered owner email<Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="off" className="mt-1" /></label>
        <Button disabled={busy}>Approve owner</Button>
      </form>}
    <AlertDialog open={confirm !== null} onOpenChange={(open) => { if (!open && !busy) setConfirm(null); }}>
      <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>{confirm === "approve" ? "Approve this owner?" : "Remove the previous administrator?"}</AlertDialogTitle><AlertDialogDescription>{confirm === "approve" ? `${email} will receive full administrator access. Check this email with the owner before continuing.` : "This permanently deletes the previous administrator's login account, not properties, inquiries or sales. Your owner account will remain active."}</AlertDialogDescription></AlertDialogHeader>
        <AlertDialogFooter><AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel><Button disabled={busy} onClick={async () => {
          setBusy(true);
          try { if (confirm === "approve") await approve({ data: { email } }); else await complete();
            await qc.invalidateQueries({ queryKey: ["owner-handover"] });
            setConfirm(null); toast.success(confirm === "approve" ? "Owner approved. They can now sign in." : "Handover complete. Previous account removed.");
          } catch (error) { toast.error(error instanceof Error ? error.message : "Could not complete handover"); } finally { setBusy(false); }
        }}>{busy ? "Please wait…" : "Confirm"}</Button></AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </section>;
}