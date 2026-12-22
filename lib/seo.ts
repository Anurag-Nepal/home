/** Every page names its own address and points feed readers to the blog feed. */
export const alternates = (path: string) => ({ canonical: path, types: { 'application/rss+xml': '/feed.xml' } });

export const robots = { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } as const;
