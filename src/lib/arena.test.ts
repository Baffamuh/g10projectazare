import { describe, it, expect } from 'vitest';
import { arenaAmount, arenaRate, arenaWhatsAppMessage, validateSessions, sessionStart, overlaps, csvCell, bookingSchema, MONTHLY_HOURS, MONTHLY_SESSIONS, type ArenaSettings } from './arena';
const settings: ArenaSettings={id:1,bank_name:'Test Bank',account_name:'Test Only',account_number:'0000000000',instructions:'',opening_hour:6,closing_hour:27,morning_start:6,morning_end:11,evening_start:16,evening_end:20,night_start:22,night_end:26,monthly_sessions:8,monthly_hours:2,regular_rate:13000,three_days_rate:12000,monthly_rate:120000,morning_rate:7000,evening_rate:7000,night_rate:7000,event_rate:20000};
const now=new Date('2026-12-15T00:00:00Z').getTime();
describe('official arena rates',()=>{
 it.each([['regular',13000],['three_days',12000],['monthly',120000],['morning',7000],['evening',7000],['night',7000],['event',20000]] as const)('%s uses the official initial rate',(type,rate)=>expect(arenaRate(type,settings)).toBe(rate));
 it('uses edited regular rate for every booked hour',()=>expect(arenaAmount('regular',2,1,{...settings,regular_rate:15000})).toBe(30000));
 it('charges the three-day rate for each hour of all three sessions',()=>expect(arenaAmount('three_days',2,3,settings)).toBe(72000));
 it('charges the monthly subscription once, not per session',()=>expect(arenaAmount('monthly',MONTHLY_HOURS,MONTHLY_SESSIONS,settings)).toBe(120000));
});
describe('arena session eligibility',()=>{
 it('accepts the configured morning training window',()=>expect(()=>validateSessions('morning',1,[sessionStart('2026-12-16',6)],settings,now)).not.toThrow());
 it('rejects morning training outside its configured window',()=>expect(()=>validateSessions('morning',1,[sessionStart('2026-12-16',12)],settings,now)).toThrow('training hours'));
 it('rejects evening training before its allowed hours',()=>expect(()=>validateSessions('evening',1,[sessionStart('2026-12-16',15)],settings,now)).toThrow('training hours'));
 it('rejects unconfigured training',()=>expect(()=>validateSessions('morning',1,[sessionStart('2026-12-16',6)],{...settings,morning_start:null,morning_end:null},now)).toThrow('not configured'));
 it('accepts three different days in a week',()=>expect(()=>validateSessions('three_days',1,[16,18,20].map(d=>sessionStart(`2026-12-${d}`,8)),settings,now)).not.toThrow());
 it('rejects fewer than three package days',()=>expect(()=>validateSessions('three_days',1,[sessionStart('2026-12-16',8)],settings,now)).toThrow('exactly three'));
 it('accepts a director-scheduled monthly request without customer-selected dates',()=>expect(()=>validateSessions('monthly',MONTHLY_HOURS,[],settings,now)).not.toThrow());
 it('rejects customer-selected monthly dates',()=>expect(()=>validateSessions('monthly',MONTHLY_HOURS,[sessionStart('2026-12-16',8)],settings,now)).toThrow('Arena Director'));
 it('requires two hours per monthly session',()=>expect(()=>validateSessions('monthly',1,[],settings,now)).toThrow('two hours'));
 it('rejects overlapping sessions',()=>expect(()=>validateSessions('regular',2,[sessionStart('2026-12-16',8),sessionStart('2026-12-16',9)],settings,now)).toThrow('overlap'));
 it('allows a session ending at 3 AM next day',()=>expect(()=>validateSessions('regular',1,[sessionStart('2026-12-16',26)],settings,now)).not.toThrow());
 it('rejects sessions beyond closing',()=>expect(()=>validateSessions('regular',2,[sessionStart('2026-12-16',26)],settings,now)).toThrow('opening hours'));
 it('rejects invalid dates',()=>expect(()=>validateSessions('regular',1,['invalid'],settings,now)).toThrow('future'));
 it('does not treat adjoining slots as a double booking',()=>expect(overlaps(sessionStart('2026-12-16',9),1,[{starts_at:sessionStart('2026-12-16',8),ends_at:sessionStart('2026-12-16',9)}])).toBe(false));
 it('requires the customer quoted payment amount',()=>expect(bookingSchema.safeParse({name:'Test Customer',phone:'08012345678',type:'regular',hours:1,dates:[sessionStart('2026-12-16',8)]}).success).toBe(false));
});
describe('report safety',()=>{it('escapes spreadsheet formulas in exported referrer names',()=>expect(csvCell('=SUM(1,2)')).toBe('"\'=SUM(1,2)"'));});
describe('WhatsApp arena request',()=>{
 it('includes the chosen customer, package, session, fee and referral details',()=>{
  const message=arenaWhatsAppMessage({name:'  Amina Team ',phone:'08012345678',type:'regular',hours:2,dates:[sessionStart('2026-12-18',16)],amount:26000,referrer:'Musa'});
  expect(message).toContain('Name/team: Amina Team');
  expect(message).toContain('Package: Regular booking');
  expect(message).toContain('Duration: 2 hours');
  expect(message).toContain('₦26,000');
  expect(message).toContain('Referred by: Musa');
  expect(message).toContain('attach my payment receipt in this WhatsApp chat');
  expect(message).toContain('not confirmed until G10 confirms it');
 });
 it('describes the director-assigned monthly schedule and monthly fee',()=>{
  const message=arenaWhatsAppMessage({name:'Amina Team',phone:'08012345678',type:'monthly',hours:MONTHLY_HOURS,dates:[],amount:120000,referrer:''});
  expect(message).toContain(`${MONTHLY_SESSIONS} sessions per month (${MONTHLY_SESSIONS/4} sessions per week), ${MONTHLY_HOURS} hours per session`);
  expect(message).toContain('Arena Director will match these sessions to unbooked times');
  expect(message).toContain('₦120,000');
  expect(message).toContain('not confirmed until the Arena Director assigns and confirms my schedule');
 });
});
