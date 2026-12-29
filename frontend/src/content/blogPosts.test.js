import { describe, expect, it } from 'vitest';
import blogPosts, { BLOG_TOPICS, postsForTopic, topicsForPost, topicJsonLd, isPostDisabled } from './blogPosts.js';

describe('blog topic hubs', () => {
  it('covers every active guide with at least one topic', () => {
    const covered = new Set(BLOG_TOPICS.flatMap((t) => t.guideSlugs));
    const uncovered = blogPosts.filter((p) => !isPostDisabled(p) && !covered.has(p.slug));
    expect(uncovered).toEqual([]);
  });

  it('has no thin topic and no unknown guide slug', () => {
    for (const topic of BLOG_TOPICS) {
      expect(postsForTopic(topic).length).toBeGreaterThanOrEqual(4);
      expect(topic.intro.length).toBeGreaterThan(120);
      expect(topic.faq.length).toBeGreaterThanOrEqual(2);
      expect(topic.links.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('links guides back to topics and emits collection+faq schema', () => {
    const crown = blogPosts.find((p) => p.slug === 'crown-lcd-mane-ki-display-kena-guide');
    expect(topicsForPost(crown).map((t) => t.slug)).toContain('display-dam');
    const ld = topicJsonLd(BLOG_TOPICS[0], postsForTopic(BLOG_TOPICS[0]));
    expect(ld.map((x) => x['@type'])).toEqual(['CollectionPage', 'BreadcrumbList', 'FAQPage']);
  });
});
