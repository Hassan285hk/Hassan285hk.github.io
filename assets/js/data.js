/* ============================================================
   SITE CONTENT
   Edit everything in this file to update the portfolio's content.
   Nothing here touches markup — index.html just renders these arrays.
   ============================================================ */

// Your GitHub username — used to auto-pull repos + stats live.
const GITHUB_USERNAME = "Hassan285hk";

// Rotating hero roles (order = priority)
const ROLES = [
  "AI Engineer",
  "Flutter Developer",
  "Full-Stack Developer",
  "Graphic Designer",
];

// ---- SERVICES ("What I Do") ----------------------------------
// One card per role above. `stack` lists names from SKILLS below.
// `art`: "network" | "artwork" | null    `tab`: which Projects tab the link opens
const SERVICES = [
  {
    title: "AI & Machine Learning",
    icon: "brain",
    desc: "Machine-learning models taken from raw data to something you can use, with a focus on computer vision and deep learning.",
    stack: ["Python", "TensorFlow", "OpenCV"],
    art: "network",
    tab: "code",
  },
  {
    title: "Flutter Apps",
    icon: "smartphone",
    desc: "Cross-platform mobile apps, with Firebase handling sign-in and data.",
    stack: ["Flutter", "Firebase"],
    art: null,
    tab: "code",
  },
  {
    title: "Full-Stack Web",
    icon: "layers",
    desc: "Responsive web products, from the interface down to the database.",
    stack: ["React", "JavaScript", "SQL"],
    art: null,
    tab: "code",
  },
  {
    title: "Graphic Design",
    icon: "pen-tool",
    desc: "Brand identities, logos, posters and ad layouts with bold, high-impact composition.",
    stack: ["Illustrator", "Photoshop", "Canva"],
    art: "artwork",
    tab: "design",
  },
];

// ---- SKILLS -------------------------------------------------
// icon  = a name from assets/js/icons.js
// level = 0-100, shown as a 10-segment meter. Adjust to your real level.
// core  = highlighted in orange    wide = double-width key
const SKILLS = [
  { name: "Python", icon: "python", level: 85, group: "Code", core: true, wide: true },
  { name: "JavaScript", icon: "javascript", level: 88, group: "Code" },
  { name: "React", icon: "react", level: 80, group: "Code", core: true },
  { name: "Flutter", icon: "flutter", level: 82, group: "Code", core: true },
  { name: "C++", icon: "cplusplus", level: 78, group: "Code" },
  { name: "HTML5", icon: "html5", level: 95, group: "Code" },
  { name: "CSS3", icon: "css3", level: 90, group: "Code" },
  { name: "TensorFlow", icon: "tensorflow", level: 72, group: "AI & Data", core: true },
  { name: "OpenCV", icon: "opencv", level: 70, group: "AI & Data" },
  { name: "Machine Learning", icon: "scikitlearn", level: 74, group: "AI & Data" },
  { name: "Firebase", icon: "firebase", level: 75, group: "AI & Data" },
  { name: "Git & GitHub", icon: "git", level: 85, group: "Tools" },
  { name: "SQL", icon: "database", level: 76, group: "Tools" },
  { name: "Illustrator", icon: "adobeillustrator", level: 88, group: "Design", core: true },
  { name: "Photoshop", icon: "adobephotoshop", level: 90, group: "Design" },
  { name: "Canva", icon: "canva", level: 92, group: "Design" },
];

// ---- CODE PROJECTS ------------------------------------------
// Repos load live from GitHub. This list adds nicer titles, descriptions and
// cover art, keyed by the exact repo name. Any repo not listed still works:
// it uses its GitHub description and a generic cover.
//
// pin   = fixed position (1 and 2 get the large cards). The last slot always
//         goes to your most recently pushed repo that isn't pinned.
// cover = "sign" | "rover" | "signal" | "wallet" | "hash" | "chart" | "table" | "code"
const CODE_PROJECTS = {
  "Sign-Language-To-Text-Translator": {
    pin: 1,
    title: "Sign Language to Text",
    desc: "Real-time translator that reads American Sign Language hand signs from a webcam and turns them into text, using OpenCV segmentation and a convolutional neural network.",
    tags: ["Python", "TensorFlow", "OpenCV"],
    cover: "sign",
  },
  "Robotics-Monitoring-System": {
    pin: 2,
    title: "Robotics Monitoring System",
    desc: "ESP32 field-monitoring robot driven over Bluetooth, with a live ESP32-CAM video dashboard in the browser.",
    tags: ["ESP32", "ESP32-CAM", "Bluetooth"],
    cover: "rover",
  },
  "ehr-anomaly-detection-deep-learning": {
    pin: 3,
    title: "EHR Anomaly Detection",
    desc: "Research prototype that flags unusual patterns in electronic health records with LSTM autoencoders.",
    tags: ["TensorFlow", "LSTM", "Streamlit"],
    cover: "signal",
  },
  "betaspendsync": {
    pin: 4,
    title: "SpendSync Lite",
    desc: "Expense tracker and smart-wallet app with category charts and Firebase sign-in.",
    tags: ["Flutter", "Dart", "Firebase"],
    cover: "wallet",
  },
  "Global-AI-Job-Market-Salary-Trends-Dashboard": {
    pin: 5,
    title: "AI Job Market Dashboard",
    desc: "Power BI analysis of 15,000+ AI job listings across 50+ countries: salaries, roles, skills and remote work.",
    tags: ["Power BI", "Power Query", "Python"],
    cover: "chart",
  },
  "FIMS": {
    title: "File Integrity Monitor",
    desc: "Security tool that fingerprints folders with SHA-256, detects modified, new, deleted and renamed files, and exports audit reports.",
    tags: ["Python", "Flask", "SQLite"],
    cover: "hash",
  },
  "Dynamic-Data-Management-Web-Portal": {
    title: "Data Management Portal",
    desc: "PHP and MySQL web app with secure sign-in, dashboards, live counts and modular unit management.",
    tags: ["PHP", "MySQL", "HTML/CSS"],
    cover: "table",
  },
};

// Repos never shown in the grid (this site itself).
const HIDDEN_REPOS = ["Hassan285hk.github.io"];

// ---- FEATURED DESIGN WORK ------------------------------------
// format: "poster" (portrait, shown large) or "logo" (square, shown compact)
const DESIGN_PROJECTS = [
  {
    title: "National Sports Logo",
    format: "logo",
    desc: "High-impact typography and visual layout for a national sports brand identity.",
    img: "sports-game-logo-260nw-698317408.webp",
    tags: ["Branding", "Logo Design"],
  },
  {
    title: "Event Promotion Poster",
    format: "logo",
    desc: "High-impact typography and visual layout designed for a delivery brand launch event.",
    img: "assets/img/delivery.webp",
    tags: ["Poster", "Typography"],
  },
  {
    title: "Nike Ad Concept",
    format: "poster",
    desc: "Modern advertisement layout for Nike footwear with bold, high-impact composition.",
    img: "assets/img/nike-ad.webp",
    tags: ["Advertising", "Layout"],
  },
  {
    title: "Watch Ad Campaign",
    format: "poster",
    desc: "Modern geometric advertisement and branding guide for a watch product line.",
    img: "assets/img/watch-ad.webp",
    tags: ["Branding", "Advertising"],
  },
  {
    title: "Architect Studio Logo",
    format: "logo",
    desc: "Black minimalist logo design for an architecture studio, built for versatility across media.",
    img: "assets/img/bakers-kitchen.webp",
    tags: ["Logo Design", "Minimalism"],
  },
  {
    title: "Aura — Dark Mode UI",
    format: "poster",
    desc: "Dark mode interface design mock-up exploring glass surfaces and ambient gradients.",
    img: "assets/img/black-aura.webp",
    tags: ["UI/UX", "Dark Mode"],
  },
];

// ---- EXPERIENCE & EDUCATION TIMELINE --------------------------
// type: "work" shows as Experience, anything else as Education.
const TIMELINE = [
  {
    year: "2026",
    title: "Junior Graphic Designer",
    org: "MK Furnitures & Studio",
    type: "work",
    desc: "Developed creative designs for social media, advertisements, and print materials, ensuring high-quality visuals and timely project delivery.",
  },
  {
    year: "2025",
    title: "Freelance Graphic & Frontend Work",
    org: "Self-employed",
    type: "work",
    desc: "Designed brand identities, posters and ad layouts while building responsive front-end interfaces.",
  },
  {
    year: "2023",
    title: "Bachelor of Science in Computer Science",
    org: "Lahore Garrison University",
    type: "BSCS",
    desc: "AI, Data Structures, Software Engineering",
  },
];

// ---- CERTIFICATES (sample — replace with your real ones) -------
const CERTIFICATES = [
  {
    title: "Flutter App Development",
    icon: "smartphone",
    issuer: "Udemy",
    date: "2026",
    img: null, // add an image path once you have the certificate file
  },
  {
    title: "Python for AI",
    icon: "brain",
    issuer: "DeepEmbed Labs",
    date: "2025",
    img: null,
  },
  {
    title: "Graphic Design",
    icon: "pen-tool",
    issuer: "Brain Group of Colleges",
    date: "2024",
    img: null,
  },
];

// ---- STATS (animated counters in About) -------------------------
const STATS = [
  { label: "Design Projects", value: 6 },
  { label: "Core Technologies", value: 16 },
  { label: "Years Learning & Building", value: 3 },
  { label: "Cups of Coffee", value: 240 },
];

// ---- CONTACT / SOCIAL --------------------------------------------
const CONTACT = {
  email: "hassankashif1459@gmail.com",
  phone: "+923214392271",
  whatsapp: "https://wa.me/923214392271",
  linkedin: "https://www.linkedin.com/in/hassan-kashif-03705a348/",
  github: "https://github.com/Hassan285hk",
  // Add resume.pdf to the repo root, then set this to "./resume.pdf" and
  // Resume buttons appear in the hero and command palette.
  resume: "",
  // Replace with your own Formspree endpoint: https://formspree.io/
  // Until then, the form opens the visitor's email app with the message filled in.
  formEndpoint: "https://formspree.io/f/YOUR_FORM_ID",
};
