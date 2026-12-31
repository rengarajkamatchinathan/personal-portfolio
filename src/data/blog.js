// Newest first. `content` is simple markdown: ## and ### headings, lists, > quotes, **bold**, [links](https://…) and ``` code.
// ::instagram on its own line shows the screenshot of the Instagram page.
// `cover` names a drawing in components/blog/covers.jsx; without one the post gets a plain lime panel.
export const blogHeading = "Things I've been figuring out";

export const blogPosts = [
  {
    slug: "83k-followers-posting-what-i-know",
    topic: "Creating",
    cover: "followers",
    title: "83K followers for posting what I know",
    excerpt: "I started sharing what I knew on Instagram, and more than 83,000 people now follow along. Here's what I post, and how I turn one idea into a week of content.",
    date: "Jan 2027",
    readTime: "2 min",
    content: `
## It started with sharing what I knew

I started posting what I knew on Instagram and LinkedIn, and picked up a lot of followers doing it. Today **more than 83,000 people** follow me on Instagram.

::instagram

My bio there says "Too many ideas, one timeline." That's still the best description of how it works.

## Post about the work you already do

I build AI agents for a living, so that's what I post about. Not the hype, but what happens when an agent meets the real world:

- Why it gave the wrong answer, and how to trace it
- Why it can do its job perfectly and still waste money
- Why it works in a demo and then fails in production
- What can go wrong once you connect it to real tools

When a problem comes from your own work, you never start from a blank page.

## How I shape a post

### Open with a problem
"Your AI agent gave the wrong answer. But do you know why?" gets more curiosity than "An introduction to observability". It's the same lesson, with a reason to care.

### Keep it to one idea
Cost is one post. Security is another. If a post needs two headlines, it's two posts.

### Make it something to swipe
Many of my recent posts are carousels. A hard topic is easier to take in when it arrives in small pieces.

### Turn big topics into a series
I split production-ready AI agents across seven days, then closed with a checklist:

1. Limited permissions
2. Clear boundaries
3. Human approval
4. Secure tool access
5. Observability
6. Cost controls
7. Recovery mechanisms

### End with a question
That series ended by asking what people would add to the checklist. A question invites a reply in a way a summary doesn't.

## If you're starting today

Pick the thing you're already learning. Explain one small part of it, clearly, to someone a step behind you. Then do it again tomorrow.

You can find me on Instagram at [@rengaraj_kamatchinathan](https://www.instagram.com/rengaraj_kamatchinathan/).
`,
  },
  {
    slug: "aws-cloud-practitioner-in-two-weeks",
    topic: "Cloud",
    cover: "twoWeeks",
    title: "How I passed AWS Cloud Practitioner in two weeks",
    excerpt: "The exam covers a lot of ground, but not all of it counts equally. Here's how the marks are split, and a 14-day plan that follows them.",
    date: "Jan 2027",
    readTime: "3 min",
    content: `
## Two weeks, one exam

In 2026 I passed the **AWS Certified Cloud Practitioner** exam (CLF-C02) after two weeks of preparation. You can [see the badge on Credly](https://www.credly.com/badges/d41d50c1-0a07-4c37-9db0-0d484fb4c93a/public_url).

I wasn't starting from zero. I'd finished AWS Academy's Introduction to Cloud in 2023, and I work on InfraGenie, which generates infrastructure code for AWS. If the cloud is completely new to you, give yourself longer.

## Know what you're walking into

- **65 questions** in **90 minutes**
- Only **50 of them count**. The other 15 are unscored, and you can't tell which
- You need **700** on a scale of 100 to 1,000
- A wrong answer costs nothing extra, so never leave a blank
- It costs **100 USD**, and the certification lasts three years

These come from the [official exam guide](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.html) and exam page, checked in January 2027. Look again before you book.

## Let the marks set the plan

- Cloud Technology and Services: **34%**
- Security and Compliance: **30%**
- Cloud Concepts: **24%**
- Billing, Pricing, and Support: **12%**

Services and security make up almost two thirds of your score. That's where most of the time should go.

## A 14-day plan

Here's one way to split two weeks so the heaviest topics get the most days.

### Days 1 to 2: concepts
Read the exam guide first. Then learn why companies move to the cloud, and how Regions and Availability Zones fit together.

### Days 3 to 6: services
You don't need to configure everything. You need to know which service solves which problem: EC2 or Lambda, S3 or EBS, RDS or DynamoDB.

### Days 7 to 9: security
Start with the shared responsibility model: what AWS protects, and what's on you. Then IAM users, roles and policies.

### Day 10: billing
Compare On-Demand, Reserved and Spot pricing. Know what each support plan includes, and which tool shows you what you're spending.

### Days 11 to 13: practice questions
Work through practice questions under a timer. For every one you miss, write down why the right answer is right. Those notes become your revision list.

### Day 14: the exam
Read your notes once, then stop. Rest helps more than one last video.

## On the day

Rule out the answers that are clearly wrong before choosing. Watch for questions that ask for two or more answers. If you're stuck, pick your best guess, flag it and move on.

## Was it worth it?

It won't make you a cloud engineer. It gives you a map: when someone says VPC, IAM or S3, you know where it fits. Building things on top of that map is where the real learning starts.
`,
  },
  {
    slug: "mcp-ai-takes-action",
    topic: "AI tools",
    cover: "mcp",
    title: "MCP: how AI finally takes action",
    excerpt: "Most AI can talk. With the Model Context Protocol, it can safely connect to your real tools — databases, browsers, APIs — and actually do the work.",
    date: "Jun 2026",
    readTime: "3 min",
    content: `
## Most AI can talk — MCP lets it act

Most AI can talk. But with **MCP (Model Context Protocol)**, AI can finally take action.

MCP lets a model safely connect to your real tools — Playwright, databases, APIs, files, browsers, anything — and perform actual tasks instead of just giving suggestions.

## Why it matters

- Run tests automatically
- Debug with real system context
- Automate workflows on your machine
- Connect AI to any internal tool
- Build powerful copilots for your team

## A real example

You ask your AI:

> "Check my database and tell me how many users signed up today."

With MCP:

1. The model connects to your database through an MCP data tool
2. Safely runs a pre-approved SQL query
3. Retrieves the exact count from your live DB
4. Analyzes the trend — up or down vs yesterday
5. Sends you a clear summary with insights

No dashboards. No manual queries. Your AI becomes a real analyst — connected directly to your systems, with guardrails.
`,
  },
  {
    slug: "json-vs-toon",
    topic: "LLM cost",
    cover: "toon",
    title: "JSON vs TOON — same data, less noise",
    excerpt: "Most people send JSON to LLMs without thinking — but models read every character, so more text means more tokens. TOON keeps the same data ~57% smaller.",
    date: "Jun 2026",
    readTime: "3 min",
    content: `
## Same data, less noise

Most people send JSON to LLMs without thinking. But LLMs don't "execute" JSON — they read every character. More text means more tokens.

TOON fixes that.

## What's happening

- **JSON** repeats keys and symbols on every record.
- **TOON** defines the structure once, then sends clean rows.

On the same payload:

- JSON → **404 bytes**
- TOON → **171 bytes**
- Same data, **~57% smaller**

## Example

\`\`\`json
{
  "users": [
    { "id": 1, "name": "Ada", "role": "admin" },
    { "id": 2, "name": "Lin", "role": "editor" }
  ]
}
\`\`\`

\`\`\`toon
users{id,name,role}:
1,Ada,admin
2,Lin,editor
\`\`\`

Same data — the keys are declared once, then every row is just values.

## Why it matters

- Better speed
- Lower cost at scale
- Cleaner inputs for structured data
- Works well for logs, events, memory, and agent workflows

## The catch

TOON doesn't make models smarter — it just removes unnecessary text. The model still has to reason; you're only cutting the noise that eats tokens.
`,
  },
  {
    slug: "cloud-outages-resilience-engineering",
    topic: "Reliability",
    cover: "outage",
    title: "Cloud outages don't ask for permission — they just happen",
    excerpt: "A Cloudflare disruption was a reminder that even the most battle-tested networks fail. For DevOps and SRE teams, outages are masterclasses in resilience engineering.",
    date: "Nov 2025",
    readTime: "4 min",
    content: `
## When the internet blinks

A Cloudflare disruption reminded us once again how even the most powerful global networks can bring the internet to its knees. From content platforms to SaaS tools, services flashed **500 Internal Server Errors** — and for many teams, it was a sudden wake-up call.

For DevOps, SRE, and Cloud Engineers, incidents like this are more than downtime. They're real-world masterclasses in **resilience engineering**.

## What this outage reinforces

### Failure is not an exception — it's the rule
No matter how distributed or battle-tested your architecture is, the possibility of failure is always alive.

### Design for failure, not for perfection
Multi-CDN, cross-region deployments, automated failovers, active/active setups, and robust health checks aren't "advanced techniques" anymore — they're survival essentials.

### Observability is your early warning system
Metrics, logs, traces, and alerting pipelines aren't buzzwords — they decide how fast you can detect, isolate, and recover from an incident.

### Disaster recovery must work, not just exist
A crisis is the worst time to discover your DR strategy is outdated or untested.

## Why it matters

Outages frustrate users, but they also highlight the critical role infrastructure teams play in keeping the digital world running. As cloud adoption accelerates, the demand for strong DevOps, SRE, and platform engineering only rises.

The goal isn't to avoid failure entirely — it's to make sure no single point can take everything down with it.
`,
  },
];
