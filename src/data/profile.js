// Single source of truth for identity. Change it here and it propagates across
// the header, footer, SEO metadata, structured data, and section content.
export const profile = {
    name: "Rengaraj", // given name — used in first-person prose ("I'm Rengaraj…")
    fullName: "Rengaraj Kamatchinathan", // legal/full name — used in SEO & structured data
    brand: "Rengaraj K", // wordmark / site name
    role: "Software Development Engineer",
    hero: {
        headline: "Building intelligent systems.",
        accent: "Engineering", // shown in green
        headlineEnd: "what makes them scale.",
        intro: "I'm a **Software Development Engineer** at Synergech, focused on engineering AI-driven applications and cloud-native systems. My work spans agentic AI architectures, backend engineering, infrastructure automation, and intelligent application testing. I contribute to the engineering of **InfraGenie** and **ATG**, bringing together LLMs, cloud platforms, and production software systems.",
        // Cards under the buttons
        stack: [
            { area: "AI Engineering", tools: ["Agents", "MCP", "RAG"] },
            { area: "Cloud Systems", tools: ["AWS", "Azure", "Terraform"] },
            { area: "Backend", tools: ["Python", "FastAPI", "APIs"] },
        ],
        // Small cards for the **bold** product names in the intro
        notes: {
            InfraGenie: {
                image: "/projects/web/infragenie-1.jpg",
                text: "Live as Infra0. Describe what you need in plain English and get code for AWS, Azure or Google Cloud.",
                href: "#/projects/infragenie",
            },
            ATG: {
                text: "Automation Testing Genie. Agents turn a prompt into test cases, write the Playwright scripts, run them and study the failures.",
            },
        },
    },
    location: "India",
    tagline: "Software Engineer & Full-Stack Developer",
    description: "Rengaraj Kamatchinathan (Rengaraj K) — a full-stack software engineer from India, building production web apps and agentic AI end to end across the stack.",
    email: "rengaraj02k@gmail.com",
    phone: "+91 6383295364",
    siteUrl: "https://rengaraj.vercel.app",
    github: "https://github.com/rengarajkamatchinathan",
    linkedin: "https://linkedin.com/in/rengarajkamatchinathan",
    x: "https://x.com/rengarajks",
    xHandle: "@rengarajks",
    leetcode: "https://leetcode.com/u/rengaraj02k/",
    instagram: "https://www.instagram.com/rengaraj_kamatchinathan/",
    // Shown in the blog post about Instagram, under the screenshots in public/blog. Update them together.
    instagramCard: {
        handle: "rengaraj_kamatchinathan",
        followers: "83.3K",
        asOf: "January 2027",
    },
    avatar: "/profile.webp", // portrait/headshot — hero, blog author, structured data
};
