import {
    SiNextdotjs, SiReact, SiElectron, SiExpo, SiTypescript, SiFastapi, SiSpringboot, SiDjango, SiNodedotjs,
    SiPrisma, SiPython, SiJavascript, SiPostgresql, SiRedis, SiRabbitmq, SiMicrosoftazure, SiAmazonaws,
    SiTerraform, SiDocker, SiLinux, SiVisualstudiocode, SiVercel,
} from "react-icons/si";
import {
    HiOutlineArrowPath, HiOutlineBolt, HiOutlineCircleStack, HiOutlineCpuChip, HiOutlineCubeTransparent,
    HiOutlineDocumentMagnifyingGlass, HiOutlineServerStack, HiOutlineWrenchScrewdriver,
} from "react-icons/hi2";

// Brand marks missing from this react-icons version (paths from simple-icons, CC0)
const brand = (path) => (props) => (
    <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" {...props}><path d={path} /></svg>
);
const Langchain = brand("M13.796 0a6.93 6.93 0 0 0-4.91 2.019L5.451 5.455l3.273 3.27 3.432-3.432a2.284 2.284 0 0 1 3.277 0 2.28 2.28 0 0 1 0 3.275L12 12.001l3.273 3.273 3.433-3.435c2.692-2.692 2.692-7.127 0-9.82A6.92 6.92 0 0 0 13.796 0m-5.07 8.728-3.433 3.434c-2.692 2.693-2.692 7.126 0 9.819A6.92 6.92 0 0 0 10.203 24a6.93 6.93 0 0 0 4.911-2.02l3.432-3.432-3.271-3.272-3.433 3.433a2.284 2.284 0 0 1-3.277 0 2.28 2.28 0 0 1 0-3.276L12 12z");
const Shadcnui = brand("M22.219 11.784 11.784 22.219c-.407.407-.407 1.068 0 1.476.407.407 1.068.407 1.476 0L23.695 13.26c.407-.408.407-1.069 0-1.476-.408-.407-1.069-.407-1.476 0ZM20.132.305.305 20.132c-.407.407-.407 1.068 0 1.476.408.407 1.069.407 1.476 0L21.608 1.781c.407-.407.407-1.068 0-1.476-.408-.407-1.069-.407-1.476 0Z");
const Modelcontextprotocol = brand("M13.85 0a4.16 4.16 0 0 0-2.95 1.217L1.456 10.66a.835.835 0 0 0 0 1.18.835.835 0 0 0 1.18 0l9.442-9.442a2.49 2.49 0 0 1 3.541 0 2.49 2.49 0 0 1 0 3.541L8.59 12.97l-.1.1a.835.835 0 0 0 0 1.18.835.835 0 0 0 1.18 0l.1-.098 7.03-7.034a2.49 2.49 0 0 1 3.542 0l.049.05a2.49 2.49 0 0 1 0 3.54l-8.54 8.54a1.96 1.96 0 0 0 0 2.755l1.753 1.753a.835.835 0 0 0 1.18 0 .835.835 0 0 0 0-1.18l-1.753-1.753a.266.266 0 0 1 0-.394l8.54-8.54a4.185 4.185 0 0 0 0-5.9l-.05-.05a4.16 4.16 0 0 0-2.95-1.218c-.2 0-.401.02-.6.048a4.17 4.17 0 0 0-1.17-3.552A4.16 4.16 0 0 0 13.85 0m0 3.333a.84.84 0 0 0-.59.245L6.275 10.56a4.186 4.186 0 0 0 0 5.902 4.186 4.186 0 0 0 5.902 0L19.16 9.48a.835.835 0 0 0 0-1.18.835.835 0 0 0-1.18 0l-6.985 6.984a2.49 2.49 0 0 1-3.54 0 2.49 2.49 0 0 1 0-3.54l6.983-6.985a.835.835 0 0 0 0-1.18.84.84 0 0 0-.59-.245");

// Tool name (as written in data/capabilities.js) → logo and brand colour.
// Concepts such as RAG have no logo, so they get a neutral outline icon.
export const toolIcons = {
    "Next.js": [SiNextdotjs, "#000000"],
    React: [SiReact, "#149eca"],
    Electron: [SiElectron, "#47848f"],
    "React Native": [SiReact, "#149eca"],
    Expo: [SiExpo, "#000020"],
    TypeScript: [SiTypescript, "#3178c6"],
    shadcn: [Shadcnui, "#000000"],
    FastAPI: [SiFastapi, "#009688"],
    "Spring Boot": [SiSpringboot, "#6db33f"],
    Django: [SiDjango, "#092e20"],
    "Node.js": [SiNodedotjs, "#339933"],
    Prisma: [SiPrisma, "#2d3748"],
    Python: [SiPython, "#3776ab"],
    JavaScript: [SiJavascript, "#e0b400"],
    PostgreSQL: [SiPostgresql, "#4169e1"],
    Redis: [SiRedis, "#dc382d"],
    RabbitMQ: [SiRabbitmq, "#ff6600"],
    Azure: [SiMicrosoftazure, "#0078d4"],
    AWS: [SiAmazonaws, "#ff9900"],
    Terraform: [SiTerraform, "#7b42bc"],
    Docker: [SiDocker, "#2496ed"],
    "CI/CD": [HiOutlineArrowPath],
    "AI SDK": [SiVercel, "#000000"],
    LangChain: [Langchain, "#1c3c3c"],
    MCP: [Modelcontextprotocol, "#000000"],
    RAG: [HiOutlineDocumentMagnifyingGlass],
    "Prompt caching": [HiOutlineBolt],
    Memory: [HiOutlineCircleStack],
    "Tool calling": [HiOutlineWrenchScrewdriver],
    Agents: [HiOutlineCpuChip],
    Embeddings: [HiOutlineCubeTransparent],
    "Vector DBs": [HiOutlineServerStack],
    "VS Code": [SiVisualstudiocode, "#007acc"],
    Linux: [SiLinux, "#000000"],
};
