import React, { useEffect, useState } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Seo from '@/components/seo/Seo';
import { COMPANY } from '@/lib/site';
import { getPostBySlug, blogPosts } from '@/data/blogPosts';
import { blogEnhancements } from '@/data/blogEnhancements';
import { Calendar, User, Clock, ArrowLeft, Eye, Share2, MessageCircle, Copy, Check } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';


const getBlogVisitorId = () => {
  const key = 'malpinohdistro-blog-visitor';
  let id = sessionStorage.getItem(key);
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem(key, id);
  }
  return id;
};

const BlogEngagement = ({ slug, title }: { slug: string; title: string }) => {
  const [metrics, setMetrics] = useState({ views: 0, shares: 0 });
  const [copied, setCopied] = useState(false);

  const sendEvent = async (action: 'view' | 'share', eventId?: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('blog-analytics', {
        body: { action, slug, visitorId: getBlogVisitorId(), ...(eventId ? { eventId } : {}) },
      });
      if (!error && data && typeof data.views === 'number' && typeof data.shares === 'number') {
        setMetrics({ views: data.views, shares: data.shares });
      }
    } catch (error) {
      console.warn('Blog analytics is temporarily unavailable', error);
    }
  };

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const { data: initial, error: initialError } = await supabase.functions.invoke('blog-analytics', {
          body: { action: 'stats', slug },
        });
        if (active && !initialError && initial) {
          setMetrics({ views: initial.views ?? 0, shares: initial.shares ?? 0 });
        }
        await sendEvent('view');
      } catch (error) {
        console.warn('Could not load blog metrics', error);
      }
    };
    void load();
    return () => { active = false; };
  }, [slug]);

  const articleUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareText = `${title} — MALPINOHDISTRO`;
  const shareUrl = (platform: string) => {
    const url = encodeURIComponent(articleUrl);
    const text = encodeURIComponent(shareText);
    if (platform === 'whatsapp') return `https://wa.me/?text=${text}%20${url}`;
    if (platform === 'facebook') return `https://www.facebook.com/sharer/sharer.php?u=${url}`;
    if (platform === 'x') return `https://twitter.com/intent/tweet?text=${text}&url=${url}`;
    return `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
  };
  const recordShare = () => void sendEvent('share', crypto.randomUUID());

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(articleUrl);
      setCopied(true);
      recordShare();
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard access can be unavailable in some browsers; the article URL remains selectable.
    }
  };

  const nativeShare = async () => {
    if (!navigator.share) return;
    try {
      await navigator.share({ title: shareText, text: title, url: articleUrl });
      recordShare();
    } catch {
      // A cancelled native share is not counted as a completed share action.
    }
  };

  return (
    <section className="mt-8 mb-10 rounded-2xl border border-border bg-card/60 p-5" aria-label="Article engagement and sharing">
      <div className="flex flex-wrap items-center gap-5 text-sm text-muted-foreground mb-4">
        <span className="inline-flex items-center gap-2"><Eye className="h-4 w-4" /> {metrics.views.toLocaleString()} views</span>
        <span className="inline-flex items-center gap-2"><Share2 className="h-4 w-4" /> {metrics.shares.toLocaleString()} shares</span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold mr-1">Share this article</span>
        {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
          <button type="button" onClick={nativeShare} className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:opacity-90">
            <Share2 className="h-4 w-4" /> Share
          </button>
        )}
        <a href={shareUrl('whatsapp')} target="_blank" rel="noopener noreferrer" onClick={recordShare} aria-label="Share on WhatsApp" className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm hover:bg-secondary"><MessageCircle className="h-4 w-4" /> WhatsApp</a>
        <a href={shareUrl('facebook')} target="_blank" rel="noopener noreferrer" onClick={recordShare} aria-label="Share on Facebook" className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm hover:bg-secondary"><span className="font-bold text-sm">f</span> Facebook</a>
        <a href={shareUrl('x')} target="_blank" rel="noopener noreferrer" onClick={recordShare} aria-label="Share on X" className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm hover:bg-secondary"><span className="font-bold text-sm">𝕏</span> X</a>
        <a href={shareUrl('linkedin')} target="_blank" rel="noopener noreferrer" onClick={recordShare} aria-label="Share on LinkedIn" className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm hover:bg-secondary"><span className="font-bold text-sm">in</span> LinkedIn</a>
        <button type="button" onClick={copyLink} className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm hover:bg-secondary">
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? 'Copied' : 'Copy link'}
        </button>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">Views are counted once per browser session per day. Shares count share actions started from this page, not confirmed posts on external platforms.</p>
    </section>
  );
};

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const post = slug ? getPostBySlug(slug) : undefined;

  if (!post) return <Navigate to="/blog" replace />;

  // Prioritise articles in the same topic cluster to strengthen useful internal discovery.
  const related = blogPosts
    .filter((p) => p.slug !== post.slug)
    .sort((a, b) => Number(b.category === post.category) - Number(a.category === post.category))
    .slice(0, 3);
  const enhancement = blogEnhancements[post.slug];
  const published = new Date(post.date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <>
      <Seo
        title={`${post.title} | MALPINOHDISTRO`}
        description={post.excerpt}
        path={`/blog/${post.slug}`}
        type="article"
        keywords={`${post.category.toLowerCase()}, music distribution, independent artists, MALPINOHDISTRO`}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Blog', path: '/blog' },
          { name: post.title, path: `/blog/${post.slug}` },
        ]}
        schemas={[
          {
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: post.title,
            description: post.excerpt,
            datePublished: post.date,
            dateModified: post.updated ?? post.date,
            author: { '@type': 'Organization', name: post.author, url: COMPANY.url },
            publisher: { '@id': `${COMPANY.url}/#organization` },
            mainEntityOfPage: {
              '@type': 'WebPage',
              '@id': `${COMPANY.url}/blog/${post.slug}`,
            },
            articleSection: post.category,
            inLanguage: 'en',
            image: post.featuredImage,
          },
        ]}
      />

      <div className="min-h-screen bg-background">
        <Navbar />

        <main className="pt-24 pb-16">
          <div className="container mx-auto px-4 max-w-4xl">
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-8 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> All articles
            </Link>

            <article>
              <header className="mb-8">
                <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium">
                  {post.category}
                </span>
                <h1 className="text-3xl md:text-4xl font-bold mt-4 mb-4">{post.title}</h1>
                <p className="text-lg text-muted-foreground mb-4">{post.excerpt}</p>
                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-2">
                    <User className="w-4 h-4" /> {post.author}
                  </span>
                  <span className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <time dateTime={post.date}>{published}</time>
                  </span>
                  <span className="flex items-center gap-2">
                    <Clock className="w-4 h-4" /> {post.readTime}
                  </span>
                </div>
              </header>

              <figure className="mb-8 overflow-hidden rounded-2xl">
                <img src={post.featuredImage} alt={post.imageAlt} className="w-full aspect-[16/9] object-cover" fetchPriority="high" />
              </figure>
              <BlogEngagement slug={post.slug} title={post.title} />

              <div className="space-y-8">
                {post.body.map((section, i) => (
                  <section key={i} className="space-y-5">
                    {section.heading && (
                      <h2 className="text-2xl font-semibold mb-3">{section.heading}</h2>
                    )}
                    <div className="space-y-4">
                      {section.paragraphs.map((p, j) => (
                        <p key={j} className="text-muted-foreground leading-relaxed">
                          {p}
                        </p>
                      ))}
                    </div>
                    {enhancement?.inlineImages.filter((image) => image.afterSection === i).map((image) => (
                      <figure key={image.src} className="my-7 overflow-hidden rounded-2xl border border-border/60">
                        <img src={image.src} alt={image.alt} loading="lazy" className="w-full aspect-[16/9] object-cover" />
                        <figcaption className="px-4 py-3 text-sm text-muted-foreground">{image.caption}</figcaption>
                      </figure>
                    ))}
                    {enhancement?.resources.filter((resource) => resource.afterSection === i).length ? (
                      <aside className="rounded-xl border border-border/70 bg-card/40 p-4">
                        <h3 className="mb-3 text-sm font-semibold">Useful resources</h3>
                        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
                          {enhancement.resources.filter((resource) => resource.afterSection === i).map((resource) => (
                            <li key={resource.url}>
                              {resource.kind === 'internal' ? (
                                <Link to={resource.url} className="text-primary underline underline-offset-4 hover:opacity-80">{resource.label}</Link>
                              ) : (
                                <a href={resource.url} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4 hover:opacity-80">{resource.label} ↗</a>
                              )}
                            </li>
                          ))}
                        </ul>
                      </aside>
                    ) : null}
                  </section>
                ))}
              </div>
            </article>

            <section className="glass-panel p-6 mt-12 text-center">
              <h2 className="text-xl font-semibold mb-3">Distribute your music with us</h2>
              <p className="text-muted-foreground mb-5">
                Deliver to 150+ platforms with transparent royalty reporting.
              </p>
              <div className="flex flex-wrap gap-3 justify-center">
                <Link to="/auth" className="btn-primary px-6 py-3">
                  Get started
                </Link>
                <Link
                  to="/pricing"
                  className="px-6 py-3 rounded-lg border border-border font-medium hover:bg-secondary transition-colors"
                >
                  View pricing
                </Link>
              </div>
            </section>

            {related.length > 0 && (
              <section className="mt-12">
                <h2 className="text-xl font-semibold mb-4">Keep reading</h2>
                <div className="grid gap-4 sm:grid-cols-3">
                  {related.map((r) => (
                    <Link
                      key={r.slug}
                      to={`/blog/${r.slug}`}
                      className="glass-card p-5 hover:border-primary/40 transition-colors"
                    >
                      <p className="text-xs text-primary mb-2">{r.category}</p>
                      <p className="font-medium leading-snug">{r.title}</p>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default BlogPost;
