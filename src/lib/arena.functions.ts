import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { bookingSchema, trackingSchema, validateSessions, arenaAmount } from "./arena";

export const submitArenaBooking = createServerFn({method:"POST"}).inputValidator((value:FormData)=>{
  if(!(value instanceof FormData)) throw new Error("Invalid booking.");
  const input=bookingSchema.parse(JSON.parse(String(value.get("booking"))));
  const proof=value.get("proof");
  if(!(proof instanceof File) || proof.size===0 || proof.size>5*1024*1024 || !['image/jpeg','image/png','image/webp','application/pdf'].includes(proof.type)) throw new Error("Upload a JPG, PNG, WebP or PDF payment proof under 5 MB.");
  return {input,proof};
}).handler(async({data})=>{
  const {setResponseHeader}=await import('@tanstack/react-start/server'); setResponseHeader('Cache-Control','private, no-store');
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const {data:settings,error}=await supabaseAdmin.from('arena_settings').select('*').eq('id',1).single();
  if(error || !settings || !settings.bank_name || !settings.account_number || !settings.account_name) throw new Error("Arena bank details are not yet configured. Please contact G10.");
  validateSessions(data.input.type,data.input.hours,data.input.dates,settings);
  if(data.input.quotedAmount!==arenaAmount(data.input.type,data.input.hours,data.input.dates.length,settings)) throw new Error("Prices changed. Refresh and confirm the new fee before submitting payment proof.");
  const bytes=new Uint8Array(await data.proof.arrayBuffer());
  const valid=data.proof.type==='application/pdf'?new TextDecoder().decode(bytes.slice(0,5))==='%PDF-':data.proof.type==='image/png'?bytes[0]===137 && bytes[1]===80:data.proof.type==='image/jpeg'?bytes[0]===255 && bytes[1]===216:new TextDecoder().decode(bytes.slice(0,4))==='RIFF' && new TextDecoder().decode(bytes.slice(8,12))==='WEBP';
  if(!valid) throw new Error("The uploaded file does not match its format.");
  const {count}=await supabaseAdmin.from('arena_bookings').select('id',{count:'exact',head:true}).eq('phone',data.input.phone).gte('created_at',new Date(Date.now()-3600000).toISOString());
  if((count??0)>=5) throw new Error('Too many recent bookings. Please contact G10.');
  const path=`${crypto.randomUUID()}/payment.${data.proof.type==='application/pdf'?'pdf':data.proof.type==='image/png'?'png':data.proof.type==='image/webp'?'webp':'jpg'}`;
  const {error:uploadError}=await supabaseAdmin.storage.from('arena-payment-proofs').upload(path,bytes,{contentType:data.proof.type,upsert:false});
  if(uploadError) throw new Error('Payment proof could not be uploaded. Please try again.');
  const {data:b,error:reserveError}=await supabaseAdmin.rpc('arena_reserve',{_name:data.input.name,_phone:data.input.phone,_type:data.input.type,_hours:data.input.hours,_amount:arenaAmount(data.input.type,data.input.hours,data.input.dates.length,settings),_proof:path,_dates:data.input.dates,_referrer:data.input.referrer});
  if(reserveError){await supabaseAdmin.storage.from('arena-payment-proofs').remove([path]);throw new Error(reserveError.message);}
  return {reference:b.reference,key:b.access_key};
});
export const trackArenaBooking=createServerFn({method:'POST'}).inputValidator(trackingSchema).handler(async({data})=>{
  const {setResponseHeader}=await import('@tanstack/react-start/server');setResponseHeader('Cache-Control','private, no-store');
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const {data:b,error}=await supabaseAdmin.from('arena_bookings').select('reference,customer_name,phone,booking_type,hours,amount,status,hold_until,review_note,receipt_no,created_at,reviewed_at,arena_sessions(*)').eq('reference',data.reference).eq('access_key',data.key).maybeSingle();
  if(error || !b) throw new Error('Booking not found. Check your reference and private tracking key.');return b;
});
export const arenaProofLink=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({id:z.string().uuid()})).handler(async({context,data})=>{
  const {data:b,error}=await context.supabase.from('arena_bookings').select('proof_path').eq('id',data.id).single();
  if(error || !b) throw new Error('Staff access required.');
  const {data:link,error:linkError}=await context.supabase.storage.from('arena-payment-proofs').createSignedUrl(b.proof_path,120);
  if(linkError || !link) throw new Error('Could not open payment proof.');return {url:link.signedUrl};
});
