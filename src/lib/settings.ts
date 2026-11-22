import { queryOptions, useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const siteSettingsQuery = () =>
  queryOptions({
    queryKey: ["site-settings"],
    queryFn: async () => {
      const { data } = await supabase.from("site_settings").select("easy_buy_enabled").eq("id", 1).maybeSingle();
      return { easyBuyEnabled: data?.easy_buy_enabled ?? false };
    },
    staleTime: 60_000,
  });

/** Easy Buy is shown only when staff switch it on in the admin dashboard. */
export function useEasyBuy(): boolean {
  const { data } = useQuery(siteSettingsQuery());
  return data?.easyBuyEnabled ?? false;
}
