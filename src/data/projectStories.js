// The story shown on each project's own page (#/projects/<id>), keyed by project id.
// lead: opening line under the title. chapters: told in order beside the tracing beam.
// Paragraphs can use ==marked words== and [[project-id|linked words]].
// shot: a picture for the chapter. When every chapter has one, it stays pinned beside the text.
// highlights: exactly three, they fill the bento grid next to the tech stack.
export const projectStories = {
    "reno": {
        lead: "What if the agent lived in the terminal, right next to the code, and you decided which model it runs on?",
        chapters: [
            { title: "Start where the code is", paragraphs: [
                "I like taking great products apart to see how they work, and coding agents are some of the most interesting ones around. Reno is my own version: an AI coding agent that lives in the terminal, in the spirit of the Claude Code CLI.",
                "The first decision shaped everything after it. ==Your codebase shouldn't have to leave your machine==, so Reno is local-first. It can run entirely on local models through Ollama.",
            ] },
            { title: "Teaching it to finish the job", drawing: "agent-loop", paragraphs: [
                "A chatbot suggests a fix and leaves you to it. Reno works in a loop: understand the task, search the code, plan, edit, run, verify. Ask it to find a bug and it reads the files, makes the change and ==runs the tests before it calls the work done==.",
                "The model behind that loop is a detail you can swap. OpenAI, Anthropic, Gemini and Azure plug into the same interface, so changing models doesn't change how you work.",
            ] },
            { title: "Power, with a brake", paragraphs: [
                "An agent that can run commands can also run the wrong one. So consequential actions stay visible, and ==permission modes let you decide what needs your approval first==.",
                "Reno is still in progress. The landing page is live under the name My-Code, and the agent keeps growing through plugins, skills, hooks and MCP servers.",
            ] },
        ],
        highlights: [
            { title: "A loop, not a chat", text: "Understand, search, plan, edit, run, verify. The work ends when the checks pass." },
            { title: "Any model", text: "Local through Ollama, or cloud providers behind one interface." },
            { title: "You keep the final say", text: "Permission modes control what runs without asking." },
        ],
    },
    "infragenie": {
        clouds: true, // the drawing of one prompt splitting into three clouds
        lead: "Cloud infrastructure takes pages of configuration. We wanted it to take one sentence.",
        chapters: [
            { title: "Day one, right after the yes", paragraphs: [
                "The proof of concept had just been approved when I joined. There was an idea that worked in a demo, and a real product still to build around it.",
                "The promise was simple to say: ==describe the infrastructure you need in plain English, and get production-ready code back==. I came in as an agentic AI developer and worked on it end to end.",
            ] },
            { title: "Building the brain", paragraphs: [
                "I built the AI layer: the agent flows, the chat that understands your context, and ==an error-fix agent that reads Terraform errors and corrects the configuration itself==. Then came DeepResearch, which I redesigned from the ground up into a modular, agentic system that reasons over both Azure and AWS.",
                "Around it grew the application: WebSockets, Redis caching, RabbitMQ messaging and microservices, plus most of the initial frontend.",
            ] },
            { title: "The toughest task on the project", paragraphs: [
                "The in-app code editor wasn't cutting it. So I replaced it with a full VS Code environment running inside the application, with its own containers, file handling and execution flows. It was called the toughest technical task on the project. ==It shipped anyway.==",
                "Then token costs got heavy. Agent memory, caching, batching and structured contexts cut consumption by almost 60%. Today the product is live as Infra0, for AWS, Azure and Google Cloud.",
            ] },
        ],
        highlights: [
            { title: "Errors that fix themselves", text: "An agent reads the Terraform error, finds the cause and corrects the configuration." },
            { title: "VS Code, inside the app", text: "A full editor environment in place of a basic code box." },
            { title: "Almost 60% fewer tokens", text: "Through agent memory, caching, batching and structured contexts." },
        ],
    },
    "arguex": {
        lead: "Most online arguments are won by whoever shouts last. ArgueX is built so the best argument wins.",
        chapters: [
            { title: "Debate ideas, not egos", paragraphs: [
                "Open any comment section and the pattern is the same. Good points get buried, loud ones float, and nobody can tell where the discussion stands.",
                "ArgueX starts from a different question: ==what would a debate look like if the structure did the moderating?==",
            ] },
            { title: "Giving arguments a shape", paragraphs: [
                "Every debate begins with one clear question. People sign up, join in and add their arguments, and each argument stands on its own instead of disappearing into a thread.",
                "Then the community votes. Arguments are ranked, so ==someone arriving late sees the strongest points first== and doesn't have to scroll through everything else.",
            ] },
            { title: "Real questions, real sides", paragraphs: [
                "The debates on the site are the kind people actually have. Startup after graduation, or a corporate placement? Is AI going to replace engineers in the next ten years? Should attendance be mandatory?",
                "None of them has an easy answer, which is exactly why they need a better place to be argued.",
            ] },
        ],
        highlights: [
            { title: "The best ideas rise", text: "Arguments are voted on and ranked, so quality decides what you read first." },
            { title: "One clear question", text: "Each debate stays focused on a single topic." },
            { title: "Something for everyone", text: "Politics, careers, campus life, technology and education." },
        ],
    },
    "sarah-ai-v2": {
        lead: "Every chatbot waits for you to speak first. Sarah doesn't.",
        chapters: [
            { title: "Someone who texts first", shot: { src: "/projects/web/sara-19.jpg", alt: "Sarah sending a few short messages" }, paragraphs: [
                "==Chatbots answer. Friends check in.== That gap is what Sarah is about: an AI companion who starts the conversation herself when you've been quiet.",
                "She doesn't reply in paragraphs either. Her answers arrive as a few short messages, the way people really text.",
            ] },
            { title: "Reading the mood", shot: { src: "/projects/web/sara-20.jpg", alt: "Sarah noticing that something is wrong" }, paragraphs: [
                "To sound like she cares, she first has to notice how you feel. A BERT emotion model reads your latest message together with the recent ones. The new message counts for 70% and the earlier ones for 30%, so ==one stray \"ok\" doesn't erase a rough evening==.",
                "That mood, along with the time of day, decides which Sarah shows up: sweet, sarcastic, thoughtful or half asleep. Gemini then writes the reply in that voice.",
            ] },
            { title: "Remembering what matters", shot: { src: "/projects/web/sara-22.jpg", alt: "Sarah offering company after a breakup" }, paragraphs: [
                "==A friend who forgets everything isn't much of a friend.== So each message is turned into an embedding and stored in Pinecone, and when you bring something up again, the related memories come back with it.",
                "In one of the screenshots above, someone mentions a breakup and then says they don't want to talk about it. Sarah doesn't push. She offers quiet company instead.",
            ] },
        ],
        highlights: [
            { title: "Mood with a memory", text: "Your latest message carries 70% of the weight, and the recent ones carry the rest." },
            { title: "She starts it", text: "A separate follow-up flow writes the first message when you've gone quiet." },
            { title: "Long-term recall", text: "Past chats return from Pinecone when they become relevant." },
        ],
    },
    "turbowire": {
        lead: "A college mini project that set out to do what Bolt and v0 do: turn a sentence into a working app.",
        chapters: [
            { title: "Not the usual mini project", paragraphs: [
                "Tools like Bolt and v0 had made something look like magic. You type a sentence and an app appears. ==My reaction to magic is always the same: okay, but how?==",
                "So for my college mini project, I built one.",
            ] },
            { title: "From a sentence to a file tree", paragraphs: [
                "The trick is ==getting a language model to answer with a project and not an essay==. Turbowire asks Gemini for structured output: a title, an explanation, and a set of files with their code. The result is a multi-file React app styled with Tailwind.",
                "A second conversation runs next to it. While one prompt writes the code, the other tells you in plain words what is being built.",
            ] },
            { title: "Seeing it run", paragraphs: [
                "==Code you can't run is only a promise.== Sandpack runs the generated project right in the browser, with the code and the live preview side by side.",
                "Each chat is saved as a workspace in Convex, so you can come back and keep going. When you're happy with the result, you download the whole thing as a zip.",
            ] },
        ],
        highlights: [
            { title: "Prompt in, project out", text: "Gemini returns a structured set of files, not a wall of text." },
            { title: "Live preview", text: "The app runs in the browser next to its code." },
            { title: "Take it with you", text: "Download the finished project as a zip." },
        ],
    },
    "d-notes": {
        lead: "Solving the problem is half of it. Remembering how you solved it is the other half.",
        chapters: [
            { title: "Practice that leaves a trace", paragraphs: [
                "Practising data structures and algorithms usually scatters everything. The problem is on one site, the notes in another app, the solution in a file you won't find again.",
                "D-Notes puts it all in one place: the problem, what you understood about it, and the code that worked.",
            ] },
            { title: "A desk for every problem", paragraphs: [
                "It starts with the NeetCode 150 sheet, grouped by topic and then by pattern, because ==the pattern is what carries over to the next problem==.",
                "Open one and you get a Notion-style editor for your notes beside VS Code-style tabs for your solutions. Both save on their own, so nothing gets between you and the thinking.",
            ] },
            { title: "Making progress visible", paragraphs: [
                "The dashboard answers the question every learner has: ==am I getting anywhere?== A gauge splits solved problems into easy, medium and hard, and a heatmap shows the days you turned up.",
                "It's honest about it, too. A problem counts on the day it's first solved, and if you set it back to unsolved, that day's credit goes away.",
            ] },
        ],
        highlights: [
            { title: "Notes and code, side by side", text: "A rich text editor and code tabs for every problem, both saved automatically." },
            { title: "Grouped by pattern", text: "Learn the approach once and recognise it the next time." },
            { title: "An honest heatmap", text: "Only solved problems light up a day." },
        ],
    },
    "eyepoint": {
        lead: "Clicks tell you what people chose. Eyes tell you what they noticed.",
        chapters: [
            { title: "An internship with a hard question", paragraphs: [
                "During my internship at TMachine I worked on a question that sounds simple: ==where is someone looking on a screen?==",
                "Analytics can count clicks and scrolls. But most of what happens on a page never becomes a click. Someone reads, hesitates, skips a section, and the data stays silent.",
            ] },
            { title: "Following the eyes", paragraphs: [
                "Eyepoint estimates the gaze and turns it into points on the screen. MediaPipe and Dlib find the face and eyes, OpenCV handles the image work, and TensorFlow supports the gaze estimation.",
                "It's a chain where every step depends on the one before it. ==A small error at the eye becomes a large one by the time it reaches the screen.==",
            ] },
            { title: "Turning looks into heat", paragraphs: [
                "Raw gaze points don't mean much to the person who designed the page. A heatmap does. ==The areas that held attention glow red==, and the parts nobody looked at stay cold.",
                "A React frontend brings it together, so the result is something you can understand at a glance.",
            ] },
        ],
        highlights: [
            { title: "Attention you can see", text: "Heatmaps show which parts of a page were looked at, and which were missed." },
            { title: "Vision pipeline", text: "Face, eyes, gaze, then a point on the screen." },
            { title: "Real internship work", text: "Built at TMachine, with a full frontend on top of the models." },
        ],
    },
    "ethe-ecommerce": {
        lead: "An online store looks simple until you build everything that happens after \"Add to cart\".",
        chapters: [
            { title: "The whole store, not the homepage", shot: { src: "/projects/web/ethe-4.jpg", alt: "Search suggestions on the ETHE home page" }, paragraphs: [
                "Plenty of e-commerce projects stop at a product grid. ETHE goes on from there, ==into the parts shoppers use without thinking about them==.",
                "Search that suggests as you type. Category menus. Product pages with galleries, highlights and ratings. A cart that works out discounts and delivery charges.",
            ] },
            { title: "Splitting it into services", shot: { src: "/projects/web/ethe-7.jpg", alt: "The ETHE cart with its price details" }, paragraphs: [
                "A store does many unrelated jobs, so the backend is built as Spring microservices with MySQL behind them. JWT handles authentication, and payments and the product catalog have their own place in the system.",
                "On the other side, React and Redux keep the interface in step with it all, while Formik takes care of the forms.",
            ] },
            { title: "Life after checkout", shot: { src: "/projects/web/ethe-10.jpg", alt: "Order history in the ETHE account area" }, paragraphs: [
                "==The account area is where it starts to feel like a real shop.== Saved addresses, order history, reviews you can edit, a wishlist, and a nudge about the item still waiting in your cart.",
                "Personalized recommendations close the loop and bring people back to something they might want next.",
            ] },
        ],
        highlights: [
            { title: "From search to order", text: "Suggestions, product pages, cart, addresses and order history in one flow." },
            { title: "Microservices", text: "Spring services with JWT authentication." },
            { title: "Made personal", text: "Recommendations, wishlists and cart reminders." },
        ],
    },
    "tiktok-clone": {
        lead: "Short-video feeds are good at keeping you watching. I wanted one that notices how you feel.",
        chapters: [
            { title: "A feed that pays attention", shot: { src: "/projects/web/project-tiktok-8.jpg", alt: "A video in the For You feed" }, paragraphs: [
                "Copying the look of TikTok is a good exercise. The interesting part is the thing you can't see: ==how it decides what comes next==.",
                "So this clone has its own answer. It tries to work out your current mood, and picks the next clips around that.",
            ] },
            { title: "Mood, without asking", shot: { src: "/projects/web/project-tiktok-5.jpg", alt: "The Explore page with its row of tags" }, paragraphs: [
                "==Nobody wants to fill in a form about their feelings.== The signals are already there: how long you stay on a video, what you like, and the mood tags on each clip.",
                "Put together, they give a running guess at your mood, and the feed uses it to uplift, calm or energize you.",
            ] },
            { title: "Everything around the feed", shot: { src: "/projects/web/project-tiktok-10.jpg", alt: "The upload window with caption and hashtags" }, paragraphs: [
                "==A recommendation needs a real app to live in.== You can upload videos with captions and hashtags, explore by tag, comment, save, search for people and follow them.",
                "React and Redux run the interface, with Spring and MySQL behind it.",
            ] },
        ],
        highlights: [
            { title: "Reads the mood", text: "Watch time, likes and mood tags become a guess at how you feel right now." },
            { title: "Curated in real time", text: "Clips chosen to uplift, calm or energize." },
            { title: "A complete app", text: "Uploads, comments, hashtags, search and profiles." },
        ],
    },
    "facebook-classic-clone": {
        lead: "Remember when Facebook was blue, busy and fun? I rebuilt that one.",
        chapters: [
            { title: "Back to 2017", shot: { src: "/projects/web/project-fb-1.jpg", alt: "The classic sign-up page with its world map" }, paragraphs: [
                "Products change quietly, and ==one day the version you grew up with is gone==. This project brings back the classic Facebook look, from the sign-up page with the world map to the crowded left sidebar.",
            ] },
            { title: "The details are the project", shot: { src: "/projects/web/project-fb-3.jpg", alt: "A timeline with cover photo, intro box and friends grid" }, paragraphs: [
                "A faithful rebuild lives or dies on small things. The timeline with its cover photo and tabs. The intro box. The friends grid. The Messenger dropdown in the top bar.",
                "==Get one of them slightly wrong and the memory breaks.==",
            ] },
            { title: "Not just a picture of it", shot: { src: "/projects/web/project-fb-2.jpg", alt: "The news feed with Messenger open" }, paragraphs: [
                "==Under the old look is a working social network==: likes, comments and messages in real time, a personalized feed, and search for people. React and Redux drive the front, with Spring and MySQL at the back.",
            ] },
        ],
        highlights: [
            { title: "Faithful to the original", text: "The 2017 layout, rebuilt page by page: feed, timeline, about, friends and photos." },
            { title: "Real-time", text: "Likes, comments and messages as they happen." },
            { title: "Full stack", text: "A Spring and MySQL backend, not a static copy." },
        ],
    },
    "spotify-clone": {
        lead: "A music player is one small promise: the song keeps playing, whatever you click.",
        chapters: [
            { title: "Press play", shot: { src: "/projects/web/spotify-1.jpg", alt: "The home page with the player bar" }, paragraphs: [
                "Everyone knows how Spotify should feel, which makes it an unforgiving thing to rebuild. ==You notice at once when something is off.==",
            ] },
            { title: "One player, many screens", shot: { src: "/projects/web/spotify-3.jpg", alt: "The full-screen player with album art" }, paragraphs: [
                "The player bar sits at the bottom of everything. You can search for a song, open a playlist or browse your library, and ==the controls stay where they are==.",
                "Open the player up and it becomes a full-screen view with the album art in the centre.",
            ] },
            { title: "It remembers your favourites", shot: { src: "/projects/web/spotify-4.jpg", alt: "A playlist with hearts beside the favourite songs" }, paragraphs: [
                "Tap the heart on a song and it's still there when you come back. Favourites are kept in the browser's own storage, so ==there's no account and no server to wait for==.",
            ] },
        ],
        highlights: [
            { title: "Always within reach", text: "Playback controls stay in place while you search and browse." },
            { title: "Saved locally", text: "Favourites survive a refresh, with no sign-in." },
            { title: "Full-screen player", text: "Album art and controls, front and centre." },
        ],
    },
    "youtube-clone": {
        lead: "Showing a video is easy. Getting one from someone's computer to everyone's screen is the real project.",
        chapters: [
            { title: "Both sides of the play button", paragraphs: [
                "It would have been quicker to copy the interface and fill it with sample clips. ==I wanted the other half as well==, so this is a full-stack build with a Django server and a React frontend.",
            ] },
            { title: "Following one video", paragraphs: [
                "It starts on the upload page. The file goes to a Django API, which stores it and hands its details back as data the frontend can use.",
                "From there it turns into a card on the home page, and a click opens it in the watch view.",
            ] },
            { title: "Making it feel familiar", paragraphs: [
                "The rest is about comfort: the sidebar, the search suggestions, the row of what's up next. ==When navigation feels familiar, people stop noticing it and just watch.==",
            ] },
        ],
        highlights: [
            { title: "Upload to playback", text: "The full path of a video, from the upload form to the watch page." },
            { title: "Django API", text: "A Python backend that stores and serves the videos." },
            { title: "Familiar by design", text: "Navigation and search that work the way you expect." },
        ],
    },
    "ai-social-media": {
        lead: "Before ChatGPT, before everyone was talking about LLMs, we built a social network that could read the room.",
        chapters: [
            { title: "A college contest", paragraphs: [
                "When the intra-college project contest came around at Panimalar, we could have built something safe. ==We went for a social media platform that recommends posts based on your mood.==",
            ] },
            { title: "No prompts, no chatbots", paragraphs: [
                "==It never asks how you're doing.== It works it out from your watch time, likes, comments and chats in the moment.",
                "Feeling disturbed? You get useful, good and funny content. Feeling joy? It rides that wave too.",
            ] },
            { title: "The old-school way", paragraphs: [
                "==There was no model to call and no API to lean on.== It was classic NLP and scikit-learn, with a Django app around it for profiles, posts, direct messages and notifications.",
                "The idea stayed with me. A mood-aware feed came back later in my TikTok clone, and reading emotion is at the heart of Sarah.",
            ] },
        ],
        highlights: [
            { title: "The feed follows your mood", text: "Watch time, likes, comments and chats decide what you see next." },
            { title: "Before the LLM wave", text: "Classic NLP and scikit-learn." },
            { title: "A real social app", text: "Profiles, posts, messages and notifications on Django." },
        ],
    },
    "amazon-ui-clone": {
        lead: "One of the busiest interfaces on the web, taken apart and put back together in React.",
        chapters: [
            { title: "Studying a busy page", paragraphs: [
                "Amazon's pages carry an enormous amount of information and people still find what they need. Rebuilding one is a good way to learn how that works.",
            ] },
            { title: "Piece by piece", paragraphs: [
                "The page breaks down into parts that repeat: carousels, category rows, product cards, badges and star ratings. Each became its own React component, styled with Tailwind.",
                "The search bar offers suggestions and leads to a results page, fed by product data that loads separately from the interface.",
            ] },
            { title: "All the way to checkout", paragraphs: [
                "The path doesn't stop at browsing. You can open a product, add it to the cart and carry on to checkout, with Redux keeping the cart consistent on every page.",
            ] },
        ],
        highlights: [
            { title: "Browse to checkout", text: "Home, search, product and checkout pages, connected by one shared cart." },
            { title: "Reusable parts", text: "Carousels, ratings and badges as components." },
            { title: "Responsive", text: "Tailwind layouts that adapt to the screen." },
        ],
    },
    "instagram-ui-clone": {
        lead: "Instagram looks effortless. Rebuilding it shows how much work that takes.",
        chapters: [
            { title: "The calm of a good feed", paragraphs: [
                "There's very little on an Instagram page: stories, a photo, a few icons. With so few elements, ==every bit of spacing is on display==.",
            ] },
            { title: "Three columns, one focus", paragraphs: [
                "The layout has a navigation rail on the left, suggestions on the right and the timeline in the middle. ==The sides stay quiet so the photo gets the attention.==",
            ] },
            { title: "Small and focused", paragraphs: [
                "This is a frontend study, and it stays one. React handles the stories carousel and the interactive posts, and Tailwind handles the look.",
            ] },
        ],
        highlights: [
            { title: "Feed first", text: "A three-column layout that keeps your eyes on the photos." },
            { title: "Stories carousel", text: "The familiar row along the top." },
            { title: "Interactive posts", text: "Built as reusable React components." },
        ],
    },
    "college-admission-app": {
        lead: "Getting into college is stressful enough without the paperwork.",
        chapters: [
            { title: "Two sides of one form", paragraphs: [
                "An admission has two people on either end of it. A student who wants to know where they stand, and an institution with a long list of applications to get through.",
            ] },
            { title: "A flow for each", paragraphs: [
                "One screen can't serve both well, so the app doesn't try. ==Students and institutions each get their own flow==, built around what they need to do next.",
            ] },
            { title: "Automated, end to end", paragraphs: [
                "The process between them runs through the app. It's built with Flutter, and Firebase does the work behind the scenes.",
            ] },
        ],
        highlights: [
            { title: "Two tailored flows", text: "One for students, one for institutions, both part of the same process." },
            { title: "Fully automated", text: "Admissions handled inside the app." },
            { title: "Built for mobile", text: "A Flutter app on top of Firebase." },
        ],
    },
    "fitzguider": {
        lead: "The scale gives you one number. FitZGuider looks for the more useful one.",
        chapters: [
            { title: "Beyond body weight", paragraphs: [
                "==Two people can weigh the same and be in very different shape.== Body-fat percentage says more, but most people have no idea what theirs is.",
            ] },
            { title: "One question at a time", paragraphs: [
                "A long form full of measurements is easy to abandon. So FitZGuider ==asks for one thing per step==: height, weight, neck, waist, hip, and the target you're aiming for.",
                "A tape measure and a scale are all you need to answer.",
            ] },
            { title: "Now, and where you're going", paragraphs: [
                "The result is a simple dashboard with two rings, body fat and body weight, each showing where you are next to where you want to be.",
                "Everything is saved in the browser, so ==your numbers stay on your own device==.",
            ] },
        ],
        highlights: [
            { title: "Current against target", text: "Body fat and weight, each with a ring that shows how far you have to go." },
            { title: "Step by step", text: "One question per screen, not one long form." },
            { title: "Private by default", text: "Your data stays in the browser." },
        ],
    },
};
