import { Link } from 'react-router-dom';
import { usePageMeta } from '../hooks/usePageTitle.js';
import { ACTIVE_CATEGORIES, categoryUrl, isDisabledCategory } from '../utils/taxonomy.js';
import blogPosts, { isPostDisabled } from '../content/blogPosts.js';

// Bangla landing page (/bn/) — the React twin of the static page
// scripts/generateStaticSeo.mjs pre-renders for crawlers. One unique
// Bangla page linking into the catalog and guides, deliberately NOT a
// /bn/ copy of every product page (thin duplicates, crawl-budget burn).
const TITLE = 'মোবাইল স্পেয়ার পার্টস পাইকারি ও খুচরা — নয়ন টেলিকম, গুলিস্তান ঢাকা';
const DESCRIPTION =
  'নয়ন টেলিকম, গুলিস্তান ঢাকা — মোবাইল ডিসপ্লে ও স্পেয়ার পার্টস পাইকারি ও খুচরা। খুচরা গ্রাহক ১ পিসও কিনতে পারবেন, রিপেয়ার শপ ও ডিলারদের জন্য পাইকারি দাম। সারাদেশে ডেলিভারি, ৭ দিনের টেস্টিং ওয়ারেন্টি।';

const FAQ = [
  ['খুচরা ১ পিস কেনা যাবে কি?', 'হ্যাঁ। নয়ন টেলিকম পাইকারি ও খুচরা — দুইভাবেই বিক্রি করে। খুচরা গ্রাহক প্রোডাক্ট পেজে দেখানো দামে ১ পিসও অর্ডার করতে পারবেন, ক্যাশ অন ডেলিভারি আছে।'],
  ['পাইকারি দাম কীভাবে পাবো?', 'রিপেয়ার শপ, সার্ভিস সেন্টার ও ডিলাররা ফ্রি ডিলার অ্যাকাউন্ট, কোটেশন রিকোয়েস্ট অথবা WhatsApp-এ (01560-047377) মডেলের লিস্ট পাঠিয়ে পাইকারি দাম জানতে পারবেন।'],
  ['ডেলিভারি কতদিনে পাবো?', 'ঢাকার ভিতরে ২৪–৪৮ ঘণ্টা, ঢাকার বাইরে কুরিয়ারে ২–৪ কর্মদিবস। ডেলিভারি চার্জ এলাকা ও অর্ডারের পরিমাণ অনুযায়ী চেকআউটে দেখানো হয়।'],
  ['ওয়ারেন্টি আছে কি?', 'প্রতিটি পার্টস পাঠানোর আগে টেস্ট করা হয় এবং ৭ দিনের টেস্টিং ওয়ারেন্টি থাকে। অব্যবহৃত, লাগানো হয়নি এমন পার্টস ৭ দিনের মধ্যে ফেরত দেওয়া যায়।'],
  ['কী কী পাওয়া যায়, কী পাওয়া যায় না?', 'ডিসপ্লে, ব্যাক গ্লাস, ক্যামেরা, চার্জিং লজিক/পোর্ট, স্পিকার, ফ্রেম, সিম ট্রে ও ফ্লেক্স কেবল পাওয়া যায়। মোবাইল ব্যাটারি, মাদারবোর্ড ও মোবাইল কভার বিক্রি হয় না।'],
];

export default function BnHome() {
  usePageMeta(TITLE, DESCRIPTION, null, '/bn/', null, false, { exactTitle: true });
  const guides = blogPosts.filter((p) => !isPostDisabled(p)).slice(0, 12);
  return (
    <main className="container" style={{ paddingBottom: 60 }}>
      <header className="page-header">
        <h1 className="page-title">মোবাইল স্পেয়ার পার্টস পাইকারি ও খুচরা — নয়ন টেলিকম</h1>
        <p>
          নয়ন টেলিকম বাংলাদেশে মোবাইল ফোনের স্পেয়ার পার্টস <strong>পাইকারি ও খুচরা</strong> বিক্রি করে।
          খুচরা গ্রাহক ১ পিসও কিনতে পারবেন প্রোডাক্ট পেজে দেখানো দামে, আর রিপেয়ার শপ, সার্ভিস সেন্টার ও
          ডিলাররা পাবেন পাইকারি দাম। দোকান: ৪/১৮১ (৫ম তলা), গুলিস্তান শপিং কমপ্লেক্স, ২ বি.বি. এভিনিউ,
          গুলিস্তান, ঢাকা ১০০০। শনিবার–বৃহস্পতিবার সকাল ৯টা–রাত ৮টা (শুক্রবার বন্ধ)। WhatsApp:{' '}
          <a href="https://wa.me/8801560047377">01560-047377</a>।
        </p>
      </header>
      <section>
        <h2>কী কী পার্টস পাওয়া যায়</h2>
        <ul className="ssr-link-list">
          {ACTIVE_CATEGORIES.filter((c) => !isDisabledCategory(c)).map((c) => (
            <li key={c}><Link to={categoryUrl(c)}>{c}</Link></li>
          ))}
        </ul>
        <p>
          <Link to="/shop">সব মোবাইল পার্টস ক্যাটালগ দেখুন →</Link> ·{' '}
          <Link to="/category/display">সব মোবাইল ডিসপ্লে</Link> ·{' '}
          <Link to="/request-quote">পাইকারি কোটেশন চান</Link>
        </p>
        <p>মোবাইল ব্যাটারি, মাদারবোর্ড ও মোবাইল কভার আমাদের দোকানে বিক্রি হয় না।</p>
      </section>
      <section>
        <h2>কীভাবে অর্ডার করবেন</h2>
        <p>
          ক্যাটালগে আপনার ফোনের মডেল খুঁজে প্রোডাক্ট পেজ থেকে সরাসরি অর্ডার করুন — ক্যাশ অন ডেলিভারি আছে।
          ঢাকার ভিতরে ডেলিভারি ২৪–৪৮ ঘণ্টা, ঢাকার বাইরে কুরিয়ারে ২–৪ কর্মদিবস; ডেলিভারি চার্জ চেকআউটে
          দেখানো হয়। প্রতিটি পার্টস পাঠানোর আগে টেস্ট করা হয় এবং ৭ দিনের টেস্টিং ওয়ারেন্টি থাকে।
          পাইকারি অর্ডারের জন্য মডেলের লিস্ট WhatsApp-এ পাঠান অথবা কোটেশন রিকোয়েস্ট করুন।
        </p>
      </section>
      <section>
        <h2>বাংলা কেনার গাইড</h2>
        <ul className="ssr-link-list">
          {guides.map((post) => (
            <li key={post.slug}><Link to={`/blog/${post.slug}/`}>{post.title}</Link></li>
          ))}
        </ul>
        <p><Link to="/blog/">সব গাইড পড়ুন →</Link></p>
      </section>
      <section>
        <h2>সাধারণ জিজ্ঞাসা</h2>
        {FAQ.map(([q, a]) => (
          <details key={q}><summary>{q}</summary><p>{a}</p></details>
        ))}
      </section>
      <p>
        <Link to="/">English homepage</Link> · <Link to="/contact/">যোগাযোগ ও ঠিকানা</Link> ·{' '}
        <Link to="/delivery-policy/">ডেলিভারি তথ্য</Link> · <Link to="/warranty-policy/">ওয়ারেন্টি নীতি</Link>
      </p>
    </main>
  );
}
