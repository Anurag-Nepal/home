import type { Metadata } from 'next';
import Code from '@/components/Code';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import Icon from '@/components/Icon';
import Toc from '@/components/Toc';
import { article, posts } from '@/lib/blog';
import { alternates } from '@/lib/seo';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => posts.map(({ slug }) => ({ slug }));

const find = async (params: Props['params']) => {
  const { slug } = await params;
  return posts.find((p) => p.slug === slug)!;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, tag, meta } = await find(params);
  const url = `/blog/${slug}/`;
  const image = `/assets/og/${slug}.png`;
  return {
    title: meta.title,
    description: meta.description,
    authors: [{ name: 'Anurag Nepal' }],
    robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
    alternates: alternates(url),
    openGraph: {
      type: 'article', url, siteName: 'Anurag Nepal', title: meta.ogTitle, description: meta.ogDescription,
      images: [{ url: image, width: 1200, height: 630 }], publishedTime: meta.published, modifiedTime: meta.modified,
      authors: ['https://anuragnepal.com.np/'], section: tag, tags: meta.tags,
    },
    twitter: { card: 'summary_large_image', creator: '@anuragnepal2062', title: meta.ogTitle, description: meta.twitterDescription, images: [image] },
  };
}

export default async function Article({ params }: Props) {
  const post = await find(params);
  const more = posts.filter((p) => p !== post);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(post.jsonLd).replace(/</g, '\\u003c') }} />
      <a className="skip-link" href="#main">Skip to content</a>
      <Header page="blog" />
      <main id="main" className="reading" data-flag="paper">
        <article>
          <header className="wrap post-head">
            <div>
              <nav aria-label="Breadcrumb">
                <ol className="crumbs">
                  <li><a href="/">Home</a></li>
                  <li><a href="/blog/">Blog</a></li>
                  <li aria-current="page">{post.crumb}</li>
                </ol>
              </nav>
              <h1>{post.title}</h1>
              <p className="lede">{post.lede}</p>
              <ul className="post-meta">
                <li><Icon name="person" />Anurag Nepal</li>
                <li><Icon name="calendar" /><time dateTime={post.date}>{post.dateText}</time></li>
                <li><Icon name="clock" />{post.minutes} min read</li>
              </ul>
            </div>
            <img className="art" src={`/art/${post.art}.webp`} width={1600} height={1143} alt={post.alt} />
          </header>
          <div className="wrap post-body">
            <Toc items={post.toc} />
            <div className="prose">
              {article(post.slug).map((part, i) =>
                'html' in part ? <div key={i} dangerouslySetInnerHTML={{ __html: part.html }} /> : <Code key={i} {...part} />)}
            </div>
          </div>
        </article>
        <aside className="post-cta" data-flag="night">
          <div className="wrap">
            <h2>{post.cta[0]}</h2>
            <p>{post.cta[1]}</p>
            <a className="btn btn-primary" href="/#contact">Start a project <Icon name="right" /></a>
          </div>
        </aside>
        <section className="wrap post-more" aria-labelledby="more">
          <h2 id="more">More from the blog</h2>
          <ul className="posts">
            {more.map((p) => (
              <li key={p.slug}>
                <a href={`/blog/${p.slug}/`}>
                  <img src={`/keys/${p.logo}-slate.webp`} width={320} height={320} alt="" loading="lazy" decoding="async" />
                  <h3>{p.short}</h3>
                  <p className="meta"><Icon name="clock" /> {p.minutes} min read</p>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <div data-flag="night"><Footer /></div>
    </>
  );
}
