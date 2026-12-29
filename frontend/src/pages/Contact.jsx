import { useState } from 'react';
import { api, getRecaptchaToken } from '../api';
import { useToast } from '../context/ToastContext';
import { usePageMeta } from '../hooks/usePageTitle';
import { trackRequestQuote } from '../ecommerce.js';
import { useLanguage } from '../context/LanguageContext';
import { BUSINESS_HOURS } from '../content/businessHours.js';
import { usePublicSettings } from '../context/PublicSettingsContext.jsx';
import { whatsappLink } from '../utils/whatsapp';
import { BUSINESS_ADDRESS_EN, BUSINESS_ADDRESS_BN, GOOGLE_BUSINESS_URL, GOOGLE_BUSINESS_GEO, businessPageJsonLd } from '../content/businessInfo.js';

// Core identity fields mirror the canonical #store block in index.html
// exactly (same @id); only the WhatsApp contactPoint is SPA-only.
function buildLocalBusinessJsonLd(whatsappNumber) {
  // Same sameAs as the canonical #store block in index.html and the SSR
  // contact page — one entity, one definition (audit 2026-12-29).
  const sameAs = [GOOGLE_BUSINESS_URL, 'https://www.instagram.com/noyontelecom2.0'];
  return {
    id: 'local-business',
    data: {
      '@context': 'https://schema.org',
      '@type': ['Organization', 'MobilePhoneStore'],
      '@id': 'https://noyontelecom.com/#store',
      name: 'Noyon Telecom',
      alternateName: ['Noyon Telecom BD', 'নয়ন টেলিকম', 'Noyon Telicom', 'Noyon Telecome', 'Nayon Telecom', 'Noyon Telecom Gulistan'],
      foundingDate: '2016',
      founder: { '@type': 'Person', name: 'MD Noyon Mozumder' },
      image: 'https://noyontelecom.com/logo-full.png',
      logo: 'https://noyontelecom.com/logo-full.png',
      url: 'https://noyontelecom.com',
      telephone: '+8801560047377',
      contactPoint: [
        {
          '@type': 'ContactPoint',
          telephone: '+8801560047377',
          contactType: 'customer service',
          areaServed: 'BD',
          availableLanguage: ['bn-BD', 'en'],
        },
        {
          '@type': 'ContactPoint',
          url: whatsappLink('', whatsappNumber),
          contactType: 'sales',
          areaServed: 'BD',
          availableLanguage: ['bn-BD', 'en'],
        },
      ],
      priceRange: '৳৳',
      areaServed: { '@type': 'Country', name: 'Bangladesh' },
      knowsLanguage: ['bn-BD', 'en'],
      hasMap: GOOGLE_BUSINESS_URL,
      sameAs,
      address: {
        '@type': 'PostalAddress',
        streetAddress: '4/181 (5th Floor), Gulistan Shopping Complex, 2 B.B Avenue, Gulistan',
        addressLocality: 'Dhaka',
        postalCode: '1000',
        addressCountry: 'BD',
      },
      // Geo comes from GOOGLE_BUSINESS_GEO — the GBP pin Google itself
      // publishes for this shop (see businessInfo.js), never a guess, so
      // this block matches the SSR contact page and the homepage shell.
      geo: { '@type': 'GeoCoordinates', latitude: GOOGLE_BUSINESS_GEO.latitude, longitude: GOOGLE_BUSINESS_GEO.longitude },
      // Sourced from content/businessHours.js — same single source of truth
      // as the navbar hotline line and homepage trust strip, so this
      // structured data can never drift from what's actually displayed.
      openingHoursSpecification: {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: BUSINESS_HOURS.days,
        opens: BUSINESS_HOURS.opens,
        closes: BUSINESS_HOURS.closes,
      },
    },
  };
}

export default function Contact() {
  const { t, lang } = useLanguage();
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { contactEmail, whatsappNumber } = usePublicSettings();

  usePageMeta(t('contact.pageTitle'), t('contact.pageMeta'), null, '/contact/', [
    buildLocalBusinessJsonLd(whatsappNumber),
    { id: 'business-page', data: businessPageJsonLd('contact', t('contact.pageTitle'), t('contact.pageMeta')) },
  ]);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const recaptchaToken = await getRecaptchaToken('contact');
      await api.post('/contact', { ...form, recaptchaToken });
      trackRequestQuote();
      showToast(t('contact.messageSent'), 'success');
      setForm({ name: '', email: '', phone: '', message: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container">
      <div className="page-header">
        <span className="eyebrow">{t('contact.eyebrow')}</span>
        <h1 className="page-title">
          {t('contact.titleTop')} <em>{t('contact.titleEm')}</em>
        </h1>
      </div>

      <div className="contact-grid">
        <div className="contact-info">
          <h3>{t('contact.contactDetails')}</h3>
          {contactEmail && <p><strong>{t('contact.email')}</strong> <a href={`mailto:${contactEmail}`}>{contactEmail}</a></p>}
          <p><strong>{t('contact.phone')}</strong> <a href="tel:+8801560047377">+880 1560-047377</a></p>
          <p><strong>WhatsApp:</strong> <a href={whatsappLink('', whatsappNumber)} target="_blank" rel="noreferrer">+{whatsappNumber}</a></p>
          <p><strong>{t('contact.address')}</strong> {lang === 'bn' ? BUSINESS_ADDRESS_BN : BUSINESS_ADDRESS_EN}</p>
          <p><strong>{t('contact.hours')}</strong> {t('contact.hoursValue')}</p>
          <p><a href={GOOGLE_BUSINESS_URL} target="_blank" rel="noreferrer">📍 {t('contact.openGoogleMaps')}</a></p>
          <p style={{ marginTop: 20, fontSize: '0.8rem', color: '#9a8f8a' }}>
            {t('contact.preferChat')}
          </p>
        </div>

        <form onSubmit={onSubmit} className="form-panel wide">
          {error && <div className="form-error">{error}</div>}
          <div className="field">
            <label htmlFor="contact-name">{t('contact.yourName')}</label>
            <input id="contact-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="contact-email">{t('auth.email')}</label>
            <input id="contact-email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="contact-phone">{t('checkout.phone')}</label>
            <input id="contact-phone" type="tel" required placeholder="01XXXXXXXXX" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="contact-message">{t('contact.message')}</label>
            <textarea id="contact-message" required rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder={t('contact.messagePlaceholder')} />
          </div>
          <button className="btn btn-berry" disabled={busy}>
            {busy ? t('contact.sending') : t('contact.sendMessage')}
          </button>
        </form>
      </div>
    </div>
  );
}
