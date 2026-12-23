import type { Metadata } from 'next';
import Header from '@/components/Header';

export const metadata: Metadata = { title: 'Page not found | Anurag Nepal' };

export default function NotFound() {
  return (
    <>
      <Header page="blog" />
      <main id="main" className="lost" data-flag="paper">
        <div className="wrap">
          {/* The key in the middle has come off */}
          <p className="missing" aria-hidden="true"><i className="cap">4</i><i className="socket" /><i className="cap">4</i></p>
          <h1>This key is missing</h1>
          <p className="lead">Page not found. It does not exist or has been moved.</p>
          <div className="actions">
            <a className="btn btn-primary" href="/">Back to home</a>
            <a className="btn" href="/blog/">Read the blog</a>
          </div>
        </div>
      </main>
    </>
  );
}
