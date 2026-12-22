import type { Metadata } from 'next';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import Icon from '@/components/Icon';
import index from '@/content/blog/index.json';
import { posts } from '@/lib/blog';
import { alternates, robots } from '@/lib/seo';

export const metadata: Metadata = {
  title: index.title,
  description: index.description,
  robots,
  alternates: alternates('/blog/'),
  openGraph: { type: 'website', url: '/blog/', siteName: 'Anurag Nepal', title: index.ogTitle, description: index.ogDescription, images: [{ url: index.ogImage, width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image', creator: '@anuragnepal2062', title: index.ogTitle, description: index.ogDescription, images: [index.ogImage] },
};

export default function Blog() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(index.jsonLd).replace(/</g, '\\u003c') }} />
      <a className="skip-link" href="#main">Skip to content</a>
      <Header page="blog" />
      <main id="main" className="reading" data-flag="paper">
        <div className="wrap">
          <header className="head">
            <h1>Notes from the backend</h1>
            <p>Practical guides on Spring Boot, Java, security and AI, written from real projects</p>
          </header>
          {posts.map((p) => (
            <article className="project" key={p.slug}>
              <div>
                <h2><a href={`/blog/${p.slug}/`}>{p.title}</a></h2>
                <PostMeta post={p} />
                <a className="link" href={`/blog/${p.slug}/`} aria-label={`Read ${p.title}`}>Read article <Icon name="right" /></a>
              </div>
              <img className="art" src={`/art/${p.art}.webp`} width={1600} height={1143} alt={p.alt} />
            </article>
          ))}
        </div>
      </main>
      <div data-flag="night"><Footer /></div>
    </>
  );
}

function PostMeta({ post }: { post: (typeof posts)[number] }) {
  return (
    <ul className="post-meta">
      <li><Icon name="folder" />{post.tag}</li>
      <li><Icon name="calendar" /><time dateTime={post.date}>{post.dateText}</time></li>
      <li><Icon name="clock" />{post.minutes} min read</li>
    </ul>
  );
}
