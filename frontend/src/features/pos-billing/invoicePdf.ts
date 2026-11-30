import { Alert } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { brand } from '@/shared/theme';
import { formatRupees } from '@/features/staff/format';

export type InvoiceData = {
  number: string;
  date: string;
  customer: string;
  phone: string;
  staff: string;
  lines: { name: string; price: number }[];
  subtotal: number;
  pct: number;
  discount: number;
  gst: number;
  total: number;
  method: string;
  paid: number;
  balance: number;
  status: string;
};

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const html = (d: InvoiceData) => `<html><head><meta charset="utf-8"/><style>
  body{font-family:Helvetica,Arial,sans-serif;color:${brand.plumDeep};padding:28px;font-size:13px}
  h1{font-size:26px;margin:0}.sm{color:#7A6A85;font-size:11px}
  .head{display:flex;justify-content:space-between;border-bottom:2px solid ${brand.plumDeep};padding-bottom:12px}
  .r{text-align:right}.pair{display:flex;justify-content:space-between;margin:16px 0}
  table{width:100%;border-collapse:collapse}th{font-size:10px;color:#7A6A85;text-align:left;border-bottom:1px solid #ddd;padding:6px 0}
  td{padding:8px 0;border-bottom:1px dashed #ddd}.n{text-align:right}
  .row{display:flex;justify-content:space-between;padding:6px 0}
  .final{background:#F1E4EC;border-radius:10px;padding:12px;margin:10px 0;font-size:18px;font-weight:bold}
  .foot{text-align:center;color:#7A6A85;font-size:11px;margin-top:24px}
</style></head><body>
  <div class="head"><div><h1>Salonova</h1><div class="sm">Salon &amp; Studio · Nashik, Maharashtra</div></div>
  <div class="r"><b style="color:${brand.purple}">TAX INVOICE</b><div class="sm">${esc(d.number)}</div><div class="sm">${esc(d.date)}</div></div></div>
  <div class="pair"><div><div class="sm">BILLED TO</div><b>${esc(d.customer)}</b><div class="sm">${esc(d.phone)}</div></div>
  <div class="r"><div class="sm">SERVED BY</div><b>${esc(d.staff)}</b></div></div>
  <table><tr><th>SERVICE</th><th class="n">QTY</th><th class="n">RATE</th><th class="n">AMOUNT</th></tr>
  ${d.lines.map((l) => `<tr><td>${esc(l.name)}</td><td class="n">1</td><td class="n">${formatRupees(l.price)}</td><td class="n">${formatRupees(l.price)}</td></tr>`).join('')}</table>
  <div class="row"><span>Subtotal</span><b>${formatRupees(d.subtotal)}</b></div>
  <div class="row"><span>Discount (${d.pct}%)</span><b>- ${formatRupees(d.discount)}</b></div>
  <div class="row"><span>GST (18%)</span><b>${formatRupees(d.gst)}</b></div>
  <div class="row final"><span>Final payable</span><span>${formatRupees(d.total)}</span></div>
  <div class="row"><span>Received now · ${esc(d.method)}</span><b>${formatRupees(d.paid)}</b></div>
  <div class="row"><span>Balance due</span><b>${formatRupees(d.balance)}</b></div>
  <div class="row"><span>Payment status</span><b>${d.status}</b></div>
  <div class="foot">Thank you for choosing Salonova · Prices as configured by the owner</div>
</body></html>`;

// creates the PDF and opens the save / share sheet (Save to Files, WhatsApp, Drive...)
export async function savePdf(d: InvoiceData) {
  try {
    const { uri } = await Print.printToFileAsync({ html: html(d) });
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: `Invoice ${d.number}` });
    } else {
      Alert.alert('PDF created', uri);
    }
  } catch {
    Alert.alert('Could not create the PDF', 'Please try again.');
  }
}

export async function printInvoice(d: InvoiceData) {
  try {
    await Print.printAsync({ html: html(d) });
  } catch {
    Alert.alert('Could not print', 'Please try again.');
  }
}