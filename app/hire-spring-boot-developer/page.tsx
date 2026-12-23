import type { Metadata } from 'next';
import ContactForm from '@/components/ContactForm';
import Faq from '@/components/Faq';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import Icon from '@/components/Icon';
import Pages from '@/components/Pages';
import { Facts, Head, Sheet, Steps } from '@/components/Sections';
import hire from '@/content/hire.json';
import { projects } from '@/lib/projects';
import { alternates, robots } from '@/lib/seo';

const PATH = '/hire-spring-boot-developer/';

export const metadata: Metadata = {
  title: hire.title,
  description: hire.description,
  robots,
  alternates: alternates(PATH),
  openGraph: { type: 'website', url: PATH, siteName: 'Anurag Nepal', title: hire.ogTitle, description: hire.ogDescription, images: [{ url: '/og-image.png?v=2', width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image', creator: '@anuragnepal2062', title: hire.ogTitle, description: hire.twitterDescription, images: ['/og-image.png?v=2'] },
};

type Row = [string, string];

const facts: Row[] = [
  ['Focus', 'Java and Spring Boot backends'],
  ['Based in', 'Kathmandu, Nepal (UTC+5:45)'],
  ['Works with', 'Clients worldwide, remote'],
  ['Pricing', 'Fixed quote per milestone'],
];

const steps: Row[] = [
  ['Tell me about it', 'A short message, then a call about goals, scope and timeline'],
  ['Get a fixed quote', 'A written plan in milestones, each with a price and a timeline'],
  ['Build and launch', 'A working demo per milestone, then deployed and handed over'],
];

const jobs: Row[] = [
  ['A new backend or REST API', 'Complete and documented, with clean data models, validation and tests'],
  ['Features for an existing app', 'New endpoints and integrations without breaking what already works'],
  ['Authentication and payments', 'JWT or OAuth2 login, email verification, roles and payment providers'],
  ['Microservices and messaging', 'An API gateway, Kafka, rate limiting, circuit breakers and Redis caching'],
  ['AI features', 'Generation, summaries and chat with Spring AI, hosted or through Ollama'],
  ['Deployment and handover', 'Docker based deployment, clear docs and a repository your team can take over'],
];

const shows: Record<string, string> = {
  EverestMQ: 'Low level work: networking, a binary protocol, crash recovery and benchmarks',
  'Event-Driven Microservices': 'System design: a secured gateway, service discovery, Kafka pipelines and resilience',
  DishGenie: 'AI integration: a locally hosted model through Spring AI, with no per token costs',
};

export default function Hire() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(hire.jsonLd).replace(/</g, '\\u003c') }} />
      <a className="skip-link" href="#main">Skip to content</a>
      <Header page="hire" />
      <Pages />
      <main id="main" className="sheets">
        <Sheet id="top" flag="sand">
          <div className="intro">
            <div>
              <h1 id="top-title">Hire a freelance Spring Boot developer</h1>
              <p className="lead">Secure, scalable Java backends for startups and businesses worldwide, delivered in milestones with a fixed quote. Available now for freelance projects.</p>
              <div className="actions">
                <a className="btn btn-primary" href="#contact">Hire me</a>
                <a className="link" href="#work">See recent work <Icon name="right" /></a>
              </div>
            </div>
            <img className="art" src="/art/hire.webp" width={1600} height={1143} alt="A small keyboard of Java, Spring Boot, PostgreSQL, Kafka, Redis and Docker keys with one wide key that says Hire me" />
          </div>
        </Sheet>

        <Sheet id="why" flag="night">
          <div className="split">
            <Head id="why" title="One developer, from first call to launch" />
            <div className="about">
              <p className="lead">You work directly with the person writing your code. No account managers and no handoffs, just clear updates, working demos and code you fully own.</p>
              <Facts rows={facts} />
            </div>
          </div>
        </Sheet>

        <Sheet id="how" flag="paper">
          <Head id="how" title="Three steps, with the price agreed before any work starts" />
          <Steps rows={steps} />
        </Sheet>

        <Sheet id="build" flag="sand">
          <div className="split">
            <Head id="build" title="What I build">Starting from zero, or adding to an existing Spring Boot application</Head>
            <ul className="jobs">
              {jobs.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}
            </ul>
          </div>
        </Sheet>

        <Sheet id="work" flag="paper">
          <Head id="work" title="Recent work, open for you to read">All of it is on GitHub. Judge the quality for yourself.</Head>
          <ul className="trio">
            {projects.map((p) => (
              <li key={p.name}>
                <a href={p.href} target="_blank" rel="noopener">
                  <img className="art" src={`/art/${p.art}.webp`} width={1600} height={1143} alt="" loading="lazy" decoding="async" />
                  <h3>{p.name}<Icon name="out" /></h3>
                  <p>{shows[p.name]}</p>
                </a>
              </li>
            ))}
          </ul>
        </Sheet>

        <Sheet id="faq" flag="sand">
          <Head id="faq" title="What to know before you hire">Pricing, timelines and ownership are in the <a className="inline" href="/#faq">full FAQ</a></Head>
          <Faq groups={hire.faq} />
        </Sheet>

        <Sheet id="contact" flag="night">
          <div className="talk">
            <div>
              <Head id="contact" title="Tell me what you are building">A few lines are enough. I reply with a few questions and a time for a short call.</Head>
              <ul className="direct">
                <li><a href="mailto:anuragnepal2062@gmail.com"><Icon name="mail" />anuragnepal2062@gmail.com</a></li>
                <li><a href="https://www.linkedin.com/in/anurag-nepal/" target="_blank" rel="noopener me"><Icon name="linkedin" />in/anurag-nepal</a></li>
              </ul>
            </div>
            <ContactForm subject="New hire inquiry from anuragnepal.com.np" path={PATH} />
          </div>
          <Footer />
        </Sheet>
      </main>
    </>
  );
}
