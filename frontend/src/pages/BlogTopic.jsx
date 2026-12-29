import { Link, useParams } from 'react-router-dom';
import { usePageMeta } from '../hooks/usePageTitle';
import { BLOG_TOPICS, getBlogTopic, postsForTopic, topicJsonLd } from '../content/blogPosts';

export default function BlogTopic() {
  const { slug } = useParams();
  const topic = getBlogTopic(slug);
  const posts = postsForTopic(topic);

  usePageMeta(
    topic ? topic.title : 'টপিক পাওয়া যায়নি',
    topic ? topic.description : 'এই টপিকটি খুঁজে পাওয়া যায়নি — সব গাইড দেখতে ব্লগ পাতায় যান।',
    undefined,
    topic ? `/blog/topic/${topic.slug}/` : undefined,
    topic ? topicJsonLd(topic, posts).map((data, i) => ({ id: `topic-${i}`, data })) : undefined,
    !topic
  );

  if (!topic) {
    return (
      <div className="container">
        <div className="empty-state">
          <h3>টপিকটি পাওয়া যায়নি</h3>
          <Link to="/blog/" className="btn btn-primary">সব গাইড দেখুন</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingBottom: 60 }}>
      <nav aria-label="Breadcrumb" style={{ marginTop: 18 }}>
        <Link to="/">Home</Link> <span>/</span> <Link to="/blog/">গাইড ও টিপস</Link> <span>/</span> <span aria-current="page">{topic.title}</span>
      </nav>
      <div className="page-header">
        <span className="eyebrow">টপিক গাইড</span>
        <h1 className="page-title">{topic.title}</h1>
        <p style={{ color: '#6b5f59', maxWidth: 760, lineHeight: 1.8 }}>{topic.intro}</p>
      </div>

      <div className="form-panel wide" style={{ maxWidth: 860, marginBottom: 20 }}>
        <strong>সরাসরি ক্যাটালগ ও জনপ্রিয় পেজ:</strong>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 10 }}>
          {topic.links.map(([href, label]) => (
            <Link key={href} to={href} className="btn btn-outline btn-sm">{label}</Link>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: 20 }}>
        {posts.map((post) => (
          <Link key={post.slug} to={`/blog/${post.slug}/`} className="form-panel" style={{ display: 'block', textDecoration: 'none', color: 'inherit' }}>
            <h2 style={{ marginBottom: 8, lineHeight: 1.4, fontSize: '1.15rem' }}>{post.title}</h2>
            <p style={{ color: '#6b5f59', lineHeight: 1.6 }}>{post.excerpt}</p>
          </Link>
        ))}
      </div>

      <section className="form-panel wide" style={{ maxWidth: 860, marginTop: 24 }}>
        <h2>সাধারণ প্রশ্ন</h2>
        {topic.faq.map(([q, a]) => (
          <div key={q}>
            <h3 style={{ fontSize: '1rem' }}>{q}</h3>
            <p style={{ lineHeight: 1.8 }}>{a}</p>
          </div>
        ))}
      </section>

      <nav aria-label="অন্য টপিক" style={{ marginTop: 24 }}>
        <strong>অন্য টপিক:</strong>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 10 }}>
          {BLOG_TOPICS.filter((t) => t.slug !== topic.slug).map((t) => (
            <Link key={t.slug} to={`/blog/topic/${t.slug}/`} className="btn btn-outline btn-sm">{t.title}</Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
