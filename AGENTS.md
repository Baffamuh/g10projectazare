<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Owner handover requires current-admin approval of a verified registered account and completion by the new owner; public registration must never grant roles or delete accounts.
- Privileged account deletion runs in authenticated server functions after caller-role and handover-participant checks; only the recorded outgoing account is removed.
- Demo cleanup uses explicit original-sample markers and preserves listings linked to photos, inquiries or sales; saving an edited listing clears its sample marker.
- Measurement uses geodesic estimates with exact feet conversions, fresh GPS quality gating and explicit finish validation; never represent phone GPS as a certified survey.
- The operating manual is an admin child route with print styling, so it remains behind the existing staff gate.
- Arena booking evidence stays in a private storage bucket; public tracking requires both reference and random access key so sequential references cannot expose customers.
- Arena reservation and approval share a transaction-level lock; booking prices and package eligibility are validated on the server before storage and reservation.
- Arena reports aggregate totals in the database and paginate exports; PDF receipts are generated locally only from approved booking data to avoid paid services.
