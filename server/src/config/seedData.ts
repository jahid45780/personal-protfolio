export const SEED_PROJECTS = [
  {
    title: "Tour Management",
    description:
      "Modern Tour Management Backend engineered with TypeScript, SSL payment processing, and admin operational controls.",
    overview:
      "A modular REST backend designed to power travel booking operations, package scheduling, and secure online checkout flows.",
    businessProblem:
      "Tour operators struggled with fragmented manual bookings, inconsistent payment reconciliation, and slow administrative updates.",
    proposedSolution:
      "Built a structured Node.js, Express, and TypeScript backend with role-aware endpoints, SSL payment hooks, and predictable API contracts.",
    technicalArchitecture:
      "Node.js, Express.js, TypeScript, modular controllers/services, RESTful validation, and payment webhook verification.",
    businessValue:
      "Streamlines tour package management, reduces manual booking errors, and enables online checkout readiness for travel agencies.",
    keyFeatures: [
      "SSL payment workflow integration",
      "Modular TypeScript backend endpoints",
      "Admin operational API coverage",
    ],
    type: "backend",
    tags: ["Node JS", "ExpressJS", "TypeScript", "Library"],
    api: [
      "POST /api/love/create",
      "GET /api/love",
      "DELETE /api/love/:id",
    ],
    links: {
      github: "https://github.com/jahid45780/Tour-Server",
      demo: "",
      githubServer: "",
    },
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTd2MO6uBmhGeZGvQSrw7NMVy2TW1LLbcDT0A&s",
    gallery: [],
    featured: false,
    published: true,
    order: 1,
  },
  {
    title: "Library Backend",
    description:
      "A Node.js, Express, and MongoDB backend powering digital book cataloging, authentication, and borrowing operations.",
    overview:
      "API server delivering inventory tracking, authenticated user sessions, and reservation endpoints for modern library workflows.",
    businessProblem:
      "Manual catalog tracking caused inventory discrepancies and slow check-in/check-out handling for staff.",
    proposedSolution:
      "Implemented a MongoDB-backed REST API with JWT authentication and clean booking lifecycle endpoints.",
    technicalArchitecture:
      "Node.js, Express.js, TypeScript, MongoDB schemas, and Vercel-ready serverless deployment configuration.",
    businessValue:
      "Improves inventory accuracy and gives frontend teams a reliable foundation for multi-user library portals.",
    keyFeatures: [
      "Authenticated login & token routes",
      "Book inventory & borrowing APIs",
      "Structured MongoDB persistence",
    ],
    type: "backend",
    tags: ["Node JS", "ExpressJS", "TypeScript", "Library"],
    api: [
      "POST /api/auth/login",
      "GET /api/bookings",
      "POST /api/bookings",
    ],
    links: {
      github: "https://github.com/jahid45780/-Love_Library_server",
      demo: "https://minimal-library-server-ass5.vercel.app",
      githubServer: "",
    },
    image:
      "https://media.geeksforgeeks.org/wp-content/uploads/20240701150157/Backend-Development.webp",
    gallery: [],
    featured: false,
    published: true,
    order: 2,
  },
  {
    title: "A Lightweight JavaScript Library",
    type: "frontend",
    description:
      "Full-stack connected interactive library platform built with React and TypeScript backed by a dedicated REST API.",
    overview:
      "A clean, reactive frontend paired with a TypeScript API backend for browsing, borrowing, and managing catalog items effortlessly.",
    businessProblem:
      "Traditional catalog tools felt dated and sluggish, hurting engagement and self-service adoption.",
    proposedSolution:
      "Designed a responsive TypeScript + React interface synchronized with a custom Express & MongoDB API.",
    technicalArchitecture:
      "React, TypeScript, client-side routing, REST integration, and decoupled Node.js server repository.",
    businessValue:
      "Demonstrates end-to-end delivery combining approachable UX with reliable full-stack catalog workflows.",
    keyFeatures: [
      "Responsive React + TypeScript interface",
      "Full client-server API integration",
      "Clean CRUD catalog interactions",
    ],
    tags: ["JavaScript", "typescript", "React", "Library"],
    api: [],
    links: {
      github: "https://github.com/jahid45780/Love_Library_front",
      githubServer: "https://github.com/jahid45780/-Love_Library_server",
      demo: "https://minimal-app-snowy.vercel.app",
    },
    image: "https://i.ibb.co.com/RWwfdNj/Screenshot-4.png",
    gallery: [],
    featured: true,
    published: true,
    order: 3,
  },
  {
    title: "E-commerce Website JB_Booking",
    type: "fullstack",
    description:
      "Full-stack booking and commerce platform built with React, Node.js, and MongoDB for seamless customer reservations.",
    overview:
      "An end-to-end digital commerce and booking portal connecting service listings, customer accounts, and order management.",
    businessProblem:
      "Service businesses needed a centralized online storefront where clients can browse offerings and confirm bookings directly.",
    proposedSolution:
      "Engineered a MERN stack booking flow with intuitive browsing, dynamic state updates, and persistent order records.",
    technicalArchitecture:
      "React frontend, Firebase hosting integration, Node.js API layer, and MongoDB data storage.",
    businessValue:
      "Expands direct digital booking reach, simplifies client onboarding, and builds trust through transparent service presentation.",
    keyFeatures: [
      "End-to-end customer booking journey",
      "Dynamic product & service listings",
      "MERN stack persistence & auth",
    ],
    tags: ["React", "Node.js", "MongoDB"],
    api: [],
    links: {
      github: "https://github.com/jahid45780/JB-Booking-Client",
      demo: "https://jb-booking-29f8e.web.app",
      githubServer: "",
    },
    image:
      "https://i.ibb.co/5WMjx05/434008021-437764225323106-1756247123103651093-n.png",
    gallery: [],
    featured: true,
    published: true,
    order: 4,
  },
  {
    title: "Welcome to the BlessedMonth of Ramadan",
    type: "frontend",
    description:
      "Interactive Ramadan companion web platform crafted with React and TypeScript for fast daily guidance and community utility.",
    overview:
      "Purpose-built seasonal companion app delivering clean typography, structured daily schedules, and accessible mobile navigation.",
    businessProblem:
      "Users often face cluttered, ad-heavy portals when checking daily schedules and essential seasonal resources.",
    proposedSolution:
      "Created a calm, distraction-free TypeScript web experience focused on speed and clarity across mobile and desktop screens.",
    technicalArchitecture:
      "React, TypeScript, responsive component architecture, and Vercel edge deployment.",
    businessValue:
      "Delivers high audience usability and retention through focused, purpose-driven product design.",
    keyFeatures: [
      "Clean distraction-free mobile UX",
      "Type-safe React + TypeScript components",
      "Fast static edge delivery",
    ],
    tags: ["React", "typescript"],
    api: [],
    links: {
      github: "https://github.com/jahid45780/ramadan-web",
      demo: "https://ramadan-web-ruby.vercel.app/",
      githubServer: "",
    },
    image: "https://i.ibb.co.com/R4H7gTnv/Screenshot-5.png",
    gallery: [],
    featured: false,
    published: true,
    order: 5,
  },
  {
    title: "E-commerce Website Bike_Word",
    type: "fullstack",
    description:
      "Modern full-stack motorcycle and bike marketplace featuring structured inventory showcases and responsive buyer workflows.",
    overview:
      "Customer-centric e-commerce platform tailored for automotive/bike retailers to present specs, pricing, and inquiries clearly.",
    businessProblem:
      "Local dealerships relied heavily on social feeds without structured filtering or reliable product specification views.",
    proposedSolution:
      "Built a responsive marketplace interface using React and Tailwind CSS designed to turn product visitors into qualified leads.",
    technicalArchitecture:
      "React, Tailwind CSS, modular catalog cards, and Vercel cloud deployment.",
    businessValue:
      "Elevates brand credibility and converts online browsing into structured customer inquiries.",
    keyFeatures: [
      "Conversion-focused product showcase",
      "Mobile-first Tailwind storefront UI",
      "Structured bike catalog navigation",
    ],
    tags: ["React", "E-commerce", "Tailwind"],
    api: [],
    links: {
      github: "https://github.com/jahid45780/Bike_Word_Client",
      demo: "https://bike-word.vercel.app",
      githubServer: "",
    },
    image:
      "https://i.ibb.co/WxjDrJJ/452307462-2517755975084991-2627788061562128089-n.png",
    gallery: [],
    featured: true,
    published: true,
    order: 6,
  },
  {
    title: "React JS Website Bangler Khrisi",
    type: "frontend",
    description:
      "Agriculture-focused digital information platform built with React and live API integration to support community knowledge sharing.",
    overview:
      "Web portal connecting agricultural guides, product listings, and external API data inside an approachable interface.",
    businessProblem:
      "Agricultural information was scattered across disconnected sources, making practical insights hard to reach.",
    proposedSolution:
      "Consolidated domain insights and dynamic API feeds into a clean React web application.",
    technicalArchitecture:
      "React, JavaScript, REST API consumption, and Firebase static web hosting.",
    businessValue:
      "Shows ability to translate real-world sector needs into accessible, structured web products.",
    keyFeatures: [
      "Dynamic external API integration",
      "Accessible multi-device web layout",
      "Domain-aligned content organization",
    ],
    tags: ["React", "API", "JavaScript"],
    api: [],
    links: {
      github: "https://github.com/jahid45780/bangler_khrisi",
      demo: "https://bangler-khrisi.web.app",
      githubServer: "",
    },
    image:
      "https://i.ibb.co/HpF3mG8/448872375-416789734684783-4986924758388445742-n.png",
    gallery: [],
    featured: false,
    published: true,
    order: 7,
  },
  {
    title: "JavaScript Website PH_Tube",
    type: "frontend",
    description:
      "Dynamic video streaming discovery interface built with vanilla JavaScript, category filtering, and live API sorting.",
    overview:
      "Media browsing web app featuring category switching, view-count sorting, and responsive thumbnail cards.",
    businessProblem:
      "Media portals require fast, zero-lag category filtering and clear visual hierarchy across screen sizes.",
    proposedSolution:
      "Engineered lightweight DOM state handling and asynchronous REST API fetching in pure JavaScript.",
    technicalArchitecture:
      "Vanilla JavaScript ES6+, asynchronous REST APIs, and responsive CSS layout.",
    businessValue:
      "Proves strong core JavaScript fundamentals for building lightweight, responsive client experiences.",
    keyFeatures: [
      "Instant category & view sorting",
      "Live REST video feed rendering",
      "Zero-framework lightweight performance",
    ],
    tags: ["JavaScript", "API", "Frontend"],
    api: [],
    links: {
      github: "https://github.com/jahid45780/PH_tube",
      demo: "http://phrero-tube.surge.sh",
      githubServer: "",
    },
    image: "https://i.ibb.co.com/tpV8pDVP/Screenshot-1.png",
    gallery: [],
    featured: false,
    published: true,
    order: 8,
  },
  {
    title: "React Portfolio Website",
    type: "frontend",
    description:
      "Personal developer showcase built with React and Tailwind CSS to present technical capabilities and project work.",
    overview:
      "Responsive personal brand web presence structured around project discovery and direct client contact.",
    businessProblem:
      "Needed a dedicated digital home to communicate technical skills and attract software engineering opportunities.",
    proposedSolution:
      "Designed and deployed a fast React + Tailwind portfolio highlighting key builds and resume credentials.",
    technicalArchitecture:
      "React, Tailwind CSS, componentized layout architecture, and Vercel hosting.",
    businessValue:
      "Strengthens personal brand authority and provides a direct touchpoint for clients and recruiters.",
    keyFeatures: [
      "Focused project & skill presentation",
      "Responsive Tailwind layout",
      "Fast client contact pathway",
    ],
    tags: ["React", "Portfolio", "Tailwind"],
    api: [],
    links: {
      github: "",
      demo: "https://md-jahid.vercel.app",
      githubServer: "",
    },
    image: "https://i.ibb.co.com/YnKB7YN/Screenshot-2.png",
    gallery: [],
    featured: false,
    published: true,
    order: 9,
  },
  {
    title: "React Food Booking Website",
    type: "frontend",
    description:
      "Hospitality and dining reservation platform built with React to simplify menu discovery and table bookings.",
    overview:
      "Interactive hospitality frontend tailored to streamline event/restaurant inquiries and menu browsing.",
    businessProblem:
      "Hospitality operators lose high-intent customers when reservation and menu flows require phone-only coordination.",
    proposedSolution:
      "Delivered a structured React booking UI with clear calls to action and visual dish highlights.",
    technicalArchitecture:
      "React, modular UI components, and Vercel cloud deployment.",
    businessValue:
      "Reduces reservation friction and helps hospitality brands convert web traffic into confirmed bookings.",
    keyFeatures: [
      "Streamlined table & event booking UI",
      "Visual menu showcase",
      "Responsive layout for mobile diners",
    ],
    tags: ["React", "Booking", "Web"],
    api: [],
    links: {
      github: "https://github.com/jahid45780/wedding-management",
      demo: "https://resturent-booking-jade.vercel.app/",
      githubServer: "",
    },
    image: "https://i.ibb.co/pwxRqJB/6PzHgZ8h.jpg",
    gallery: [],
    featured: false,
    published: true,
    order: 10,
  },
  {
    title: "JavaScript Weather Website",
    type: "frontend",
    description:
      "Real-time weather forecasting web app integrating external meteorological APIs with instant city lookup.",
    overview:
      "Clean utility web application translating live weather API telemetry into clear daily forecasts.",
    businessProblem:
      "Users need immediate, readable weather metrics without heavy page loads.",
    proposedSolution:
      "Connected live weather REST endpoints to a streamlined JavaScript search and display interface.",
    technicalArchitecture:
      "JavaScript, External REST Weather API, responsive UI formatting, and Vercel hosting.",
    businessValue:
      "Highlights rapid API integration and clean data presentation for real-time consumer utilities.",
    keyFeatures: [
      "Real-time city weather lookup",
      "External REST API integration",
      "Responsive dashboard metrics",
    ],
    tags: ["JavaScript", "API", "Weather"],
    api: [],
    links: {
      github: "https://github.com/jahid45780/PRODIGY_TaskNubber-4",
      demo: "https://weather-azure-rho.vercel.app",
      githubServer: "",
    },
    image: "https://i.ibb.co.com/SXBP0XRp/Screenshot-3.png",
    gallery: [],
    featured: false,
    published: true,
    order: 11,
  },
  {
    title: "React Project Good Food",
    type: "frontend",
    description:
      "Modern food ordering storefront built with React featuring intuitive category browsing and responsive cart flow.",
    overview:
      "Consumer-ready food ordering frontend crafted to showcase culinary offerings and quick item selection.",
    businessProblem:
      "Food brands need appetizing, fast-loading digital menus that encourage quick online orders.",
    proposedSolution:
      "Implemented a React ordering UI focused on visual clarity, category filtering, and effortless item selection.",
    technicalArchitecture:
      "React component architecture, responsive state management, and Vercel deployment.",
    businessValue:
      "Enhances customer ordering experience and supports digital revenue channels for food businesses.",
    keyFeatures: [
      "Appetizing visual menu layout",
      "Interactive food item selection",
      "Mobile-friendly ordering experience",
    ],
    tags: ["React", "Food", "UI"],
    api: [],
    links: {
      github: "https://github.com/jahid45780/Food-Project",
      demo: "https://colo-khiya-asi.vercel.app/",
      githubServer: "",
    },
    image: "https://i.ibb.co/w7SNxSS/B9VD0Ga9.jpg",
    gallery: [],
    featured: false,
    published: true,
    order: 12,
  },
  {
    title: "React Project Ant Shop",
    type: "frontend",
    description:
      "Modern online retail storefront built with React delivering clean product merchandising and responsive shopping UI.",
    overview:
      "E-commerce interface structured for product discovery, clear pricing display, and scalable catalog expansion.",
    businessProblem:
      "Growing retail shops require a crisp, trustworthy online storefront to establish brand authority.",
    proposedSolution:
      "Built a clean React e-commerce UI emphasizing product presentation and friction-free navigation.",
    technicalArchitecture:
      "React, modern CSS/Tailwind styling, and Vercel cloud deployment.",
    businessValue:
      "Provides retail merchants with a scalable digital storefront ready for product catalog growth.",
    keyFeatures: [
      "Clean e-commerce product merchandising",
      "Responsive multi-device storefront",
      "Modular React UI components",
    ],
    tags: ["React", "Shop", "Ecommerce"],
    api: [],
    links: {
      github: "https://github.com/jahid45780/Ant-shop",
      demo: "https://ant-shop-swart.vercel.app",
      githubServer: "",
    },
    image: "https://i.ibb.co/FhRHjq7/ENa1jz3h.jpg",
    gallery: [],
    featured: false,
    published: true,
    order: 13,
  },
];

export const SEED_SKILLS = [
  // Core Technical Skills
  {
    name: "JavaScript",
    category: "Frontend Development",
    group: "technical",
    description: "ES6+, async workflows, browser & server scripting",
    level: 92,
    icon: "Code2",
    color: "text-blue-400",
    order: 1,
    published: true,
  },
  {
    name: "TypeScript",
    category: "Frontend Development",
    group: "technical",
    description: "Type-safe full-stack architectures & API contracts",
    level: 88,
    icon: "Code2",
    color: "text-blue-400",
    order: 2,
    published: true,
  },
  {
    name: "React.js",
    category: "Frontend Development",
    group: "technical",
    description: "Component architecture, hooks, state & interactive UI",
    level: 93,
    icon: "Code2",
    color: "text-blue-400",
    order: 3,
    published: true,
  },
  {
    name: "Next.js",
    category: "Frontend Development",
    group: "technical",
    description: "SSR, App Router, SEO optimization & full-stack routes",
    level: 86,
    icon: "Code2",
    color: "text-blue-400",
    order: 4,
    published: true,
  },
  {
    name: "Tailwind CSS",
    category: "Frontend Development",
    group: "technical",
    description: "Design systems, dark/light themes & responsive layouts",
    level: 94,
    icon: "Layout",
    color: "text-blue-400",
    order: 5,
    published: true,
  },
  {
    name: "HTML5",
    category: "Frontend Development",
    group: "technical",
    description: "Semantic accessible markup & web standards",
    level: 95,
    icon: "Code2",
    color: "text-blue-400",
    order: 6,
    published: true,
  },
  {
    name: "CSS3",
    category: "Frontend Development",
    group: "technical",
    description: "Modern layouts, Grid, Flexbox & hardware-accelerated motion",
    level: 92,
    icon: "Code2",
    color: "text-blue-400",
    order: 7,
    published: true,
  },
  {
    name: "Node.js",
    category: "Backend & Databases",
    group: "technical",
    description: "Scalable server runtime, auth & service orchestration",
    level: 90,
    icon: "Database",
    color: "text-emerald-400",
    order: 8,
    published: true,
  },
  {
    name: "Express.js",
    category: "Backend & Databases",
    group: "technical",
    description: "Modular MVC REST APIs, middleware & RBAC security",
    level: 91,
    icon: "Database",
    color: "text-emerald-400",
    order: 9,
    published: true,
  },
  {
    name: "MongoDB",
    category: "Backend & Databases",
    group: "technical",
    description: "Document modeling, indexing & Mongoose aggregations",
    level: 89,
    icon: "Database",
    color: "text-emerald-400",
    order: 10,
    published: true,
  },
  {
    name: "PostgreSQL",
    category: "Backend & Databases",
    group: "technical",
    description: "Relational schema design, joins & transactional integrity",
    level: 84,
    icon: "Database",
    color: "text-emerald-400",
    order: 11,
    published: true,
  },
  {
    name: "Prisma",
    category: "Backend & Databases",
    group: "technical",
    description: "Type-safe ORM migrations & structured query builders",
    level: 83,
    icon: "Database",
    color: "text-emerald-400",
    order: 12,
    published: true,
  },
  {
    name: "REST API",
    category: "Backend & Databases",
    group: "technical",
    description: "Resource modeling, Zod validation & secure API design",
    level: 92,
    icon: "Database",
    color: "text-emerald-400",
    order: 13,
    published: true,
  },
  {
    name: "Git & GitHub",
    category: "Cloud, DevOps & Tools",
    group: "technical",
    description: "Version control, branching workflows & code review",
    level: 91,
    icon: "Cloud",
    color: "text-orange-400",
    order: 14,
    published: true,
  },
  {
    name: "Figma",
    category: "UI/UX & Product Craft",
    group: "technical",
    description: "Wireframing, component specs & developer handoff",
    level: 82,
    icon: "Layout",
    color: "text-purple-400",
    order: 15,
    published: true,
  },
  {
    name: "Responsive Design",
    category: "UI/UX & Product Craft",
    group: "technical",
    description: "Seamless multi-device breakpoints from 320px to 4K",
    level: 93,
    icon: "Layout",
    color: "text-purple-400",
    order: 16,
    published: true,
  },
  {
    name: "Redux",
    category: "Cloud, DevOps & Tools",
    group: "technical",
    description: "Predictable client state & async store workflows",
    level: 84,
    icon: "Cpu",
    color: "text-pink-400",
    order: 17,
    published: true,
  },
  {
    name: "Firebase",
    category: "Cloud, DevOps & Tools",
    group: "technical",
    description: "Authentication, hosting & real-time cloud integrations",
    level: 85,
    icon: "Cloud",
    color: "text-orange-400",
    order: 18,
    published: true,
  },
  {
    name: "Vercel",
    category: "Cloud, DevOps & Tools",
    group: "technical",
    description: "Production frontend & serverless edge deployments",
    level: 89,
    icon: "Cloud",
    color: "text-orange-400",
    order: 19,
    published: true,
  },
  {
    name: "Vite",
    category: "Cloud, DevOps & Tools",
    group: "technical",
    description: "Fast module bundling & modern frontend tooling",
    level: 91,
    icon: "Cpu",
    color: "text-pink-400",
    order: 20,
    published: true,
  },
  // Business & Management Skills
  {
    name: "Business Development",
    category: "Business Growth & Strategy",
    group: "business",
    description: "Pipeline building, opportunity discovery & partnership growth",
    level: 92,
    icon: "TrendingUp",
    color: "text-amber-400",
    order: 21,
    published: true,
  },
  {
    name: "Strategic Planning",
    category: "Business Growth & Strategy",
    group: "business",
    description: "Aligning digital roadmaps with measurable business milestones",
    level: 90,
    icon: "Target",
    color: "text-amber-400",
    order: 22,
    published: true,
  },
  {
    name: "Client Communication",
    category: "Client & Delivery Management",
    group: "business",
    description: "Clear technical-to-executive communication with international clients",
    level: 94,
    icon: "MessageSquare",
    color: "text-indigo-400",
    order: 23,
    published: true,
  },
  {
    name: "Requirement Analysis",
    category: "Client & Delivery Management",
    group: "business",
    description: "Translating stakeholder needs into actionable technical specs",
    level: 91,
    icon: "FileCheck",
    color: "text-indigo-400",
    order: 24,
    published: true,
  },
  {
    name: "Project Coordination",
    category: "Client & Delivery Management",
    group: "business",
    description: "Synchronizing engineering sprints, scopes & timely delivery",
    level: 90,
    icon: "Layers",
    color: "text-indigo-400",
    order: 25,
    published: true,
  },
  {
    name: "Lead Generation",
    category: "Business Growth & Strategy",
    group: "business",
    description: "Prospect research, outreach strategy & qualified opportunity sourcing",
    level: 89,
    icon: "Briefcase",
    color: "text-amber-400",
    order: 26,
    published: true,
  },
  {
    name: "Digital Business Strategy",
    category: "Business Growth & Strategy",
    group: "business",
    description: "Workflow automation, SaaS positioning & digital transformation",
    level: 91,
    icon: "Lightbulb",
    color: "text-amber-400",
    order: 27,
    published: true,
  },
  {
    name: "Client Relationship Management",
    category: "Client & Delivery Management",
    group: "business",
    description: "Long-term account retention, trust building & post-launch support",
    level: 93,
    icon: "Handshake",
    color: "text-indigo-400",
    order: 28,
    published: true,
  },
];

export const SEED_EXPERIENCES = [
  {
    title: "Business Development Manager",
    company: "DARKVENCE",
    websiteUrl: "https://darkvence.com",
    employmentType: "Full-time",
    startDate: "",
    endDate: "",
    period: "",
    location: "",
    roleCategory: "business",
    description:
      "Business development, client relationships, opportunity identification, digital solutions, and growth strategy.",
    responsibilities: [],
    achievements: [],
    technologies: [],
    businessImpact: "",
    icon: "Briefcase",
    order: 1,
    published: true,
  },
  {
    title: "Business Development Executive",
    company: "Betopia_Group",
    websiteUrl: "",
    employmentType: "Full-time",
    startDate: "2024",
    endDate: "2026",
    period: "2024 - 2026",
    location: "Dhaka, Bangladesh",
    roleCategory: "hybrid",
    description:
      "Bridged client strategy and full-stack software delivery — managing international client communication, identifying digital business opportunities, scoping technical requirements, and coordinating engineering teams to deliver scalable solutions.",
    responsibilities: [
      "Managed international client communication, discovery calls, and structured project onboarding pipelines.",
      "Identified new digital product opportunities and prepared tailored technical and commercial proposals.",
      "Translated business requirements into clear scope documents and coordinated cross-functional engineering teams for on-time delivery.",
      "Maintained long-term client relationships to support account retention and digital growth initiatives.",
    ],
    achievements: [
      "Streamlined requirement handoffs between international stakeholders and software engineering teams.",
      "Supported end-to-end delivery across full-stack web platforms and business workflow tools.",
    ],
    technologies: ["React", "Next.js", "Node.js", "TypeScript", "MongoDB", "REST API"],
    businessImpact:
      "Strengthened client trust, accelerated requirement-to-delivery alignment, and expanded digital project opportunities with international partners.",
    icon: "Network",
    order: 2,
    published: true,
  },
];

export const SEED_EDUCATION = [
  {
    degree: "Secondary School Certificate (SSC)",
    school: "Barguna Technical School And College",
    period: "Completed",
    mascot: "SSC",
    achievements: ["GPA: 4.61", "Subject: Science"],
    order: 1,
    published: true,
  },
  {
    degree: "Diploma in Engineering",
    school: "Narsingdi Polytechnic Institute",
    period: "Completed",
    mascot: "DIP",
    achievements: ["CGPA: 3.46", "Subject: Computer"],
    order: 2,
    published: true,
  },
  {
    degree: "BSc in Computer Engineering",
    school: "Prime University",
    period: "2025 - 2029",
    mascot: "BSc",
    achievements: ["Started: 2025", "Expected Graduation: 2029"],
    order: 3,
    published: true,
  },
];

export const SEED_SERVICES = [
  {
    title: "Full-Stack Web & SaaS Engineering",
    description:
      "End-to-end web applications and business platforms engineered with React, Next.js, TypeScript, Node.js, MongoDB, and PostgreSQL.",
    icon: "Layers",
    features: [
      "Scalable MERN, Next.js & TypeScript architecture",
      "Authentication, RBAC & payment workflow integration",
      "Responsive UI/UX craft with measurable business usability",
    ],
    timeline: "2 - 6 weeks",
    published: true,
    order: 1,
  },
  {
    title: "Technical Consulting & Business Strategy",
    description:
      "Bridging business objectives and software execution — requirement analysis, solution scoping, workflow automation, and digital growth roadmaps.",
    icon: "Briefcase",
    features: [
      "Client discovery & structured requirement translation",
      "Scalable system scoping & milestone coordination",
      "Business process optimization through custom software",
    ],
    timeline: "1 - 3 weeks",
    published: true,
    order: 2,
  },
  {
    title: "Backend APIs & Interactive Frontend Craft",
    description:
      "High-reliability Express/TypeScript REST APIs paired with modern Tailwind, Framer Motion, and interactive Three.js interfaces.",
    icon: "Server",
    features: [
      "Strict Zod validation, JWT security & clean MVC structure",
      "MongoDB Atlas & PostgreSQL/Prisma data modeling",
      "Hardware-accelerated motion & dark/light WCAG AA themes",
    ],
    timeline: "1 - 4 weeks",
    published: true,
    order: 3,
  },
];

export const SEED_TESTIMONIALS = [
  {
    name: "Arif Rahman",
    role: "Product Lead",
    company: "Betopia Digital Solutions",
    quote:
      "Jahid consistently bridged client requirements and engineering delivery, helping our international team cut onboarding turnaround by 35%.",
    rating: 5,
    status: "approved",
    avatarUrl: "",
    order: 1,
  },
  {
    name: "Nadia Karim",
    role: "Founder",
    company: "JB Commerce Studio",
    quote:
      "Our full-stack booking platform launched ahead of schedule with clean API endpoints and zero post-release downtime.",
    rating: 5,
    status: "approved",
    avatarUrl: "",
    order: 2,
  },
  {
    name: "Tariq Mahmud",
    role: "Technical Coordinator",
    company: "Dhaka Web Collective",
    quote:
      "Strong grasp of Express, MongoDB, and React UI craft. His structured backend code made team handoffs effortless.",
    rating: 5,
    status: "approved",
    avatarUrl: "",
    order: 3,
  },
];

export const SEED_BLOG_CATEGORIES = [
  {
    name: "Study & Learning",
    slug: "study-and-learning",
    description: "Deep dives, book notes, certifications, and continuous skill mastery.",
    imageUrl: "",
    color: "#3b82f6",
    enabled: true,
    order: 1,
  },
  {
    name: "Fun & Lifestyle",
    slug: "fun-and-lifestyle",
    description: "Creative hobbies, desk setups, music, and balanced developer life.",
    imageUrl: "",
    color: "#ec4899",
    enabled: true,
    order: 2,
  },
  {
    name: "Travel & Tour",
    slug: "travel-and-tour",
    description: "Field vlogs, city explorations, and visual stories from the road.",
    imageUrl: "",
    color: "#10b981",
    enabled: true,
    order: 3,
  },
  {
    name: "Personal Life",
    slug: "personal-life",
    description: "Reflections, milestones, and behind-the-scenes personal updates.",
    imageUrl: "",
    color: "#f59e0b",
    enabled: true,
    order: 4,
  },
  {
    name: "Technology",
    slug: "technology",
    description: "Full-stack architecture, TypeScript, cloud systems, and 3D web craft.",
    imageUrl: "",
    color: "#6366f1",
    enabled: true,
    order: 5,
  },
  {
    name: "Business & Growth",
    slug: "business-and-growth",
    description: "Client strategy, digital transformation, and sustainable product growth.",
    imageUrl: "",
    color: "#06b6d4",
    enabled: true,
    order: 6,
  },
  {
    name: "Tutorials",
    slug: "tutorials",
    description: "Hands-on walkthroughs, code patterns, and practical video guides.",
    imageUrl: "",
    color: "#8b5cf6",
    enabled: true,
    order: 7,
  },
  {
    name: "Daily Moments",
    slug: "daily-moments",
    description: "Photo snapshots, quick wins, and everyday creative moments.",
    imageUrl: "",
    color: "#f43f5e",
    enabled: true,
    order: 8,
  },
];

export const SEED_BLOG_POSTS = [
  {
    title: "Designing Modular Express + TypeScript APIs with Zod and MongoDB",
    slug: "designing-modular-express-typescript-apis-zod-mongodb",
    contentType: "article",
    excerpt:
      "How MVC module separation, centralized error handling, and Zod validation keep Node.js backends maintainable at scale.",
    content:
      "Building a backend that scales cleanly requires strict boundaries between HTTP transport, business logic, and persistence.\n\n## Why Modular Boundaries Matter\n\nBy grouping each domain into controller, service, model, route, and validation modules, every endpoint stays predictable and easy to test.\n\n- Validation schemas reject malformed input before touching services.\n- Service layers encapsulate business rules and activity logs.\n- Consistent ApiResponse envelopes give frontend clients deterministic contracts.\n\nCombine Zod request schemas with Mongoose indexes so your API stays fast, type-safe, and resilient in production.",
    category: "Technology",
    tags: ["Node.js", "Express", "TypeScript", "MongoDB"],
    featuredImage: "",
    featured: true,
    order: 1,
    views: 42,
    seoTitle: "Modular Express + TypeScript APIs | Jahid Hossain",
    seoDescription:
      "Learn how to structure scalable Express.js and MongoDB backends using MVC modules and Zod validation.",
    status: "published",
    readTime: "4 min read",
    publishedAt: "2026-04-10T10:00:00.000Z",
  },
  {
    title: "Crafting Interactive 3D Hero Experiences with Three.js on the Web",
    slug: "crafting-interactive-3d-hero-experiences-threejs",
    contentType: "article",
    excerpt:
      "Practical techniques for PBR lighting, software-WebGL detection, and smooth pointer parallax without blocking mobile devices.",
    content:
      "Three.js enables tactile 3D storytelling directly in the browser without plugins.\n\n## Performance & Visual Balance\n\nUsing PMREM RoomEnvironment reflections, exponential damping for camera motion, and instanced particle fields keeps frame rates smooth across desktop and mobile viewports while respecting prefers-reduced-motion.\n\n> Great 3D interfaces should enhance clarity and never slow down the user's primary journey.",
    category: "Tutorials",
    tags: ["Three.js", "React", "WebGL", "Motion"],
    featuredImage: "",
    featured: false,
    order: 2,
    views: 28,
    seoTitle: "Interactive 3D Hero Scenes with Three.js | Jahid Hossain",
    seoDescription:
      "Techniques for building performant Three.js hero scenes with smooth damping and mobile fallbacks.",
    status: "published",
    readTime: "5 min read",
    publishedAt: "2026-05-02T10:00:00.000Z",
  },
];

export const SEED_SOCIAL_LINKS = [
  {
    platform: "GitHub",
    label: "GitHub",
    url: "https://github.com/jahid45780",
    icon: "Github",
    visible: true,
    order: 1,
  },
  {
    platform: "LinkedIn",
    label: "LinkedIn",
    url: "https://www.linkedin.com/in/md-jahid-91589a295",
    icon: "Linkedin",
    visible: true,
    order: 2,
  },
  {
    platform: "Facebook",
    label: "Facebook",
    url: "https://www.facebook.com/mdjahid.hossain.16547",
    icon: "Facebook",
    visible: true,
    order: 3,
  },
  {
    platform: "Email",
    label: "Email",
    url: "mailto:mdjahidhossain22233@gmail.com",
    icon: "Mail",
    visible: true,
    order: 4,
  },
];

export const SEED_RESUME = [
  {
    title: "MD Jahid Hossain — Full Stack Developer & Business Development Manager Resume",
    fileUrl: "/F_Resume_MD Jahid.pdf",
    fileName: "F_Resume_MD Jahid.pdf",
    isVisible: true,
    isActive: true,
    updatedAt: "2026-05-01T00:00:00.000Z",
  },
];

export const SEED_SITE_SETTINGS = [
  {
    key: "global",
    siteName: "Jahid Hossain",
    logoText: "Jahid Hossain",
    logoUrl: "",
    faviconUrl: "https://i.ibb.co.com/Zp51yZbS/Chat-GPT-Image-Mar-7-2026-11-44-40-PM.png",
    defaultTheme: "dark",
    accentColor: "#6366f1",
    fontDisplay: "Outfit",
    fontBody: "Plus Jakarta Sans",
    animationsEnabled: true,
    contactEmail: "mdjahidhossain22233@gmail.com",
    contactLocation: "Dhaka, Bangladesh",
    footerText: "Built by MD Jahid Hossain · Full Stack Developer & Business Development Manager",
    seoTitle: "MD Jahid Hossain — Full Stack Developer & Business Development Manager",
    seoDescription:
      "Portfolio of MD Jahid Hossain — Full Stack Developer and Business Development Manager combining MERN, Next.js, and TypeScript engineering with business growth strategy and client delivery.",
    ogImage: "",
    branding: {
      primaryTitle: "Full Stack Developer & Business Development Manager",
      tagline: "Building Scalable Digital Solutions. Driving Business Growth.",
      positioning:
        "A technology-driven professional combining full-stack development expertise with business development, strategic thinking, client relationship management, and digital growth.",
    },
    hero: {
      badgeText: "Full Stack Developer | Business Development Manager",
      greeting: "Hello",
      headingPrefix: "I'm",
      profileName: "MD Jahid",
      professionalTitle: "Full Stack Developer & Business Development Manager",
      headline: "Building Digital Experiences. Empowering Business Growth.",
      subtitle:
        "I'm MD Jahid, a Full Stack Developer and Business Development Manager passionate about transforming business ideas into scalable digital solutions. I combine technical expertise with strategic business thinking to build impactful products, develop client relationships, and create opportunities for sustainable growth.",
      animatedWords: [
        "Full Stack Developer",
        "Business Development Manager",
        "Digital Strategist",
        "MERN & TypeScript Engineer",
      ],
      roleIndicators: [
        "Full Stack Development",
        "Business Development",
        "Digital Strategy",
        "Client Relationship Management",
      ],
      availabilityText: "Open to Software Engineering & Business Growth Partnerships",
      isAvailable: true,
      primaryCtaLabel: "Explore My Work",
      primaryCtaUrl: "/projects",
      secondaryCtaLabel: "Let's Discuss a Project",
      secondaryCtaUrl: "/contact",
      profileImage: "https://i.ibb.co.com/ccjhnL0C/Whats-App-Image-2026-05-18-at-3-00-43-AM.jpg",
      enable3DHero: true,
      hero3DIntensity: 1,
      codeSnippet: `const professionalProfile = {
    name: 'MD Jahid Hossain',
    role: 'Full Stack Developer & Business Development Manager',
    technicalStack: [
        'React', 'Next.js', 'TypeScript', 'Node.js',
        'Express', 'MongoDB', 'PostgreSQL', 'Prisma',
    ],
    businessCapabilities: [
        'Business Development', 'Digital Strategy',
        'Requirement Analysis', 'Client Relations',
    ],
    yearsOfExperience: 4,
    mission: 'Transform business ideas into scalable digital growth'
};`,
    },
    about: {
      heading: "Where Full Stack Engineering Meets Business Strategy",
      biography:
        "I’m MD Jahid, a Full Stack Developer and Business Development Manager who bridges scalable software engineering with strategic business growth. Using React, Next.js, TypeScript, Node.js, Express, MongoDB, and PostgreSQL, I build production-ready web platforms designed around real commercial goals.",
      description:
        "Beyond writing clean, maintainable code, I collaborate closely with stakeholders and international clients to analyze requirements, identify high-value digital opportunities, coordinate project delivery, and build long-term partnerships that drive measurable results.",
      profileImage: "https://i.ibb.co.com/ccjhnL0C/Whats-App-Image-2026-05-18-at-3-00-43-AM.jpg",
      cvLabel: "Download Resume PDF",
      technicalExpertiseTitle: "Technical Expertise",
      technicalExpertise: [
        "Full Stack Web Development",
        "Backend Architecture",
        "API Development",
        "Database Management",
        "SaaS & Business Applications",
        "UI/UX Implementation",
      ],
      businessExpertiseTitle: "Business Development",
      businessExpertise: [
        "Business Growth Strategy",
        "Client Communication",
        "Lead Generation",
        "Business Opportunity Identification",
        "Project Planning",
        "Client Relationship Management",
      ],
      stats: [
        { label: "Projects Shipped", value: "13+" },
        { label: "Years Experience", value: "4+" },
        { label: "Core Technologies", value: "20+" },
        { label: "Client Satisfaction", value: "100%" },
      ],
      techBadges: [
        {
          name: "React",
          imageUrl: "https://i.ibb.co.com/FqsRXqh/3493567-520379-PJ0663-525.jpg",
        },
        {
          name: "TypeScript",
          imageUrl: "https://i.ibb.co.com/w6bTzJ4/6051733-61529.jpg",
        },
        {
          name: "MongoDB",
          imageUrl: "https://i.ibb.co.com/sVWvsZ4/22072203-6549945.jpg",
        },
        {
          name: "Node.js",
          imageUrl:
            "https://images.ctfassets.net/aq13lwl6616q/7cS8gBoWulxkWNWEm0FspJ/c7eb42dd82e27279307f8b9fc9b136fa/nodejs_cover_photo_smaller_size.png",
        },
      ],
    },
    strategyHighlights: {
      enabled: true,
      kicker: "Strategic Value",
      heading: "Technology Meets Business Strategy",
      subtitle:
        "How full-stack engineering discipline and business development leadership work together to turn ambitious ideas into sustainable digital growth.",
      items: [
        {
          id: "sh-1",
          title: "Turning Business Ideas into Digital Products",
          description:
            "Translating early-stage concepts and commercial objectives into structured roadmaps, MVPs, and production web applications.",
          outcome: "Faster Idea-to-Launch",
          icon: "Lightbulb",
          enabled: true,
          order: 1,
        },
        {
          id: "sh-2",
          title: "Understanding Client Requirements Clearly",
          description:
            "Conducting structured discovery conversations that eliminate ambiguity between non-technical stakeholders and engineering execution.",
          outcome: "Zero Scope Guesswork",
          icon: "MessageSquare",
          enabled: true,
          order: 2,
        },
        {
          id: "sh-3",
          title: "Planning Scalable Digital Solutions",
          description:
            "Selecting durable full-stack architectures across React, Next.js, Node.js, MongoDB, and PostgreSQL built for long-term reliability.",
          outcome: "Built to Scale",
          icon: "Layers",
          enabled: true,
          order: 3,
        },
        {
          id: "sh-4",
          title: "Improving Business Workflows with Technology",
          description:
            "Replacing manual bottlenecks with custom dashboards, automated APIs, and streamlined operational portals.",
          outcome: "Operational Efficiency",
          icon: "Workflow",
          enabled: true,
          order: 4,
        },
        {
          id: "sh-5",
          title: "Supporting Digital Transformation",
          description:
            "Guiding teams and growing organizations from traditional processes to modern, measurable digital operations.",
          outcome: "Sustainable Growth",
          icon: "TrendingUp",
          enabled: true,
          order: 5,
        },
        {
          id: "sh-6",
          title: "Building Long-Term Business Relationships",
          description:
            "Partnering transparently beyond initial launch through proactive communication, strategic iteration, and reliable support.",
          outcome: "Trusted Partnerships",
          icon: "Handshake",
          enabled: true,
          order: 6,
        },
      ],
    },
    contact: {
      kicker: "Start a Conversation",
      heading: "Have a Business Idea or a Project in Mind?",
      description:
        "Whether you need a scalable full-stack web application, technical leadership, or strategic business development support, I'd love to hear your goals and explore how we can work together.",
      ctaText: "Let's Build Something Valuable Together.",
      submitLabel: "Send Message",
    },
    sections: {
      hero: { visible: true, showOnDesktop: true, showOnMobile: true },
      about: { visible: true, showOnDesktop: true, showOnMobile: true },
      strategyHighlights: { visible: true, showOnDesktop: true, showOnMobile: true },
      featuredProjects: { visible: true, showOnDesktop: true, showOnMobile: true },
      services: { visible: true, showOnDesktop: true, showOnMobile: true },
      testimonials: { visible: true, showOnDesktop: true, showOnMobile: true },
      latestBlog: { visible: true, showOnDesktop: true, showOnMobile: true },
    },
    footer: {
      isVisible: true,
      showAdminPortalLink: true,
      adminPortalLabel: "Admin Portal",
      adminPortalPosition: "right",
    },
    company: {
      enabled: true,
      companyName: "DARKVENCE",
      websiteUrl: "https://darkvence.com",
      jobTitle: "Business Development Manager",
      description:
        "Working at the intersection of technology and business growth, helping connect digital solutions with business opportunities through strategic planning, client communication, and technology-driven solutions.",
      linkLabel: "Visit Company Website",
      employmentDates: "",
      showInAbout: true,
      showInExperience: true,
      showInFooter: true,
    },
    spacing: {
      desktopPaddingY: 72,
      tabletPaddingY: 56,
      mobilePaddingY: 40,
      sectionTopPadding: 72,
      sectionBottomPadding: 72,
    },
  },
];

export const SEED_ANALYTICS = [
  {
    date: "2026-07",
    views: 420,
    uniqueVisitors: 310,
    topRoute: "/",
  },
  {
    date: "2026-08",
    views: 580,
    uniqueVisitors: 410,
    topRoute: "/projects",
  },
  {
    date: "2026-09",
    views: 690,
    uniqueVisitors: 495,
    topRoute: "/",
  },
  {
    date: "2026-10",
    views: 840,
    uniqueVisitors: 610,
    topRoute: "/projects",
  },
  {
    date: "2026-11",
    views: 960,
    uniqueVisitors: 705,
    topRoute: "/skills",
  },
  {
    date: "2026-12",
    views: 1180,
    uniqueVisitors: 860,
    topRoute: "/",
  },
];
