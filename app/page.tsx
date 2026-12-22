import type { Metadata } from 'next';
import ContactForm from '@/components/ContactForm';
import Faq from '@/components/Faq';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import Icon from '@/components/Icon';
import { Head, Keys, Points, Project, Sheet, type Item, type Key } from '@/components/Sections';
import Pages from '@/components/Pages';
import Stage from '@/components/Stage';
import { posts } from '@/lib/blog';
import { projects } from '@/lib/projects';
import { alternates, robots } from '@/lib/seo';
import type { IconName } from '@/lib/icons';
import faq from '@/content/faq.json';
import structuredData from '@/content/structured-data.json';

const title = 'Anurag Nepal | Java & Spring Boot Developer in Kathmandu, Nepal';
const short = 'Secure, scalable REST APIs, microservices and AI features built with Java and Spring Boot.';

export const metadata: Metadata = {
  title,
  description: 'Freelance Java and Spring Boot developer in Kathmandu, Nepal. I build secure, scalable REST APIs, microservices and AI features for clients in Nepal and worldwide.',
  robots: { ...robots, 'max-video-preview': -1 },
  alternates: alternates('/'),
  openGraph: {
    type: 'profile', firstName: 'Anurag', lastName: 'Nepal', url: '/', siteName: 'Anurag Nepal', locale: 'en_US', title, description: `${short} See my work and start a project.`,
    images: [{ url: '/og-image.png?v=2', width: 1200, height: 630, alt: 'Anurag Nepal, freelance Java and Spring Boot developer' }],
  },
  twitter: { card: 'summary_large_image', creator: '@anuragnepal2062', title, description: short, images: ['/og-image.png?v=2'] },
};

/* Same order and icons as the dock on the laptop screen. Every service: name, then three things you get. */
const services: { id: string; icon: IconName; title: string; gets: Item[]; tools: Key[] }[] = [
  {
    id: 'apis', icon: 'file', title: 'Backend & REST APIs',
    gets: [['docs', 'Documented endpoints'], ['data', 'Clean data models'], ['test', 'Automated tests']],
    tools: [['java', 'Java'], ['springboot', 'Spring Boot'], ['spring', 'Data JPA'], ['postgresql', 'PostgreSQL']],
  },
  {
    id: 'auth', icon: 'lock', title: 'Authentication & Payments',
    gets: [['otp', 'JWT login with email OTP'], ['shield', 'Role based access'], ['card', 'PayPal checkout']],
    tools: [['springsecurity', 'Security'], ['jwt', 'JWT'], ['paypal', 'PayPal']],
  },
  {
    id: 'microservices', icon: 'network', title: 'Microservices & Messaging',
    gets: [['split', 'Monolith split into services'], ['kafka', 'Events through Kafka'], ['fast', 'Redis caching']],
    tools: [['kafka', 'Kafka'], ['redis', 'Redis'], ['docker', 'Docker']],
  },
  {
    id: 'ai', icon: 'chat', title: 'AI Features',
    gets: [['chat', 'Chat in your product'], ['list', 'Summaries and generation'], ['server', 'Hosted or self-hosted models']],
    tools: [['spring', 'Spring AI'], ['ollama', 'Ollama']],
  },
];

const stack: { group: string; tools: Key[] }[] = [
  { group: 'Core', tools: [['java', 'Java'], ['springboot', 'Spring Boot'], ['hibernate', 'Hibernate']] },
  { group: 'Security', tools: [['springsecurity', 'Spring Security'], ['jwt', 'JWT'], ['keycloak', 'Keycloak']] },
  { group: 'Data', tools: [['postgresql', 'PostgreSQL'], ['mysql', 'MySQL'], ['redis', 'Redis']] },
  { group: 'Messaging', tools: [['kafka', 'Kafka'], ['netty', 'Netty']] },
  { group: 'AI', tools: [['spring', 'Spring AI'], ['ollama', 'Ollama']] },
  { group: 'Delivery', tools: [['docker', 'Docker'], ['github', 'GitHub']] },
];

const process: [IconName, string, string][] = [
  ['talk', 'Discovery', 'A clear plan and a fixed quote'],
  ['build', 'Milestones', 'A working demo every time'],
  ['launch', 'Launch', 'Deployed, documented, handed over'],
];

const facts: [IconName, string, string][] = [
  ['code', 'Core stack', 'Java and Spring Boot'],
  ['pin', 'Based in', 'Kathmandu, Nepal'],
  ['globe', 'Works with', 'Clients worldwide'],
  ['available', 'Status', 'Available for projects'],
];

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
      <a className="skip-link" href="#main">Skip to content</a>
      <Header />
      <Stage />
      <Pages />

      <main id="main">
        <section className="scene hero" id="top" data-scene data-flag="sky" aria-labelledby="hero-title">
          {/* Sits behind the laptop on purpose */}
          <h1 id="hero-title">Anurag Nepal</h1>
          <div className="wrap hero-foot">
            <div className="copy">
              <p className="role">Freelance Java &amp; Spring Boot Developer in Kathmandu</p>
              <p>Secure, scalable backends for startups</p>
              <div className="actions">
                <a className="btn btn-primary" href="#contact">Start a project <Icon name="right" /></a>
                <a className="btn" href="#work">See my work</a>
              </div>
            </div>
            <p className="nepali" lang="ne">अनुराग नेपाल</p>
          </div>
        </section>

        <section className="scene" id="services" data-scene data-flag="sky" aria-labelledby="services-title">
          <div className="wrap">
            <div className="copy">
              <Head id="services" title="Services">Backend development for products that need to scale</Head>
              <ul className="index">
                {services.map((s) => <li key={s.id}><a href={`#${s.id}`}><Icon name={s.icon} />{s.title}<Icon name="right" /></a></li>)}
              </ul>
            </div>
          </div>
        </section>

        {services.map((s, i) => (
          <section className="scene" id={s.id} data-scene data-flag="sky" data-side={i % 2 ? 'right' : undefined} aria-labelledby={`${s.id}-title`} key={s.id}>
            <div className="wrap">
              <div className="copy">
                <nav className="where" aria-label="Services">
                  {services.map((o) => <a key={o.id} href={`#${o.id}`} aria-current={o === s ? 'true' : undefined}><Icon name={o.icon} label={o.title} /></a>)}
                </nav>
                <h3 id={`${s.id}-title`}>{s.title}</h3>
                <Points items={s.gets} />
                <Keys items={s.tools} color={s.id === 'ai' ? 'stone' : 'slate'} />
              </div>
            </div>
          </section>
        ))}

        {/* These slide over the laptop, which waits underneath for the contact section */}
        <div className="sheets">
          <Sheet id="work" flag="paper">
            <Head id="work" title="Work">Three complete backends you can explore on GitHub</Head>
            <Project p={projects[0]} />
          </Sheet>
          <Sheet id="microservices-project" flag="stone" label={projects[1].name}><Project p={projects[1]} flip /></Sheet>
          <Sheet id="dishgenie" flag="paper" label={projects[2].name}><Project p={projects[2]} /></Sheet>

          <Sheet id="stack" flag="night">
            <Head id="stack" title="Tech stack">The tools I work with</Head>
            <div className="groups">
              {stack.map((g) => (
                <div key={g.group}>
                  <h3>{g.group}</h3>
                  <Keys items={g.tools} color={g.group === 'Core' ? 'clay' : 'stone'} />
                </div>
              ))}
            </div>
          </Sheet>

          <Sheet id="process" flag="stone">
            <Head id="process" title="Process">Three steps from idea to launch</Head>
            <ol className="process">
              {process.map(([icon, t, d]) => <li key={t}><i><Icon name={icon} /></i><h3>{t}</h3><p>{d}</p></li>)}
            </ol>
          </Sheet>

          <Sheet id="about" flag="night">
            <Head id="about" title="About">You always talk to the person writing your code</Head>
            <dl>{facts.map(([icon, k, v]) => <div key={k}><Icon name={icon} /><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          </Sheet>

          <Sheet id="blog" flag="paper">
            <Head id="blog" title="Blog">Practical guides from real projects</Head>
            <ul className="posts">
              {posts.map((p) => (
                <li key={p.slug}>
                  <a href={`/blog/${p.slug}/`}>
                    <img src={`/keys/${p.logo}-slate.webp`} width={320} height={320} alt="" loading="lazy" decoding="async" />
                    <h3>{p.short}</h3>
                    <p className="meta"><Icon name="clock" /> {p.minutes} min read</p>
                  </a>
                </li>
              ))}
            </ul>
            <a className="link" href="/blog/">All articles <Icon name="right" /></a>
          </Sheet>

          <Sheet id="faq" flag="stone">
            <Head id="faq" title="Questions">Pick a topic</Head>
            <Faq groups={faq} />
          </Sheet>
        </div>

        <section className="scene contact" id="contact" data-scene data-flag="sky" aria-labelledby="contact-title">
          <div className="wrap">
            <div className="copy">
              <Head id="contact" title="Contact">Have a project in mind? Tell me about it</Head>
              <ContactForm />
            </div>
          </div>
          <Footer />
        </section>
      </main>
    </>
  );
}
