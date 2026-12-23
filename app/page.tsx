import type { Metadata } from 'next';
import ContactForm from '@/components/ContactForm';
import Faq from '@/components/Faq';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import Icon from '@/components/Icon';
import { Facts, Head, Keys, Project, Sheet, Steps, type Key } from '@/components/Sections';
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

/* Same order and icons as the dock on the laptop screen. Every service: name, what you end up with, tools, proof, and a way to start. */
const services: { id: string; icon: IconName; title: string; text: string; tools: Key[]; proof: [string, string]; ask: string }[] = [
  {
    id: 'apis', icon: 'file', title: 'Backend & REST APIs',
    text: 'Your frontend team gets API docs to build against. The important paths are covered by tests, and the README explains how to run and deploy it all.',
    tools: [['java', 'Java'], ['springboot', 'Spring Boot'], ['spring', 'Data JPA'], ['postgresql', 'PostgreSQL']],
    proof: ['See DishGenie, an API I built', '#dishgenie'], ask: 'Talk about your API',
  },
  {
    id: 'auth', icon: 'lock', title: 'Authentication & Payments',
    text: 'Sign up, email codes, JWT login, roles and PayPal checkout. One-time codes are stored as hashes and expire after 10 minutes.',
    tools: [['springsecurity', 'Security'], ['jwt', 'JWT'], ['paypal', 'PayPal']],
    proof: ['Read my JWT and email OTP guide', '/blog/spring-boot-jwt-authentication-email-otp/'], ask: 'Talk about your login',
  },
  {
    id: 'microservices', icon: 'network', title: 'Microservices & Messaging',
    text: 'A growing monolith split into services that talk through Kafka, behind a gateway with rate limiting, circuit breakers and Redis caching.',
    tools: [['kafka', 'Kafka'], ['redis', 'Redis'], ['docker', 'Docker']],
    proof: ['See the platform I built this way', '#microservices-project'], ask: 'Talk about your services',
  },
  {
    id: 'ai', icon: 'chat', title: 'AI Features',
    text: 'Chat, summaries and text generation through Spring AI. Use a hosted model, or run one on your own server and pay nothing per token.',
    tools: [['spring', 'Spring AI'], ['ollama', 'Ollama']],
    proof: ['Read my local LLM guide', '/blog/spring-ai-ollama-local-llm-docker/'], ask: 'Talk about your AI feature',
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

/* Same three names as on the laptop in the contact section. */
const process: [string, string][] = [
  ['Discovery', 'A short call about goals, scope and timeline. Then you get a written plan with a price for every milestone.'],
  ['Milestones', 'Each one ends in working software you can try yourself, so you only pay for progress you have already seen.'],
  ['Launch', 'Deployed, documented and handed over in your own repository. I stay available for fixes and the next feature.'],
];

const facts: [string, string][] = [
  ['Based in', 'Kathmandu, Nepal (UTC+5:45)'],
  ['Works with', 'Clients worldwide, in English, over email, chat and video calls'],
  ['Focus', 'The server side, alongside your frontend developer or team'],
  ['Status', 'Available for projects'],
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
              <p className="role">Freelance Java &amp; Spring Boot developer in Kathmandu</p>
              <p className="lead">REST APIs, payments, Kafka services and AI features for startups, at a fixed quote per milestone</p>
              <div className="actions">
                <a className="btn btn-primary" href="#contact">Hire me</a>
                <a className="link" href="#work">See EverestMQ, my message broker <Icon name="right" /></a>
              </div>
            </div>
            <p className="nepali" lang="ne">अनुराग नेपाल</p>
          </div>
        </section>

        <section className="scene" id="services" data-scene data-flag="sky" aria-labelledby="services-title">
          <div className="wrap">
            <div className="copy">
              <Head id="services" title="Backends for products that need to scale">Four kinds of work, all in Java and Spring Boot</Head>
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
                <h3 id={`${s.id}-title`}>{s.title}</h3>
                <p className="lead">{s.text}</p>
                <Keys items={s.tools} color={s.id === 'ai' ? 'stone' : 'slate'} />
                <div className="actions">
                  <a className="btn btn-primary" href="#contact">{s.ask}</a>
                  <a className="link" href={s.proof[1]}>{s.proof[0]} <Icon name="right" /></a>
                </div>
              </div>
            </div>
          </section>
        ))}

        {/* These slide over the laptop, which waits underneath for the contact section */}
        <div className="sheets">
          <Sheet id="work" flag="paper">
            <Head id="work" title="Three backends you can read line by line">Every repository is public. Look at the structure, the code and the commit history, and judge for yourself.</Head>
            <Project p={projects[0]} />
          </Sheet>
          <Sheet id="microservices-project" flag="night" label={projects[1].name}><Project p={projects[1]} flip dark /></Sheet>
          <Sheet id="dishgenie" flag="sand" label={projects[2].name}>
            <Project p={projects[2]} />
            <p className="also">Also on GitHub: <a className="inline" href="https://github.com/Anurag-Nepal/PennyWiseNepal-RESTAPI" target="_blank" rel="noopener">PennyWise Nepal</a>, the finance tracker API behind my <a className="inline" href={`/blog/${posts[0].slug}/`}>JWT and email OTP guide</a></p>
          </Sheet>

          <Sheet id="stack" flag="night">
            <div className="split">
              <Head id="stack" title="The stack behind the work">Java and Spring Boot at the core, and the tools I connect to it</Head>
              <div className="groups">
                {stack.map((g) => (
                  <div key={g.group}>
                    <h3>{g.group}</h3>
                    <Keys items={g.tools} color={g.group === 'Core' ? 'clay' : 'stone'} />
                  </div>
                ))}
              </div>
            </div>
          </Sheet>

          <Sheet id="process" flag="paper">
            <Head id="process" title="You know the price before any work starts" />
            <Steps rows={process} />
          </Sheet>

          <Sheet id="about" flag="sand">
            <div className="split">
              <Head id="about" title="You always talk to the person writing your code" />
              <div className="about">
                <p className="lead">I am Anurag, a freelance Java developer. Lately I have been building event-driven services with Spring Cloud, Kafka and Keycloak, writing my own message broker, and bringing language models into backends with Spring AI. No account managers, no handoffs.</p>
                <Facts rows={facts} />
                <a className="link" href="/hire-spring-boot-developer/">How hiring works <Icon name="right" /></a>
              </div>
            </div>
          </Sheet>

          <Sheet id="blog" flag="paper">
            <div className="split">
              <div>
                <Head id="blog" title="Guides with all the code in them">Written while building the projects above</Head>
                <a className="link" href="/blog/">All articles <Icon name="right" /></a>
              </div>
              <ul className="posts">
                {posts.map((p) => (
                  <li key={p.slug}>
                    <a href={`/blog/${p.slug}/`}>
                      <img src={`/keys/${p.logo}-slate.webp`} width={320} height={320} alt="" loading="lazy" decoding="async" />
                      <h3>{p.short}</h3>
                      <p className="meta">{p.tag}, {p.minutes} min read</p>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </Sheet>

          <Sheet id="faq" flag="sand">
            <Head id="faq" title="What to know before we start" />
            <Faq groups={faq} />
          </Sheet>
        </div>

        <section className="scene contact" id="contact" data-scene data-flag="sky" aria-labelledby="contact-title">
          <div className="wrap">
            <div className="copy">
              <Head id="contact" title="Tell me what you are building">A few lines are enough. I reply with a few questions and a time for a short call.</Head>
              <ContactForm />
            </div>
          </div>
          <Footer />
        </section>
      </main>
    </>
  );
}
