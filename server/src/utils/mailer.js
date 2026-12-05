import nodemailer from 'nodemailer';
import { config } from '../config.js';

const { host, port, secure, user, pass, from, to, enabled, types } = config.mail;

let transporter = null;
function getTransporter() {
    if (!transporter) {
        transporter = nodemailer.createTransport({
            host, port, secure,           // Gmail: smtp.gmail.com, 465, secure=true
            auth: { user, pass }
        });
    }
    return transporter;
}

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const TITLES = {
    quote: 'New Price / Quote Request',
    callback: 'New Callback Request',
    enquiry: 'New Fabric Enquiry',
    contact: 'New Contact Message',
    newsletter: 'New Newsletter Signup'
};

const ROWS = [
    ['Reference', 'ref'], ['Name', 'name'], ['Company', 'company'], ['Email', 'email'], ['Phone', 'phone'],
    ['Fabric', 'productName'], ['Fabric code', 'productCode'], ['Quantity', 'quantity'], ['Unit', 'unit'],
    ['Colour', 'colour'], ['City', 'city'], ['Timeline', 'timeline'], ['Preferred time', 'preferredTime'],
    ['Subject', 'subject'], ['Message', 'message']
];

/** Send an admin notification for a saved Submission. Never throws. */
export async function sendSubmissionMail(sub) {
    try {
        if (!enabled) return;
        if (!user || !pass || !to) { console.warn('✉️  Mail skipped: set SMTP_USER, SMTP_PASS and MAIL_TO in server/.env'); return; }
        if (!types.includes(sub.type)) return;

        const data = typeof sub.toObject === 'function' ? sub.toObject() : sub;
        if (data.sample) data.message = `${data.message || ''}${data.message ? '\n\n' : ''}(Fabric sample requested)`;
        const rows = ROWS.filter(([, k]) => data[k]);
        const title = TITLES[data.type] || 'New Website Submission';

        const html = `
      <div style="font-family:Arial,sans-serif;max-width:620px;margin:auto;border:1px solid #e5e5e5;border-radius:8px;overflow:hidden">
        <div style="background:#1c1c1c;color:#fff;padding:16px 20px;font-size:18px">${esc(title)}</div>
        <table style="width:100%;border-collapse:collapse;font-size:14px">
          ${rows.map(([label, k]) => `
            <tr>
              <td style="padding:10px 20px;border-bottom:1px solid #eee;background:#fafafa;width:150px;color:#666;vertical-align:top">${esc(label)}</td>
              <td style="padding:10px 20px;border-bottom:1px solid #eee;white-space:pre-wrap">${esc(data[k])}</td>
            </tr>`).join('')}
        </table>
        <div style="padding:12px 20px;font-size:12px;color:#888">Received ${esc(new Date(data.createdAt || Date.now()).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }))} IST · Also saved in Admin → Enquiries</div>
      </div>`;
        const text = rows.map(([label, k]) => `${label}: ${data[k]}`).join('\n');

        await getTransporter().sendMail({
            from: from || `"SutraWeave Website" <${user}>`,
            to,
            replyTo: data.email || undefined,       // "Reply" dabane par seedha customer ko jaayega
            subject: `${title}${data.name ? ` – ${data.name}` : ''}${data.productName ? ` (${data.productName})` : ''} [${data.ref}]`,
            text,
            html
        });
        console.log(`✉️  Mail sent for ${data.ref}`);
    } catch (err) {
        console.error('✉️  Mail failed:', err.message);
    }
}