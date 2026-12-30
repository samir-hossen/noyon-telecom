// Small admin-editable settings store backed by the Setting table (see
// prisma/schema.prisma). Currently just the flat delivery fee, which used
// to be a hardcoded constant in orders.routes.js requiring a code deploy
// to change — now an admin can update it from the Admin panel and it takes
// effect on the next checkout (within the cache TTL below).
import prisma from '../prismaClient.js';
import { getOrSet, cache } from './cache.js';

// Legacy flat-fee setting (admin panel only). Checkout actually charges
// by city — ৳100 inside Dhaka / ৳120 outside (utils/delivery.js) — so the
// fallback matches the outside-Dhaka rate, never the old flat ৳150.
export const DEFAULT_DELIVERY_FEE = 120;
export const DEFAULT_WHATSAPP_NUMBER = '8801560047377';

// wa.me expects digits only, including the country code. Accept the common
// Bangladeshi forms an admin is likely to paste, while still allowing a
// valid international number if the sales inbox moves outside Bangladesh.
export function normalizeWhatsappNumber(value) {
  const digits = String(value ?? '').replace(/\D/g, '');
  if (/^01\d{9}$/.test(digits)) return `88${digits}`;
  if (/^1\d{9}$/.test(digits)) return `880${digits}`;
  if (/^\d{8,15}$/.test(digits)) return digits;
  return null;
}

export async function getWhatsappNumber() {
  return getOrSet('settings:whatsappNumber', 900, async () => {
    const row = await prisma.setting.findUnique({ where: { key: 'whatsappNumber' } });
    return normalizeWhatsappNumber(row?.value) || DEFAULT_WHATSAPP_NUMBER;
  });
}

export async function setWhatsappNumber(value) {
  const number = normalizeWhatsappNumber(value);
  if (!number) throw new Error('Enter a valid WhatsApp number with country code.');
  await prisma.setting.upsert({
    where: { key: 'whatsappNumber' },
    create: { key: 'whatsappNumber', value: number },
    update: { value: number },
  });
  cache.del('settings:whatsappNumber');
  return number;
}

export async function getDeliveryFee() {
  const value = await getOrSet('settings:deliveryFee', 300, async () => {
    const row = await prisma.setting.findUnique({ where: { key: 'deliveryFee' } });
    if (!row) return DEFAULT_DELIVERY_FEE;
    const num = Number(row.value);
    return Number.isFinite(num) ? num : DEFAULT_DELIVERY_FEE;
  });
  return value;
}

export async function setDeliveryFee(value) {
  const fee = Math.max(0, Math.round(Number(value)));
  if (!Number.isFinite(fee)) throw new Error('Delivery fee must be a number.');
  await prisma.setting.upsert({
    where: { key: 'deliveryFee' },
    create: { key: 'deliveryFee', value: String(fee) },
    update: { value: String(fee) },
  });
  cache.del('settings:deliveryFee');
  return fee;
}

// Lets an admin turn the SSLCommerz online-payment option on checkout on/off
// without a code deploy — previously this was a hardcoded `false` constant
// in Checkout.jsx (ONLINE_PAYMENT_ENABLED) that had to be flipped in code
// and redeployed once the gateway credentials were ready. Defaults to false
// (opt-in) so a fresh deploy never shows a payment method before an admin
// has actually verified the gateway works.
export async function getOnlinePaymentEnabled() {
  return getOrSet('settings:onlinePaymentEnabled', 300, async () => {
    const row = await prisma.setting.findUnique({ where: { key: 'onlinePaymentEnabled' } });
    return row?.value === 'true';
  });
}

export async function setOnlinePaymentEnabled(value) {
  const enabled = !!value;
  await prisma.setting.upsert({
    where: { key: 'onlinePaymentEnabled' },
    create: { key: 'onlinePaymentEnabled', value: String(enabled) },
    update: { value: String(enabled) },
  });
  cache.del('settings:onlinePaymentEnabled');
  return enabled;
}

// Scrolling announcement bar on the homepage (delivery/return policy
// notices etc.) — admin-editable text, same reasoning as the settings
// above: previously this kind of notice would've had to be hardcoded into
// Home.jsx and redeployed every time the wording changed.
export async function getAnnouncement() {
  return getOrSet('settings:announcement', 60, async () => {
    const [textRow, enabledRow] = await Promise.all([
      prisma.setting.findUnique({ where: { key: 'announcementText' } }),
      prisma.setting.findUnique({ where: { key: 'announcementEnabled' } }),
    ]);
    return { text: textRow?.value || '', enabled: enabledRow?.value === 'true' };
  });
}

export async function setAnnouncement({ text, enabled }) {
  const clean = String(text ?? '').slice(0, 500).trim();
  const on = !!enabled;
  await prisma.$transaction([
    prisma.setting.upsert({
      where: { key: 'announcementText' },
      create: { key: 'announcementText', value: clean },
      update: { value: clean },
    }),
    prisma.setting.upsert({
      where: { key: 'announcementEnabled' },
      create: { key: 'announcementEnabled', value: String(on) },
      update: { value: String(on) },
    }),
  ]);
  cache.del('settings:announcement');
  return { text: clean, enabled: on };
}
