// Every word on the site lives here. Approved copy, 2026-12-11.

export const person = {
  first: 'Prajwal',
  last: 'Rai',
  title: 'Full-Stack MERN & IoT Engineer',
  email: 'raihangrim064@gmail.com',
  phone: '+977 9742565463',
  phoneHref: 'tel:+9779742565463',
  city: 'Itahari, Nepal',
  timezone: 'Asia/Kathmandu',
  cv: '/cv/Prajwal_Rai_CV.pdf',
  github: 'prajwal0150',
};

export const links = [
  { label: 'GitHub', href: 'https://github.com/prajwal0150', handle: 'prajwal0150', hero: true },
  { label: 'LinkedIn', href: 'https://linkedin.com/in/prajwal-rai17975a3b3', handle: 'prajwal-rai', hero: true },
  { label: 'Instagram', href: 'https://instagram.com/prajwalrai724', handle: '@prajwalrai724', hero: false },
  { label: 'Facebook', href: 'https://facebook.com/prajwal.raee.12', handle: 'prajwal.raee.12', hero: false },
];

export const hero = {
  intro:
    'I build full-stack web apps and the hardware that talks to them. Schema, API, interface, and the Arduino on the desk, wired up and shipped without the drama.',
  cta: "See what I've shipped",
  orb: "Let's talk",
};

export const about = {
  statement:
    "I'm Prajwal. I like turning a rough idea into a working app by the end of the week, database to button.",
  paragraphs: [
    "Most of my work is MERN: MongoDB schemas, Express and Node APIs, React front ends styled with Tailwind. I start from the data, because a clean schema makes everything after it easier, and I keep the stack boring so the product doesn't have to be.",
    'People bring me in when something needs to plug into something else: eSewa payments, role-based auth, real-time sockets, Cloudinary media. Away from the browser I build Arduino prototypes with sensors and servos, then give them a live dashboard.',
  ],
  sign: 'Speaks Nepali, English and Hindi.',
  photo: '/images/profile.jpeg',
  timeline: [
    { when: 'Previously', what: 'Hunchha Digital Agency', note: 'Built OfferHub, the deal discovery platform' },
    { when: '2023 to now', what: 'BSc (Hons) Computing', note: 'Itahari International College, final year' },
    { when: '2021 to 2023', what: '+2 Mass Communication', note: 'Alpha International Model College' },
  ],
};

export type BuildViz = 'platforms' | 'integrations' | 'prototypes' | 'hardware';

export const build: { title: string; viz: BuildViz; description: string }[] = [
  {
    title: 'Platforms',
    viz: 'platforms',
    description:
      'Full-stack MERN apps built from database schema and REST APIs to responsive UIs that hold up under real users.',
  },
  {
    title: 'Integrations',
    viz: 'integrations',
    description: 'Payment gateways, role-based auth, real-time sockets and cloud media, wired in so they just work.',
  },
  {
    title: 'Prototypes',
    viz: 'prototypes',
    description: 'Working MVPs in days, so you can test the idea with real people and ship what sticks.',
  },
  {
    title: 'Hardware',
    viz: 'hardware',
    description: 'Arduino, sensor and MQTT builds that push live readings from a physical device to a web dashboard.',
  },
];

export type Project = {
  name: string;
  tagline: string;
  description: string;
  stack: string[];
  image: string;
  address: string;
  live?: string;
  repo?: string;
  note?: string;
};

export const projects: Project[] = [
  {
    name: 'OMS',
    tagline: 'One console for a whole district organization.',
    description:
      'Members, events, attendance and publishing for a district organization, behind 8 roles and 67 permissions. Admins create every account, and every action lands in an audit log.',
    stack: ['TypeScript', 'React', 'Redux Toolkit', 'Express', 'MongoDB', 'JWT', 'Cloudinary', 'Vitest'],
    image: '/work/oms.webp',
    address: 'github.com/prajwal0150/OMS',
    repo: 'https://github.com/prajwal0150/OMS',
  },
  {
    name: 'OfferHub',
    tagline: 'Verified local deals, in one place.',
    description:
      'Built at Hunchha Digital Agency. Local merchants publish, update and track live offers from their own dashboard. Customers browse verified discounts without hunting across pages.',
    stack: ['MongoDB', 'Express', 'React', 'Node.js', 'JWT roles', 'Cloudinary'],
    image: '/work/offerhub.webp',
    address: 'offer-platform-frontend-beryl.vercel.app',
    live: 'https://offer-platform-frontend-beryl.vercel.app/',
    note: 'Client work',
  },
  {
    name: 'Library Management System',
    tagline: 'Issue, return and track every book.',
    description:
      "Librarians handle books, members and loans from one admin dashboard. They can see what's overdue at a glance, with no paper register.",
    stack: ['MongoDB', 'Express', 'React', 'Node.js'],
    image: '/work/library.webp',
    address: 'library-managmentsystem245.vercel.app',
    live: 'https://library-managmentsystem245.vercel.app',
    repo: 'https://github.com/prajwal0150/Library',
  },
  {
    name: 'Affiliate Marketing Nepal',
    tagline: 'Sell, promote, get paid in eSewa.',
    description:
      'An affiliate platform for the Nepali market. Sellers list products, promoters share short links, and commissions, subscriptions and payouts run through eSewa. Email campaigns are built in.',
    stack: ['React', 'Node.js', 'Express', 'MySQL', 'eSewa'],
    image: '/work/affiliate.webp',
    address: 'github.com/prajwal0150/Affiliate-Marketing-Nepal',
    repo: 'https://github.com/prajwal0150/Affiliate-Marketing-Nepal',
  },
];

export const sideQuests = [
  {
    name: 'SahakariNet',
    description: 'Cooperative savings, loans and members, moved off paper into a secure web app.',
    stack: 'Java · JSP · Servlet · MySQL',
    live: 'https://sahakari-net.onrender.com/',
    repo: 'https://github.com/prajwal0150/Sahakari_Net',
  },
  {
    name: 'Smart Car Parking',
    description: "Ultrasonic sensors find free slots, a servo opens the gate and an LCD shows what's left.",
    stack: 'Arduino · C++ · Ultrasonic · Servo',
  },
];

export const archive = {
  hidden: [
    'practice', 'CRUD-with-state', 'HRMS', 'hrmsProject', 'LMS', 'advance_programming-', 'pandas-numerical',
    'weCare-Beauty-shop-product-', 'portfolio', 'prajwal0150', 'SMS',
  ],
  featured: ['OMS', 'Library', 'Affiliate-Marketing-Nepal'],
};

export const bands = {
  a: ['MERN, end to end', 'Schema to screen', 'eSewa wired in', 'Arduino on the desk', 'Shipped on Vercel'],
  b: ['Made in Itahari', 'Real-time by default', 'Auth done right', 'Clean APIs', 'Hardware meets web'],
};

export type Ball = { label: string; icon?: string; tier: 1 | 2 | 3 };

export const stack = {
  heading: 'Ball knowledge.',
  balls: [
    { label: 'React', icon: 'react', tier: 1 },
    { label: 'Node.js', icon: 'nodedotjs', tier: 1 },
    { label: 'Express', icon: 'express', tier: 1 },
    { label: 'MongoDB', icon: 'mongodb', tier: 1 },
    { label: 'TypeScript', icon: 'typescript', tier: 1 },
    { label: 'JavaScript', icon: 'javascript', tier: 1 },
    { label: 'Tailwind CSS', icon: 'tailwindcss', tier: 1 },
    { label: 'Git', icon: 'git', tier: 1 },
    { label: 'Redux Toolkit', icon: 'redux', tier: 2 },
    { label: 'MySQL', icon: 'mysql', tier: 2 },
    { label: 'Socket.IO', icon: 'socketdotio', tier: 2 },
    { label: 'Cloudinary', icon: 'cloudinary', tier: 2 },
    { label: 'Vercel', icon: 'vercel', tier: 2 },
    { label: 'Render', icon: 'render', tier: 2 },
    { label: 'Postman', icon: 'postman', tier: 2 },
    { label: 'Arduino', icon: 'arduino', tier: 2 },
    { label: 'C++', icon: 'cplusplus', tier: 2 },
    { label: 'Java', icon: 'openjdk', tier: 2 },
    { label: 'Python', icon: 'python', tier: 2 },
    { label: 'Three.js', icon: 'threedotjs', tier: 2 },
    { label: 'GSAP', icon: 'greensock', tier: 2 },
    { label: 'Figma', icon: 'figma', tier: 2 },
    { label: 'Leaflet', icon: 'leaflet', tier: 2 },
    { label: 'JWT', tier: 3 },
    { label: 'REST', tier: 3 },
    { label: 'eSewa', tier: 3 },
    { label: 'MQTT', tier: 3 },
    { label: 'Zod', tier: 3 },
    { label: 'IoT', tier: 3 },
    { label: 'Payments', tier: 3 },
    { label: 'Maps', tier: 3 },
    { label: 'Canva', tier: 3 },
    { label: 'CapCut', tier: 3 },
    { label: 'Marketing', tier: 3 },
  ] as Ball[],
  groups: [
    { name: 'Frontend', items: 'React · TypeScript · Redux Toolkit · Tailwind CSS · Three.js · GSAP' },
    { name: 'Backend', items: 'Node.js · Express · REST · JWT · Socket.IO · Zod · Java Servlets' },
    { name: 'Integrations', items: 'Payment integration (eSewa) · Map integration (Leaflet) · Cloudinary media · Real-time sockets · Role-based auth' },
    { name: 'Data', items: 'MongoDB · Mongoose · MySQL · Cloudinary · Python · Pandas' },
    { name: 'Hardware', items: 'Arduino · C++ · Sensors · Servo control · MQTT' },
    { name: 'Design', items: 'Figma · Canva · UI/UX · Wireframing · Prototyping' },
    { name: 'Marketing', items: 'Digital marketing · Video editing (CapCut) · Canva graphics · Email campaigns' },
    { name: 'Ship', items: 'Git · GitHub · Postman · Vercel · Netlify · Render · Linux' },
  ],
};

export const process = [
  { title: 'Schema first', text: 'We agree what the data looks like. Get that right and the API and screens fall into place.' },
  { title: 'Clickable in days', text: 'A working build on a live URL early, so you react to the real thing, not a mockup.' },
  { title: 'Wire it up, ship it', text: 'Payments, auth and media plugged in, tested, and deployed to Vercel or Render.' },
];

export const contact = {
  lede: "Got an app idea, an integration that won't behave or a device that needs a dashboard? Send it over. I reply within a day.",
};
