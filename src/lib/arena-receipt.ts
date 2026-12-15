import { COMPANY } from './brand';
import { ARENA_TYPES, arenaTime, downloadText, downloadBlob, csvCell } from './arena';
import logo from '@/assets/g10-logo.jpg';
export type ReceiptBooking={reference:string;customer_name:string;phone:string;booking_type:string;hours:number;amount:number|string;status:string;receipt_no:string|null;created_at:string;reviewed_at:string|null;arena_sessions:{starts_at:string;ends_at:string}[]};
export function bookingCsv(b:ReceiptBooking){return [['Reference','Customer','Phone','Booking type','Start (Lagos)','End (Lagos)','Amount (NGN)','Status','Receipt number'],...b.arena_sessions.map(s=>[b.reference,b.customer_name,b.phone,b.booking_type,arenaTime(s.starts_at),arenaTime(s.ends_at),b.amount,b.status,b.receipt_no])].map(r=>r.map(csvCell).join(',')).join('\r\n');}
export async function downloadArenaReceipt(b:ReceiptBooking){
 if(b.status!=='approved'||!b.receipt_no)throw new Error('Receipts are available only after payment approval.');
 const {PDFDocument,StandardFonts,rgb}=await import('pdf-lib'); const pdf=await PDFDocument.create();const font=await pdf.embedFont(StandardFonts.Helvetica);const bold=await pdf.embedFont(StandardFonts.HelveticaBold);let page=pdf.addPage([595,842]);let y=800;
 const ink=rgb(.05,.28,.17);const clean=(v:string)=>v.normalize('NFKD').replace(/[^\x20-\x7E]/g,'?');
 const line=(text:string,strong=false)=>{if(y<60){page=pdf.addPage([595,842]);y=800;}const content=clean(text);for(let i=0;i<content.length;i+=83){page.drawText(content.slice(i,i+83),{x:45,y,size:11,font:strong?bold:font,color:ink});y-=20;}};
 try{const response=await fetch(logo);const img=await pdf.embedJpg(await response.arrayBuffer());page.drawImage(img,{x:45,y:730,width:64,height:64});y=710;}catch{y=780;}
 line(COMPANY.name,true);line('G-10 SPORT ARENA - PAYMENT RECEIPT',true);line(COMPANY.address);line(COMPANY.phoneDisplay);y-=15;line(`Receipt: ${b.receipt_no}`,true);line(`Booking reference: ${b.reference}`);line(`Customer / team: ${b.customer_name}`);line(`Phone: ${b.phone}`);line(`Booking: ${ARENA_TYPES.find(x=>x.id===b.booking_type)?.name??b.booking_type}`);line(`Payment method: Bank transfer`);line(`Amount confirmed: NGN ${Number(b.amount).toLocaleString('en-NG')}`,true);line(`Payment status: APPROVED`);line(`Approved: ${b.reviewed_at?arenaTime(b.reviewed_at):'Confirmed by management'}`);y-=15;line('SESSION SCHEDULE (WEST AFRICA TIME)',true);
 for(const s of b.arena_sessions)line(`${arenaTime(s.starts_at)} - ${arenaTime(s.ends_at)}`);
 y-=20;line('Electronically issued after management payment approval.');line('Present this receipt and your booking reference at the arena.');line(COMPANY.motto,true);
 const QRCode=await import('qrcode');const qr=await QRCode.toDataURL(`G10 Sport Arena | Receipt ${b.receipt_no} | Booking ${b.reference}`,{width:160,margin:1});const image=await pdf.embedPng(qr);if(y<150){page=pdf.addPage([595,842]);y=800;}page.drawImage(image,{x:440,y:y-100,width:100,height:100});
 const bytes=await pdf.save();downloadBlob(new Blob([bytes as BlobPart],{type:'application/pdf'}),`${b.receipt_no}.pdf`);
}
export function downloadBookingDetails(b:ReceiptBooking){downloadText(`${b.reference}.csv`,bookingCsv(b));}
