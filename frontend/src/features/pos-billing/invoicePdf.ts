import { Alert } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Asset } from 'expo-asset';
import * as FileSystem from 'expo-file-system/legacy';
import { brand, colors, fonts, fontAssets, gradients } from '@/shared/theme';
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

// embeds the app fonts (fonts.ts) into the PDF; falls back to system fonts if loading fails
let faces: string | null = null;
async function fontFaces(): Promise<string> {
  if (faces !== null) return faces;
  try {
    const names = [fonts.heading, fonts.sans, fonts.sansBold];
    const css = await Promise.all(
      names.map(async (n) => {
        const asset = Asset.fromModule(fontAssets[n]);
        await asset.downloadAsync();
        const b64 = await FileSystem.readAsStringAsync(asset.localUri as string, { encoding: 'base64' });
        return `@font-face{font-family:'${n}';src:url(data:font/ttf;base64,${b64}) format('truetype')}`;
      }),
    );
    faces = css.join('');
  } catch {
    faces = '';
  }
  return faces;
}

const FALLBACK = 'Helvetica,Arial,sans-serif';

const html = (d: InvoiceData, fontCss: string) => `<html><head><meta charset="utf-8"/><style>
  ${fontCss}
  html,body{-webkit-print-color-adjust:exact;print-color-adjust:exact}
  body{margin:0;padding:20px;font-family:'${fonts.sans}',${FALLBACK};color:${brand.plumDeep};font-size:13px}
  b,th{font-weight:normal;font-family:'${fonts.sansBold}',${FALLBACK}}
  .frame{background:linear-gradient(90deg,${brand.rose},${brand.purple}99,${brand.plumDeep});padding:10px;border-radius:22px}
  .card{background:${brand.white};border-radius:14px;padding:35px}
  h1{font-family:'${fonts.heading}',${FALLBACK};font-weight:normal;font-size:28px;margin:0}
  .sm{color:${colors.textMuted};font-size:11px}
  .head{display:flex;justify-content:space-between;border-bottom:2px solid ${brand.plumDeep};padding-bottom:12px}
  .r{text-align:right}.pair{display:flex;justify-content:space-between;margin:16px 0}
  table{width:100%;border-collapse:collapse}
  th{font-size:10px;color:${colors.textMuted};text-align:left;border-bottom:1px solid ${brand.muted};padding:6px 0}
  td{padding:8px 0;border-bottom:1px dashed ${brand.muted}}.n{text-align:right}
  .row{display:flex;justify-content:space-between;padding:6px 0}
  .final{background:${brand.lavender};border-radius:10px;padding:12px;margin:10px 0;align-items:center}
  .big{font-family:'${fonts.heading}',${FALLBACK};font-size:22px}
  .foot{text-align:center;color:${colors.textMuted};font-size:11px;margin-top:24px}
</style></head><body>
<div class="frame"><div class="card">
  <div class="head"><div><h1>Salonova</h1><div class="sm">Salon &amp; Studio · Nashik, Maharashtra</div></div>
  <div class="r"><b style="color:${brand.purple}">TAX INVOICE</b><div class="sm">${esc(d.number)}</div><div class="sm">${esc(d.date)}</div></div></div>
  <div class="pair"><div><div class="sm">BILLED TO</div><b>${esc(d.customer)}</b><div class="sm">${esc(d.phone)}</div></div>
  <div class="r"><div class="sm">SERVED BY</div><b>${esc(d.staff)}</b></div></div>
  <table><tr><th>SERVICE</th><th class="n">QTY</th><th class="n">RATE</th><th class="n">AMOUNT</th></tr>
  ${d.lines.map((l) => `<tr><td>${esc(l.name)}</td><td class="n">1</td><td class="n">${formatRupees(l.price)}</td><td class="n">${formatRupees(l.price)}</td></tr>`).join('')}</table>
  <div class="row"><span>Subtotal</span><b>${formatRupees(d.subtotal)}</b></div>
  <div class="row"><span>Discount (${d.pct}%)</span><b>- ${formatRupees(d.discount)}</b></div>
  <div class="row"><span>GST (18%)</span><b>${formatRupees(d.gst)}</b></div>
  <div class="row final"><span>Final payable</span><span class="big">${formatRupees(d.total)}</span></div>
  <div class="row"><span>Received now · ${esc(d.method)}</span><b>${formatRupees(d.paid)}</b></div>
  <div class="row"><span>Balance due</span><b>${formatRupees(d.balance)}</b></div>
  <div class="row"><span>Payment status</span><b>${esc(d.status)}</b></div>
  <div class="foot">Thank you for choosing Salonova · Prices as configured by the owner</div>
</div></div>
</body></html>`;

// creates the PDF and opens the save / share sheet (Save to Files, WhatsApp, Drive...)
export async function savePdf(d: InvoiceData) {
  try {
    const { uri } = await Print.printToFileAsync({ html: html(d, await fontFaces()) });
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
    await Print.printAsync({ html: html(d, await fontFaces()) });
  } catch {
    Alert.alert('Could not print', 'Please try again.');
  }
}