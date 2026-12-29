import { Link, useParams } from 'react-router-dom';
import { getPostBySlug, getAllPosts, isPostDisabled, postFaq, topicsForPost } from '../content/blogPosts';
import { usePageMeta } from '../hooks/usePageTitle';
import { categoryUrl, brandUrl, brandCategoryUrl, isDisabledCategory, relatedBrandsForPost } from '../utils/taxonomy';
import { popularForBrand } from '../content/popularDisplays';

function ContentBlock({ block, i }) {
  if (block.type === 'h2') return <h2 key={i} style={{ marginTop: 28, marginBottom: 10, fontSize: '1.2rem' }}>{block.text}</h2>;
  if (block.type === 'ul') {
    return (
      <ul key={i} style={{ lineHeight: 1.8, color: '#4a413c', paddingLeft: 22, marginBottom: 14 }}>
        {block.items.map((item, j) => <li key={j}>{item}</li>)}
      </ul>
    );
  }
  // Linked product list with the price copied from the live product page
  // when the guide was written (the guide text says when it was checked —
  // the product page itself is the current price).
  if (block.type === 'products') {
    return (
      <table key={i} style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 14, lineHeight: 1.6 }}>
        <caption style={{ textAlign: 'left', fontSize: '0.85rem', color: '#6b5f59', paddingBottom: 6 }}>মডেল অনুযায়ী দাম (প্রোডাক্ট পেজের দামই চূড়ান্ত)</caption>
        <thead><tr><th scope="col" style={{ textAlign: 'left', borderBottom: '1px solid var(--line)', padding: '6px 8px' }}>মডেল</th><th scope="col" style={{ textAlign: 'right', borderBottom: '1px solid var(--line)', padding: '6px 8px' }}>দাম</th></tr></thead>
        <tbody>{block.items.map((item, j) => (
          <tr key={j}><td style={{ borderBottom: '1px solid var(--line)', padding: '6px 8px' }}><Link to={`/product/${item.slug}`}>{item.name}</Link></td><td style={{ borderBottom: '1px solid var(--line)', padding: '6px 8px', textAlign: 'right', whiteSpace: 'nowrap' }}>{item.price}</td></tr>
        ))}</tbody>
      </table>
    );
  }
  return <p key={i} style={{ lineHeight: 1.8, color: '#4a413c', marginBottom: 14 }}>{block.text}</p>;
}

export default function BlogPost() {
  const { slug } = useParams();
  const post = getPostBySlug(slug);
  const relatedBrands = relatedBrandsForPost(post);
  const origin = window.location.origin;

  const slugDisabled = isPostDisabled(post);

  usePageMeta(
    post ? post.title : 'গাইড পাওয়া যায়নি',
    post ? post.metaDescription : 'এই গাইডটি খুঁজে পাওয়া যায়নি — অন্য গাইড দেখতে আমাদের ব্লগ পাতায় যান।',
    undefined,
    post ? `/blog/${post.slug}/` : undefined,
    post
      ? [
          {
            id: 'article',
            data: {
              '@context': 'https://schema.org',
              '@type': 'BlogPosting',
              '@id': `${origin}/blog/${post.slug}/#article`,
              headline: post.title,
              description: post.metaDescription,
              abstract: post.excerpt,
              articleSection: post.relatedCategories?.[0],
              keywords: topicsForPost(post).map((t) => t.title).join(', '),
              wordCount: post.content.map((b) => b.text || (b.items || []).map((x) => x.name || x).join(' ')).join(' ').split(/\s+/).filter(Boolean).length,
              image: post.image || `${origin}/logo-full.png`,
              inLanguage: 'bn-BD',
              datePublished: post.publishedDate,
              dateModified: post.updatedDate || post.publishedDate,
              author: { '@id': `${origin}/#store` },
              publisher: { '@id': `${origin}/#store` },
              isPartOf: { '@id': `${origin}/#website` },
              mainEntityOfPage: { '@type': 'WebPage', '@id': `${origin}/blog/${post.slug}/`, speakable: { '@type': 'SpeakableSpecification', cssSelector: ['.page-title', 'article p:first-of-type'] } },
              ...(post.relatedCategories?.length ? { about: post.relatedCategories.filter((n)=>!isDisabledCategory(n)).map((name) => ({ '@type': 'Thing', name, url: `${origin}${categoryUrl(name)}` })) } : {}),
              citation: [`${origin}/delivery-policy/`, `${origin}/warranty-policy/`],
            },
          },
          ...(postFaq(post).length ? [{
            id: 'faq',
            data: {
              '@context': 'https://schema.org',
              '@type': 'FAQPage',
              mainEntity: postFaq(post).map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
            },
          }] : []),
          {
            id: 'breadcrumb',
            data: {
              '@context': 'https://schema.org',
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: origin },
                { '@type': 'ListItem', position: 2, name: 'গাইড ও টিপস', item: `${origin}/blog/` },
                { '@type': 'ListItem', position: 3, name: post.title, item: `${origin}/blog/${post.slug}/` },
              ],
            },
          },
        ]
      : undefined,
    !post || slugDisabled,
    { ogType: post ? 'article' : 'website' }
  );

  if (!post) {
    return (
      <div className="container">
        <div className="empty-state">
          <div className="icon">📄</div>
          <h3>গাইডটি খুঁজে পাওয়া যায়নি</h3>
          <p style={{ marginBottom: 24 }}>এই লেখাটি সরিয়ে ফেলা হয়েছে অথবা লিংকটি ভুল।</p>
          <Link to="/blog/" className="btn btn-primary">সব গাইড দেখুন</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingBottom: 60 }}>
      <div className="page-header">
        <span className="eyebrow">গাইড ও টিপস</span>
        <h1 className="page-title" style={{ fontSize: 'clamp(1.35rem, 6vw, 1.7rem)' }}>{post.title}</h1>
        <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
          লেখা: <Link to="/about/">Noyon Telecom</Link> · প্রকাশিত: <time dateTime={post.publishedDate}>{new Date(post.publishedDate).toLocaleDateString('bn-BD', { year: 'numeric', month: 'long', day: 'numeric' })}</time>
          {post.updatedDate && post.updatedDate !== post.publishedDate && <> · হালনাগাদ: <time dateTime={post.updatedDate}>{new Date(post.updatedDate).toLocaleDateString('bn-BD', { year: 'numeric', month: 'long', day: 'numeric' })}</time></>}
        </div>
      </div>

      {/* <article> so the BlogPosting speakable selector
          'article p:first-of-type' matches the rendered page too,
          not just the static pre-render (audit 2026-12-28). */}
      <article className="form-panel wide" style={{ maxWidth: 760 }}>
        {post.excerpt && !post.content[0]?.text?.startsWith('সংক্ষিপ্ত উত্তর') && (
          <aside aria-label="সংক্ষেপে" style={{ background: 'var(--surface, #faf7f5)', borderLeft: '4px solid #c4001f', padding: '12px 16px', marginBottom: 18, lineHeight: 1.8 }}>
            <strong>সংক্ষেপে:</strong> {post.excerpt}
          </aside>
        )}
        {post.content.map((block, i) => <ContentBlock key={i} block={block} i={i} />)}
        <aside aria-label="তথ্যের উৎস" style={{ marginTop: 24, paddingTop: 16, borderTop: '1px solid var(--line)', lineHeight: 1.8, fontSize: '0.9rem' }}>
          <strong>তথ্যের উৎস:</strong> Noyon Telecom, গুলিস্তান, ঢাকা — ২০১৬ সাল থেকে পাইকারি ও খুচরা মোবাইল পার্টস। গাইডের দাম লাইভ প্রোডাক্ট পেজ থেকে নেওয়া; প্রোডাক্ট পেজের দামই চূড়ান্ত। পার্টস pre-tested, ৭ দিনের testing warranty প্রযোজ্য।
        </aside>

        {topicsForPost(post).length > 0 && (
          <nav aria-label="টপিক" style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid var(--line)' }}>
            <strong style={{ fontSize: '0.9rem' }}>টপিক:</strong>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 10 }}>
              {topicsForPost(post).map((topic) => (
                <Link key={topic.slug} to={`/blog/topic/${topic.slug}/`} className="btn btn-outline btn-sm">{topic.title}</Link>
              ))}
            </div>
          </nav>
        )}

        {post.relatedCategories?.some((cat) => !isDisabledCategory(cat)) && (
          <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid var(--line)' }}>
            <strong style={{ fontSize: '0.9rem' }}>সংশ্লিষ্ট ক্যাটাগরি:</strong>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 10 }}>
              {post.relatedCategories.filter((cat) => !isDisabledCategory(cat)).map((cat) => (
                <Link key={cat} to={categoryUrl(cat)} className="btn btn-outline btn-sm">
                  {cat}
                </Link>
              ))}
            </div>
          </div>
        )}

        {relatedBrands.length > 0 && (
          <div style={{ marginTop: 20, paddingTop: 18, borderTop: '1px solid var(--line)' }}>
            <strong style={{ fontSize: '0.9rem' }}>সংশ্লিষ্ট ব্র্যান্ড ও পার্টস:</strong>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 10 }}>
              {relatedBrands.map((brand) => (
                <span key={brand} style={{ display: 'contents' }}>
                  <Link to={brandUrl(brand)} className="btn btn-outline btn-sm">
                    {brand === 'Apple' ? 'iPhone / Apple' : brand} parts
                  </Link>
                  <Link to={brandCategoryUrl(brand, 'Display')} className="btn btn-outline btn-sm">
                    {brand} displays
                  </Link>
                </span>
              ))}
            </div>
          </div>
        )}
      </article>

      {relatedBrands.length === 1 && popularForBrand(relatedBrands[0]).length > 0 && (
        <div className="form-panel wide" style={{ maxWidth: 760, marginTop: 20 }}>
          <strong style={{ fontSize: '0.9rem' }}>Popular {relatedBrands[0]} display prices in Bangladesh:</strong>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 10 }}>
            {popularForBrand(relatedBrands[0]).map((m) => (
              <Link key={m.path} to={m.path} className="btn btn-outline btn-sm">{m.name}</Link>
            ))}
          </div>
        </div>
      )}

      {post.relatedSlugs?.length > 0 && (
        <div className="form-panel wide" style={{ maxWidth: 760, marginTop: 20 }}>
          <strong style={{ fontSize: '0.9rem' }}>আরও পড়ুন:</strong>
          <div style={{ marginTop: 10 }}>
            {post.relatedSlugs.map((slug) => {
              const related = getAllPosts().find((p) => p.slug === slug);
              if (!related) return null;
              return (
                <p key={slug} style={{ marginBottom: 6 }}>
                  <Link to={`/blog/${related.slug}/`}>{related.title}</Link>
                </p>
              );
            })}
          </div>
        </div>
      )}

      <div className="form-panel wide" style={{ maxWidth: 760, marginTop: 20, textAlign: 'center' }}>
        <p style={{ marginBottom: 16 }}>দরকারি পার্টস খুঁজছেন? পুরো ক্যাটালগ ঘুরে দেখুন।</p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/shop" className="btn btn-berry">ক্যাটালগ দেখুন</Link>
          <Link to="/blog/" className="btn btn-outline">আরও গাইড পড়ুন</Link>
        </div>
      </div>
    </div>
  );
}
