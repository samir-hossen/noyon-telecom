// WhatsApp notification for the admin whenever a new order comes in —
// wired for CallMeBot (callmebot.com), a free personal-notification API.
// Deliberately not the official WhatsApp Business Cloud API: that requires
// Meta business verification and template-message approval before it can
// send anything, which can take days/weeks — CallMeBot works the moment
// you have an API key, which takes about a minute to get. It's meant for
// exactly this "notify one phone number" use case, not for messaging
// customers, so this only ever sends to the admin's own WhatsApp.
//
// The number the alerts go to is the shop's WhatsApp number as set ON THE
// WEBSITE (Admin → Settings → WhatsApp number), not a separate setting:
// the admin changes it on the website and the alerts follow it.
// WHATSAPP_ADMIN_PHONE (env) still overrides it when set, e.g. to send
// alerts to a different phone than the public shop number.
//
// Setup for the sending itself (one-time, ~1 minute):
//   1. Save +34 613 01 49 37 as a contact on the phone that should receive
//      order alerts (this is CallMeBot's bot number, the same for everyone).
//   2. From that phone, WhatsApp message "I allow callmebot to send me
//      messages" to that number.
//   3. CallMeBot replies with your API key.
//   4. Set CALLMEBOT_API_KEY in .env.
// Until the key is set, sendWhatsApp() just logs to the console (same
// fallback pattern as utils/sms.js and utils/mailer.js) so local dev keeps
// working without an account.

import { getWhatsappNumber } from './settings.js';

// The alert number: env override first, otherwise the number set on the
// website (Admin → Settings). Falls back to null when neither is available.
async function adminPhone() {
  if (process.env.WHATSAPP_ADMIN_PHONE) return process.env.WHATSAPP_ADMIN_PHONE;
  return (await getWhatsappNumber().catch(() => null)) || null;
}

function isConfigured(phone) {
  return Boolean(phone && process.env.CALLMEBOT_API_KEY);
}

// Fire-and-forget by convention at the call site (checkout) — a down/
// misconfigured WhatsApp notifier should never block or fail an order.
export async function sendWhatsApp(message) {
  const phone = await adminPhone();
  if (!isConfigured(phone)) {
    console.log('\n----- 💬 WhatsApp (CallMeBot not configured, logging instead) -----');
    console.log('Message:', message);
    console.log('---------------------------------------------------------------------\n');
    return { sent: false, reason: 'not_configured' };
  }

  const params = new URLSearchParams({
    phone,
    text: message,
    apikey: process.env.CALLMEBOT_API_KEY,
  });

  const res = await fetch(`https://api.callmebot.com/whatsapp.php?${params.toString()}`);
  const body = (await res.text()).trim();

  // CallMeBot replies with plain text, not JSON — a successful send starts
  // with "Message queued". Anything else (expired API key, phone not
  // registered, rate limited) is a documented failure mode worth logging.
  if (!res.ok || !body.toLowerCase().startsWith('message queued')) {
    throw new Error(`WhatsApp notification failed (response: ${body || res.status})`);
  }
  return { sent: true, response: body };
}

// Builds the quote-request alert: who asked, for how many items, and the
// first few items — the full list lives in the Admin panel.
export function buildQuoteWhatsAppMessage(quote) {
  const items = Array.isArray(quote.items) ? quote.items : [];
  const shown = items.slice(0, 3).map((i) => `- ${i.name} x${i.qty}`).join('\n');
  return [
    `📋 New quote request from ${quote.name}${quote.businessName ? ` (${quote.businessName})` : ''}`,
    `Phone: ${quote.phone || '-'}`,
    `Items: ${items.length}${shown ? `\n${shown}${items.length > 3 ? `\n… +${items.length - 3} more` : ''}` : ''}`,
    quote.message ? `Message: ${String(quote.message).slice(0, 200)}` : '',
  ].filter(Boolean).join('\n');
}

// Builds the contact-message alert: who wrote and what they said.
export function buildContactWhatsAppMessage({ name, email, phone, message }) {
  return [
    `✉️ New contact message from ${name}`,
    `Phone: ${phone || '-'}`,
    email ? `Email: ${email}` : '',
    '',
    String(message || '').slice(0, 300),
  ].filter(Boolean).join('\n');
}
// Builds the order-alert message text: who ordered, their contact/address,
// what they ordered, and the total — everything an admin needs to start
// fulfilling the order without opening the Admin panel first.
export function buildOrderWhatsAppMessage(order) {
  const shortOrderId = order.id.slice(-8).toUpperCase();
  const itemLines = order.items.map((i) => `- ${i.name} x${i.qty}`).join('\n');
  const ship = order.shipping || {};
  return [
    `🛒 New order #${shortOrderId}`,
    `Name: ${ship.name || '-'}`,
    `Phone: ${ship.phone || '-'}`,
    `Address: ${ship.address || ''}${ship.city ? `, ${ship.city}` : ''}`,
    `Payment: ${order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online'}`,
    '',
    'Items:',
    itemLines,
    '',
    `Total: ৳${Math.round(order.total).toLocaleString('en-BD')}`,
  ].join('\n');
}
