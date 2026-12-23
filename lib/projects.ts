import type { Key } from '@/components/Sections';

const GITHUB = 'https://github.com/Anurag-Nepal';

/* Every project: name, what it is, why it exists, how it is built, tools, code. */
export const projects: { name: string; kind: string; story: string; art: string; alt: string; href: string; more?: [string, string]; facts: [string, string][]; tools: Key[] }[] = [
  {
    name: 'EverestMQ', kind: 'Message broker built from scratch', art: 'everestmq', alt: 'A mountain built from message blocks, with the newest one at the summit', href: `${GITHUB}/EverestMQ`,
    story: 'A Kafka style message queue where I wrote the parts most backends import: the wire protocol, the storage and the crash recovery.',
    facts: [
      ['Protocol', 'Custom binary format over Netty'],
      ['Storage', 'Append only topic logs with crash recovery'],
      ['Consumers', 'Long polling, configurable acknowledgment policies'],
      ['Speed', 'Benchmark suite included in the repository'],
    ],
    tools: [['java', 'Java 17'], ['netty', 'Netty'], ['protobuf', 'Protobuf'], ['docker', 'Docker']],
  },
  {
    name: 'Event-Driven Microservices', kind: 'Secure job processing platform', art: 'microservices', alt: 'Events travelling along a cable between Spring Cloud, Keycloak, Redis, Kafka and a worker',
    href: `${GITHUB}/Event-Driven-Microservices-with-Spring-Cloud-Gateway-and-Kafka`,
    story: 'Every request enters through one secured gateway. Slow work becomes a Kafka event and runs in the background.',
    facts: [
      ['Gateway', 'Spring Cloud Gateway with Redis rate limiting'],
      ['Identity', 'Keycloak, OAuth2 and JWT'],
      ['Discovery', 'Services registered in Eureka'],
      ['Failures', 'Resilience4J circuit breakers'],
    ],
    tools: [['spring', 'Spring Cloud'], ['kafka', 'Kafka'], ['keycloak', 'Keycloak'], ['redis', 'Redis']],
  },
  {
    name: 'DishGenie', kind: 'AI recipe generator API', art: 'dishgenie', alt: 'Carrot, egg and chili above a bowl of fried rice', href: `${GITHUB}/DishGenie-AI-receipe-Generator`,
    story: 'Send the ingredients you have, get a recipe back. No API keys, no usage bills and no user data leaving the server.',
    more: ['How it works', '/blog/spring-ai-ollama-local-llm-docker/'],
    facts: [
      ['Model', 'Runs locally in an Ollama container'],
      ['Integration', 'Spring AI, so a hosted model can replace it later'],
      ['Cost', 'Hardware only, nothing per token'],
    ],
    tools: [['spring', 'Spring AI'], ['ollama', 'Llama 2'], ['docker', 'Docker']],
  },
];
