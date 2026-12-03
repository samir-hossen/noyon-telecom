import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import prisma from '../prismaClient.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { requireCsrf } from '../middleware/csrf.js';
import { sendMail } from '../utils/mailer.js';
import { sendWhatsApp, buildQuoteWhatsAppMessage } from '../utils/whatsapp.js';
import { verifyTurnstile } from '../utils/turnstile.js';
import { DEFAULT_WHATSAPP_NUMBER, getWhatsappNumber } from '../utils/settings.js';

const router = Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// RFQ submission is open to guests and, unlike /api/contact's reCAPTCHA,
// previously had no bot-verification at all — now covered by Turnstile
// (verifyTurnstile below, no-op until TURNSTILE_SECRET_KEY is actually set).
// This limiter is scoped to just this route (not the whole router) so it
// never throttles a dealer checking their own quote history via GET /mine.
const quoteLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 8,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many quote requests from this connection. Please try again later or contact us directly.' },
});

function serializeQuote(q) {
  return {
    id: q.id,
    name: q.name,
    email: q.email,
    phone: q.phone,
    businessName: q.businessName,
    items: Array.isArray(q.items) ? q.items : [],
    message: q.message,
    status: q.status,
    adminNote: q.adminNote,
    quotedTotal: q.quotedTotal,
    createdAt: q.createdAt,
    updatedAt: q.updatedAt,
  };
}

// Submit a new RFQ — works for guests and logged-in users/dealers alike.
router.post('/', quoteLimiter, optionalAuth, requireCsrf, async (req, res, next) => {
  try {
    const { name, email, phone, businessName, items, message, turnstileToken } = req.body;
    if (!name?.trim() || !EMAIL_RE.test(email || '') || !phone?.trim()) {
      return res.status(400).json({ error: 'Name, a valid email, and phone number are required.' });
    }
    if (!(await verifyTurnstile(turnstileToken))) {
      return res.status(400).json({ error: 'Verification failed. Please try again.' });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Add at least one item to your quote request.' });
    }
    const cleanItems = items
      .map((i) => ({
        productId: i.productId || null,
        name: String(i.name || '').slice(0, 200),
        sku: i.sku || null,
        qty: Math.max(1, parseInt(i.qty, 10) || 1),
      }))
      .filter((i) => i.name);

    const quote = await prisma.quote.create({
      data: {
        userId: req.user?.id || null,
        name: name.trim(),
        email: email.toLowerCase().trim(),
        phone: phone.trim(),
        businessName: businessName?.trim() || null,
        items: cleanItems,
        message: message?.trim() || null,
      },
    });
    const whatsappNumber = await getWhatsappNumber().catch(() => DEFAULT_WHATSAPP_NUMBER);

    // Best-effort notification — a failed email must never block the RFQ
    // from being saved, since the admin panel is the source of truth.
    sendMail({
      to: process.env.STORE_CONTACT_EMAIL || 'support@noyontelecom.com',
      subject: `New RFQ from ${quote.name}${quote.businessName ? ` (${quote.businessName})` : ''}`,
      text: `${quote.name} (${quote.email}, ${quote.phone}) requested a quote for ${cleanItems.length} item(s):\n${cleanItems
        .map((i) => `- ${i.name} x${i.qty}${i.sku ? ` [${i.sku}]` : ''}`)
        .join('\n')}\n\nMessage: ${quote.message || '(none)'}`,
    }).catch(() => {});

    // Admin WhatsApp alert — same free CallMeBot channel as the order
    // alert (see utils/whatsapp.js). Fire-and-forget: a down notifier
    // must never block the RFQ response.
    sendWhatsApp(buildQuoteWhatsAppMessage(quote)).catch((err) =>
      console.error('Failed to send quote WhatsApp alert:', quote.id, err.message)
    );

    // Confirms receipt to the person who requested it — previously only the
    // admin was ever notified, so a customer had no record that their RFQ
    // actually went through besides the on-screen success message.
    sendMail({
      to: quote.email,
      subject: 'Your quote request has been received — Noyon Telecom',
      text: `Hi ${quote.name},\n\nThanks for your quote request for ${cleanItems.length} item(s):\n${cleanItems
        .map((i) => `- ${i.name} x${i.qty}${i.sku ? ` [${i.sku}]` : ''}`)
        .join('\n')}\n\nWe'll review it and get back to you with pricing soon. If you have questions in the meantime, WhatsApp us at +${whatsappNumber}.\n\n— Noyon Telecom`,
    }).catch(() => {});

    res.status(201).json({ quote: serializeQuote(quote) });
  } catch (err) {
    next(err);
  }
});

// A logged-in user's own quote history.
router.get('/mine', requireAuth, async (req, res, next) => {
  try {
    const quotes = await prisma.quote.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: 'desc' } });
    res.json({ quotes: quotes.map(serializeQuote) });
  } catch (err) {
    next(err);
  }
});

export default router;
