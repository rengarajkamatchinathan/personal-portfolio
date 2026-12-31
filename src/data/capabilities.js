export const capabilities = {
    heading: "How I work across the stack",
    domains: [
        {
            title: "Product",
            tagline: "Web, desktop and mobile",
            iconKey: "product",
            tools: ["Next.js", "React", "Electron", "React Native", "Expo", "TypeScript", "shadcn"],
            core: ["Next.js", "React", "TypeScript"],
            familiar: ["Electron"],
        },
        {
            title: "Backend",
            tagline: "Designing systems that last",
            iconKey: "apis",
            tools: ["FastAPI", "Spring Boot", "Django", "Node.js", "Prisma", "Python", "JavaScript", "PostgreSQL", "Redis", "RabbitMQ"],
            core: ["FastAPI", "Django", "Python", "PostgreSQL"],
            familiar: ["RabbitMQ", "Redis"],
        },
        {
            title: "Cloud and tools",
            tagline: "Shipping it and keeping it healthy",
            iconKey: "infra",
            tools: ["Azure", "AWS", "Terraform", "Docker", "CI/CD", "VS Code", "Linux"],
            core: ["AWS", "Docker", "VS Code"],
            familiar: ["Terraform"],
        },
        {
            title: "AI",
            tagline: "Building agentic LLM apps",
            iconKey: "ai",
            tools: ["AI SDK", "LangChain", "MCP", "RAG", "Prompt caching", "Memory", "Tool calling", "Agents", "Embeddings", "Vector DBs"],
            core: ["RAG", "Agents", "Tool calling"],
            familiar: ["Prompt caching", "Embeddings"],
        },
    ],
    // Where each tool was used, shown on hover. Projects tagged with the tool's name in data/projects.js are
    // found by themselves; add "tag" when the tag is spelled differently and "ids" for projects without one.
    usedIn: {
        Agents: { tag: "Agentic AI" },
        "Spring Boot": { tag: "Spring" },
        "Vector DBs": { tag: "Pinecone" },
        Embeddings: { ids: ["sarah-ai-v2"] },
        Memory: { ids: ["infragenie", "sarah-ai-v2"] },
        "Prompt caching": { ids: ["infragenie"] },
        "Tool calling": { ids: ["infragenie", "reno"] },
        AWS: { ids: ["infragenie"] },
        Azure: { ids: ["infragenie"] },
        "VS Code": { ids: ["infragenie"] },
        Django: { ids: ["eyepoint"] },
    },
    practices: ["System design", "Testing", "CI/CD", "Observability", "Code review", "Mentoring"],
};
