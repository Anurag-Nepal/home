import type { Metadata } from 'next';
import Header from '@/components/Header';
import Icon from '@/components/Icon';

export const metadata: Metadata = { title: 'Page not found | Anurag Nepal' };

export default function NotFound() {
  return (
    <>
      <Header page="blog" />
      <main id="main" className="lost" data-flag="paper">
        <div className="wrap">
          <h1>Page not found</h1>
          <p>It does not exist or has been moved</p>
          <div className="actions">
            <a className="btn btn-primary" href="/">Back to home <Icon name="right" /></a>
            <a className="btn" href="/blog/">Read the blog</a>
          </div>
        </div>
      </main>
    </>
  );
}
