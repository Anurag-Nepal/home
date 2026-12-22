import type { Item, Key } from '@/components/Sections';

const GITHUB = 'https://github.com/Anurag-Nepal';

/* Every project: name, what it is, three highlights, tools, code. */
export const projects: { name: string; kind: string; art: string; alt: string; href: string; highlights: Item[]; tools: Key[] }[] = [
  {
    name: 'EverestMQ', kind: 'Message broker built from scratch', art: 'everestmq', alt: 'A mountain built from message blocks, with the newest one at the summit', href: `${GITHUB}/EverestMQ`,
    highlights: [['code', 'Custom binary protocol'], ['recover', 'Crash recovery'], ['gauge', 'Benchmark suite']],
    tools: [['java', 'Java 17'], ['netty', 'Netty'], ['protobuf', 'Protobuf'], ['docker', 'Docker']],
  },
  {
    name: 'Event-Driven Microservices', kind: 'Secure job processing platform', art: 'microservices', alt: 'Events travelling along a cable between Spring Cloud, Keycloak, Redis, Kafka and a worker',
    href: `${GITHUB}/Event-Driven-Microservices-with-Spring-Cloud-Gateway-and-Kafka`,
    highlights: [['shield', 'OAuth2 and JWT security'], ['gauge', 'Rate limiting'], ['fuse', 'Circuit breakers']],
    tools: [['spring', 'Spring Cloud'], ['kafka', 'Kafka'], ['keycloak', 'Keycloak'], ['redis', 'Redis']],
  },
  {
    name: 'DishGenie', kind: 'AI recipe generator API', art: 'dishgenie', alt: 'Carrot, egg and chili above a bowl of fried rice', href: `${GITHUB}/DishGenie-AI-receipe-Generator`,
    highlights: [['recipe', 'Recipes from what you have'], ['server', 'Model runs locally'], ['package', 'Ships in a container']],
    tools: [['spring', 'Spring AI'], ['ollama', 'Llama 2'], ['docker', 'Docker']],
  },
];
