import { queryOptions } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
export const arenaSettingsQuery=()=>queryOptions({queryKey:['arena-settings'],queryFn:async()=>{const {data,error}=await supabase.from('arena_settings').select('*').eq('id',1).single();if(error)throw error;return data;}});
