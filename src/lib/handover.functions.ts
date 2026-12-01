import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { requireHandoverOwner, requireOwnerCandidate } from "./handover";

export const approveRegisteredOwner = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ email: z.string().trim().email() }))
  .handler(async ({ context, data }) => {
    const { data: allowed, error: roleError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (roleError || !allowed) throw new Error("Administrator access required.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // Bounded pagination; disclose only the explicitly entered email, never an account directory.
    let candidate: { id: string; email_confirmed_at?: string } | undefined;
    for (let page = 1; page <= 20; page++) {
      const { data: result, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: 100 });
      if (error) throw new Error("Could not check the registered owner. Try again.");
      candidate = result.users.find((u) => u.email?.toLowerCase() === data.email.toLowerCase());
      if (candidate || result.users.length < 100) break;
    }
    if (!candidate) throw new Error("No matching account. Ask the owner to register first.");
    requireOwnerCandidate(candidate.id, context.userId, Boolean(candidate.email_confirmed_at));
    const { error } = await context.supabase.rpc("approve_owner_handover", { _owner_id: candidate.id });
    if (error) throw new Error(error.message);
    return { approved: true };
  });

export const completeOwnerHandover = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: allowed, error: roleError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (roleError || !allowed) throw new Error("Administrator access required.");
    const { data: handover, error } = await context.supabase.from("owner_handovers").select("*").eq("id", 1).single();
    if (error || !handover) throw new Error("No approved handover found.");
    requireHandoverOwner(context.userId, handover.owner_user_id, handover.previous_user_id);
    if (handover.completed) return { completed: true };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error: deletionError } = await supabaseAdmin.auth.admin.deleteUser(handover.previous_user_id);
    // A previous successful deletion may have been interrupted before completion was recorded.
    if (deletionError && deletionError.status !== 404) throw new Error("Old account could not be removed. Your access is safe; retry handover.");
    const { error: saveError } = await context.supabase.from("owner_handovers").update({ completed: true }).eq("id", 1);
    if (saveError) throw new Error("Old account removed. Retry to finish recording handover.");
    return { completed: true };
  });