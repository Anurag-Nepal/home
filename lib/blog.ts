import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import posts from '@/content/blog/posts.json';
import Prism from 'prismjs';
import 'prismjs/components/prism-java';
import 'prismjs/components/prism-yaml';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-json';

export type Post = (typeof posts)[number];
export { posts };

type Part = { html: string } | { lang: string; code: string };

const plain = (s: string) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');

/** Article text and code blocks in order. Code is colored at build time, so readers download no highlighter. */
export function article(slug: string): Part[] {
  const source = readFileSync(join(process.cwd(), 'content/blog', `${slug}.html`), 'utf8');
  return source.split(/(<pre><code class="language-\w+">[\s\S]*?<\/code><\/pre>)/).filter((s) => s.trim()).map((part) => {
    const block = part.match(/^<pre><code class="language-(\w+)">([\s\S]*)<\/code><\/pre>$/);
    if (!block) return { html: part };
    const [, lang, code] = block;
    return { lang, code: Prism.highlight(plain(code), Prism.languages[lang === 'xml' ? 'markup' : lang], lang) };
  });
}
