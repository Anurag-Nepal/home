'use client';

import { useRef, useState } from 'react';
import Icon from './Icon';

const NAMES: Record<string, string> = { java: 'Java', yaml: 'application.yml', xml: 'pom.xml', bash: 'Terminal', json: 'JSON' };

/** A code window like the ones on the laptop screen. */
export default function Code({ lang, code }: { lang: string; code: string }) {
  const pre = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(pre.current?.textContent ?? '');
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };
  return (
    <figure className="code">
      <figcaption>
        {NAMES[lang] ?? lang}
        <button type="button" onClick={copy} aria-label={copied ? 'Copied' : 'Copy code'}><Icon name={copied ? 'available' : 'copy'} /></button>
      </figcaption>
      <pre ref={pre} tabIndex={0}><code dangerouslySetInnerHTML={{ __html: code }} /></pre>
    </figure>
  );
}
