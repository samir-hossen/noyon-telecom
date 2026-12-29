import { Link } from 'react-router-dom';
import { usePageMeta } from '../hooks/usePageTitle';
import { getAllPosts, isPostDisabled, BLOG_PAGE, blogIndexJsonLd, FEATURED_GUIDE_SLUGS, BLOG_TOPICS, postsForTopic } from '../content/blogPosts';

export default function Blog() {
  const posts = [...getAllPosts()]
    .filter((p) => !isPostDisabled(p))
    .sort((a, b) => {
      const fa = FEATURED_GUIDE_SLUGS.indexOf(a.slug);
      const fb = FEATURED_GUIDE_SLUGS.indexOf(b.slug);
      if (fa !== -1 || fb !== -1) return (fa === -1 ? 99 : fa) - (fb === -1 ? 99 : fb);
      return new Date(b.publishedDate) - new Date(a.publishedDate);
    });

  usePageMeta(
    BLOG_PAGE.title,
    BLOG_PAGE.description,
    undefined,
    '/blog/',
    { id: 'blog-index', data: blogIndexJsonLd(posts) }
  );

  return (
    <div className="container">
      <div className="page-header">
        <span className="eyebrow">গাইড ও টিপস</span>
        <h1 className="page-title">
          পার্টস কেনাকাটা ও <em>সার্ভিসিং গাইড</em>
        </h1>
        <p style={{ color: '#6b5f59', maxWidth: 620 }}>
          মোবাইল স্পেয়ার পার্টস চেনা, পাইকারি ও খুচরা কেনা, আর সার্ভিসিং ব্যবসা চালানো নিয়ে ব্যবহারিক লেখা — খুচরা গ্রাহক, ডিলার, দোকান মালিক ও সার্ভিস সেন্টারের জন্য।
        </p>
      </div>

      <nav aria-label="টপিক অনুযায়ী গাইড" style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: '1.15rem' }}>টপিক অনুযায়ী গাইড</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))', gap: 14 }}>
          {BLOG_TOPICS.map((topic) => (
            <Link key={topic.slug} to={`/blog/topic/${topic.slug}/`} className="form-panel" style={{ display: 'block', textDecoration: 'none', color: 'inherit' }}>
              <strong>{topic.title}</strong>
              <p style={{ color: '#6b5f59', lineHeight: 1.6 }}>{postsForTopic(topic).length}টি গাইড — {topic.description}</p>
            </Link>
          ))}
        </div>
      </nav>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: 20, paddingBottom: 60 }}>
        {posts.map((post) => (
          <Link
            key={post.slug}
            to={`/blog/${post.slug}/`}
            className="form-panel"
            style={{ display: 'block', textDecoration: 'none', color: 'inherit' }}
          >
            <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginBottom: 8 }}>
              {new Date(post.publishedDate).toLocaleDateString('bn-BD', { year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
            <h2 style={{ marginBottom: 8, lineHeight: 1.4, fontSize: '1.2rem' }}>{post.title}</h2>
            <p style={{ color: '#6b5f59', lineHeight: 1.6 }}>{post.excerpt}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
