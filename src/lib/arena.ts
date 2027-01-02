import { z } from "zod";
import type { Tables } from "@/integrations/supabase/types";
export type ArenaSettings = Tables<"arena_settings">;
export type ArenaBooking = Tables<"arena_bookings"> & { arena_sessions: Tables<"arena_sessions">[] };
export const ARENA_TYPES = [
  { id: "regular", name: "Regular booking", rate: 13000, unit: "hour" },
  { id: "three_days", name: "3 days per week", rate: 12000, unit: "hour" },
  { id: "monthly", name: "Monthly subscription", rate: 120000, unit: "month" },
  { id: "morning", name: "Morning training", rate: 7000, unit: "hour" },
  { id: "evening", name: "Evening training", rate: 7000, unit: "hour" },
  { id: "night", name: "Night training", rate: 7000, unit: "hour" },
  { id: "event", name: "Events", rate: 20000, unit: "hour" },
] as const;
export const MONTHLY_SESSIONS = 8;
export const MONTHLY_HOURS = 2;
export type ArenaType = typeof ARENA_TYPES[number]["id"];
export const bookingSchema = z.object({ name: z.string().trim().min(2).max(120), phone: z.string().trim().regex(/^\+?[0-9 ()-]{7,25}$/), type: z.enum(["regular","three_days","monthly","morning","evening","night","event"]), hours: z.coerce.number().int().min(1).max(6), quotedAmount: z.number().positive().max(10000000000), dates: z.array(z.string().datetime()).min(1).max(31), referrer: z.string().trim().max(160).default(""), website: z.string().max(0).default("") });
export const trackingSchema = z.object({ reference: z.string().trim().regex(/^G10-ARN-\d{4}-\d{6,}$/), key: z.string().uuid() });
export function arenaRate(type: ArenaType, settings: ArenaSettings) { return settings[`${type}_rate`]; }
export function arenaAmount(type: ArenaType, hours: number, sessions: number, settings: ArenaSettings) { return arenaRate(type, settings)*(type === "monthly" ? 1 : hours*sessions); }
export function localDate(d: Date) { return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos", year:"numeric",month:"2-digit",day:"2-digit" }).format(d); }
export function arenaTime(d: string) { return new Intl.DateTimeFormat("en-NG", { timeZone:"Africa/Lagos", weekday:"short", day:"numeric", month:"short", year:"numeric",hour:"numeric",minute:"2-digit" }).format(new Date(d)); }
export function sessionStart(day: string, hour: number) { return new Date(new Date(`${day}T00:00:00+01:00`).getTime()+hour*3600000).toISOString(); }
export function overlaps(start: string, hours: number, slots: {starts_at:string;ends_at:string}[]) { const s=new Date(start).getTime(); return slots.some(x=>s<new Date(x.ends_at).getTime() && s+hours*3600000>new Date(x.starts_at).getTime()); }
export function arenaWhatsAppMessage(request: {name:string; phone:string; type:ArenaType; hours:number; dates:string[]; amount:number; referrer:string}) {
  const packageName=ARENA_TYPES.find(x=>x.id===request.type)?.name??request.type;
  const sessions=request.dates.map(arenaTime).map(x=>`- ${x}`).join("\n");
  const schedule=request.type==='monthly'
    ? `Schedule: ${MONTHLY_SESSIONS} sessions per month (${MONTHLY_SESSIONS/4} sessions per week), ${MONTHLY_HOURS} hours per session.\nThe Arena Director will match these sessions to unbooked times and confirm the schedule.`
    : `Duration: ${request.hours} hour${request.hours===1?"":"s"}\nSession(s):\n${sessions}`;
  return [
    "⚽ G10 SPORT ARENA BOOKING REQUEST",
    `Name/team: ${request.name.trim()}`,
    `Phone: ${request.phone.trim()}`,
    `Package: ${packageName}`,
    schedule,
    `Total fee: ₦${Math.round(request.amount).toLocaleString("en-NG")}`,
    `Referred by: ${request.referrer.trim()||"Not specified"}`,
    "",
    "Please confirm slot availability before I transfer. If I have already paid, I will attach my payment receipt in this WhatsApp chat.",
    request.type==='monthly'
      ? "I understand my monthly subscription is not confirmed until the Arena Director assigns and confirms my schedule."
      : "I understand this request is not confirmed until G10 confirms it.",
  ].join("\n");
}
export function validateSessions(type: ArenaType, hours: number, dates: string[], settings: ArenaSettings, now=Date.now()) {
  if(type==='monthly') {
    if(hours!==MONTHLY_HOURS || dates.length!==0) throw new Error("Monthly sessions are two hours each and scheduled by the Arena Director.");
    return;
  }
  if(new Set(dates).size!==dates.length) throw new Error("Choose different dates for each session.");
  const sorted=dates.map(x=>new Date(x).getTime()).sort((a,b)=>a-b);
  if(sorted.some((x,i)=>i>0 && x<(sorted[i-1]??0)+hours*3600000)) throw new Error("Your selected sessions overlap.");
  if(type==='three_days' && (dates.length!==3 || (sorted[2]??0)-(sorted[0]??0)>6*86400000)) throw new Error("Choose exactly three different days within one week.");
  if(type==='three_days' && new Set(dates.map(d=>localDate(new Date(d)))).size!==3) throw new Error("Choose three different days.");
  if(type!=='three_days' && dates.length!==1) throw new Error("Choose one session for this booking type.");
  for(const d of dates) {
    const time=new Date(d).getTime(); if(!Number.isFinite(time) || time<=now || time>now+180*86400000) throw new Error("Choose a future session within six months.");
    const local=new Date(time+3600000); const h=local.getUTCHours();
    const businessHour=h<settings.opening_hour && settings.closing_hour>24 ? h+24 : h;
    if(local.getUTCMinutes()!==0 || local.getUTCSeconds()!==0 || local.getUTCMilliseconds()!==0 || businessHour<settings.opening_hour || businessHour+hours>settings.closing_hour) throw new Error("Choose whole-hour sessions within opening hours.");
    const trainingWindow=type==='morning'?{start:settings.morning_start,end:settings.morning_end}:type==='evening'?{start:settings.evening_start,end:settings.evening_end}:type==='night'?{start:settings.night_start,end:settings.night_end}:null;
    if(trainingWindow && (trainingWindow.start===null || trainingWindow.end===null || businessHour<trainingWindow.start || businessHour+hours>trainingWindow.end)) throw new Error("Training times are not configured or this session is outside training hours.");
  }
}
export function csvCell(v: unknown) { const s=String(v??""); return '"'+(/^[=+@\-\t\r]/.test(s)?"'":"")+s.replaceAll('"','""')+'"'; }
export function downloadText(name:string,text:string,type="text/csv;charset=utf-8") { downloadBlob(new Blob([text],{type}),name); }

export function downloadBlob(blob: Blob, name: string) { const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000); }
