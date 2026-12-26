/* ==================================================================
   YOUR WEBSITE'S CONTENT: this is the only file you need to edit.

   Rules of thumb
   - Text goes inside "double quotes", with a comma after each item.
   - For a link inside a sentence, write [the words](https://the-link.com)
   - These fill themselves in, anywhere in your text:
       {countries}   how many countries are listed below
       {states}      how many states are listed below
       {examsPassed} {examsTotal}   counted from the exam list
       {fcasStatus}  "one exam away from FCAS", "now an FCAS", ...
       {name} {credentials}
   - When you're done:  sh tools/prepare.sh   (finds mistakes, see README)
================================================================== */
window.SITE = {

  /* ---------- 1. THE BASICS (top of the page) ---------- */
  name: "Udit Patel",
  greeting: "hello, world. i'm",
  role: "Product Actuary @ Guy Carpenter",

  // The badges under your name. The FCAS flag on the exam track also turns
  // on by itself once FCAS is listed here. When that day comes, add:
  //   { short: "FCAS", full: "Fellow of the Casualty Actuarial Society" },
  credentials: [
    { short: "ACAS", full: "Associate of the Casualty Actuarial Society" },
    { short: "MAAA", full: "Member of the American Academy of Actuaries" }
  ],

  // The line that types itself out.
  tagline: [
    "pricing risk",
    "writing C#",
    "connecting actuarial tools to AI",
    "chasing passport stamps",
    "eating pizza (research purposes)"
  ],

  email: "pateludit87@gmail.com",

  // Icons available: linkedin, github, instagram, link (for anything else).
  // The email icon is added for you.
  links: [
    { label: "LinkedIn",  icon: "linkedin",  url: "https://www.linkedin.com/in/pateludit87/" },
    { label: "GitHub",    icon: "github",    url: "https://github.com/uap87" },
    { label: "Instagram", icon: "instagram", url: "https://www.instagram.com/pateludit87/" }
  ],

  // Leave "" to hide. The photo shows in About, the PDF adds a download button.
  // (Take your phone number and address off the PDF first!)
  photo: "",       // e.g. "images/me.jpg"
  resumePdf: "",   // e.g. "assets/Udit_Patel_Resume.pdf"

  // Browser tab, Google results, and the preview when someone shares your link.
  page: {
    title: "{name}, {credentials} · Actuary & Coder",
    description: "Udit Patel: product actuary who writes code, builds pricing tools, and collects passport stamps.",
    shareText: "Actuary who writes code. Coder who prices risk. Traveler in between."
  },


  /* ---------- 2. SECTIONS (order, titles, on/off) ----------
     - Reorder: move a line up or down. Numbers and the menu follow along.
     - Hide: change show to false.
     - Add your own: copy one of these in, above or below any line.

       A plain text section:
         { type: "text", id: "now", title: "Now", menu: "now", show: true,
           paragraphs: ["Studying for Exam 9."], bullets: [{ icon: "📚", text: "Reading ..." }] },

       A section of cards, e.g. projects:
         { type: "cards", id: "projects", title: "Projects", menu: "projects", show: true,
           cards: [{ title: "My tool", text: "What it does.", url: "https://...", tags: ["C#"] }] },
  ------------------------------------------------------------- */
  sections: [
    { type: "about",   title: "About",        menu: "about",   show: true },
    { type: "resume",  title: "Resume",       menu: "resume",  show: true },
    { type: "fcas",    title: "Road to FCAS", menu: "fcas",    show: true },
    { type: "risk",    title: "Price this risk", menu: "risk", show: true },
    { type: "travel",  title: "Travel log",   menu: "travel",  show: true },
    { type: "contact", title: "Say hi",       menu: "contact", show: true }
  ],


  /* ---------- 3. ABOUT ---------- */
  about: {
    intro: "I'm an actuary who ended up on the software side of the house.",
    paragraphs: [
      "I started out pricing reinsurance programs at [Guy Carpenter](https://www.guycarp.com). Now I help build the software that does the pricing. I write C# for our global pricing platform, look for ways to make the models run faster, and connect our actuarial tools to an AI assistant so people can use them just by asking.",
      "I studied math and computer science at [NYU](https://www.nyu.edu), earned my ACAS, and I'm {fcasStatus}.",
      "Outside work, I help lead regional youth events with [BAPS](https://www.baps.org), travel as much as I can, and cheer far too loudly for Philly sports."
    ],
    facts: [
      { icon: "✈️", text: "{countries} countries, {states} states, and counting" },
      { icon: "🍕", text: "Best pizza ever: [L'antica Pizzeria da Michele](https://www.damichele.net/), Naples" },
      { icon: "🪂", text: "Skydived over Las Vegas, Miami and Switzerland. Jump #4 is pending." },
      { icon: "🦅", text: "Philly sports, always. [#FlyEaglesFly](https://www.philadelphiaeagles.com)" },
      { icon: "🕸️", text: "Favorite heroes: Spider-Man & the Flash" },
      { icon: "🏃", text: "Former varsity track athlete" }
    ]
  },


  /* ---------- 4. RESUME (newest first) ---------- */
  experience: [
    {
      when: "May 2024 — Present",
      org: "Guy Carpenter",
      url: "https://www.guycarp.com",
      title: "Product Actuary, AVP",
      where: "Remote",
      tags: ["C#", "FluentValidation", "AI tools", "Pricing systems"],
      points: [
        "Build and debug a global reinsurance pricing tool in C#, with FluentValidation guarding data integrity.",
        "Connect actuarial tools to an in-house AI chatbot, so it can run real calculations for users.",
        "Research actuarial methods and algorithms to cut model run-times.",
        "Translate between developers and actuaries: pricing needs in, feature specs out.",
        "Lead national and global training so regional teams adopt the standard modeling tools."
      ]
    },
    {
      when: "Feb 2021 — May 2024",
      org: "Guy Carpenter",
      url: "https://www.guycarp.com",
      title: "Reinsurance Actuary, AVP",
      where: "Philadelphia, PA",
      tags: ["Reinsurance", "PowerBI", "Modeling"],
      points: [
        "Modeled reinsurance program costs and structures and presented findings to brokers, clients and reinsurers during renewals and RFPs.",
        "Ran training sessions, peer reviews and capability presentations for clients, leadership and new hires.",
        "Built tools, templates and a PowerBI dashboard for trend insights and peer comparisons."
      ]
    },
    {
      when: "Graduated Jan 2021",
      org: "New York University",
      url: "https://www.nyu.edu",
      title: "B.A. Mathematics & Computer Science",
      where: "New York, NY",
      tags: ["Courant Institute", "Dean's List"],
      points: [
        "Courant Institute of Mathematical Sciences, Dean's List every semester.",
        "Studied abroad in London, Fall 2019."
      ]
    },
    {
      when: "2013 — Present",
      org: "BAPS",
      url: "https://www.baps.org",
      title: "Regional Core Team Lead · Teacher · Event Planner",
      where: "North America",
      tags: ["Leadership", "Events", "Teaching"],
      points: [
        "Write presentation syllabi used three times a year in 100+ centers across North America.",
        "Help run a 6-day annual convention for 6,000+ young adults.",
        "Organize regional events for 450+ youths, from roadmap meetings to basketball tournaments."
      ]
    }
  ],

  skills: {
    "Daily drivers": ["C#", "Python", "SQL", "Java", "C / C++", "VBA", "PowerBI", "Hive / Impala", "Git", "LaTeX", "Alteryx"],
    "Also speak": ["HTML / CSS", "R", "MATLAB", "PHP", "Assembly"]
  },


  /* ---------- 5. EXAMS ----------
     status: "passed", "sitting" (test day is coming), "awaiting" (waiting
     for the result) or "upcoming". Counts and wording update themselves.
     course: true puts a non-exam requirement (VEE, DISC...) in the small
     row under the track, and leaves it out of the exam count. */
  exams: [
    { name: "Exam P",                       status: "passed",   date: "May 2019" },
    { name: "Exam FM",                      status: "passed",   date: "Aug 2019" },
    { name: "Exam IFM",                     status: "passed",   date: "Oct 2020" },
    { name: "MAS-I",                        status: "passed",   date: "May 2021" },
    { name: "VEE-Economics",                status: "passed",   date: "May 2021",   course: true },
    { name: "MAS-II",                       status: "passed",   date: "May 2022" },
    { name: "Exam 5",                       status: "passed",   date: "Oct 2022" },
    { name: "VEE-Finance",                  status: "passed",   date: "Nov 2022",   course: true },
    { name: "Course on Professionalism",    status: "passed",   date: "Aug 2023",   course: true },
    { name: "DISC RM",                      status: "passed",   date: "Sep 2023",   course: true },
    { name: "DISC IA",                      status: "passed",   date: "Dec 2023",   course: true },
    { name: "Exam 6",                       status: "passed",   date: "Apr 2024",   milestone: "ACAS" },
    { name: "Exam 7",                       status: "passed",   date: "Apr 2026" },
    { name: "Exam 8",                       status: "passed",   date: "Oct 2026" },
    { name: "Exam 9",                       status: "upcoming", date: "Apr 2027",   milestone: "FCAS" }
  ],


  /* ---------- 6. TRAVEL ----------
     Just add the name. The map, flight path, flag, stamps and every count
     follow. Tiny countries (like Singapore) get a pin but no colored shape. */
  home: { name: "Philadelphia", country: "United States", lon: -75.17, lat: 39.95 },

  countries: [
    "United States", "United Kingdom", "France", "Italy", "Spain",
    "Netherlands", "Austria", "India", "Indonesia", "Switzerland",
    "Canada", "Iceland", "South Africa", "Thailand", "Belgium"
  ],

  states: [
    "Alabama", "Arizona", "California", "Colorado", "Delaware", "Florida",
    "Georgia", "Hawaii", "Illinois", "Indiana", "Maryland", "Massachusetts",
    "Michigan", "Minnesota", "Nevada", "New Hampshire", "New Jersey", "New York",
    "North Carolina", "Pennsylvania", "South Carolina", "Tennessee", "Texas", "Utah",
    "Vermont", "Virginia", "Washington", "West Virginia", "Wisconsin"
  ],


  /* ---------- 7. CONTACT ---------- */
  contact: {
    text: "Want to talk actuarial tech or travel plans, or argue about pizza? My inbox is open."
  },


  // The intro to the "Price this risk" game. The deals are at the top of risk.js.
  riskGame: {
    intro: "I started my career pricing deals a bit like these, minus the pizza ovens. Now you try. You're the reinsurer: name a price, then see if you survive 1,000 years. Too low and you go broke. Too high and the client walks."
  },


  /* ---------- 8. COLORS & BACKGROUND ---------- */
  look: {
    background: "#07090c",
    accent: "#5eead4",         // buttons, links, highlights
    accent2: "#f5b041",        // flight paths, "pending" labels
    particleColor: "#ffffff",
    particleSpeed: 1,          // 0.5 = calmer, 2 = faster
    particleAmount: 1          // 0.5 = half as many, 2 = twice as many
  },


  /* ---------- 9. HIDDEN FEATURES ---------- */
  // Change any of these to false to switch it off. The counter adjusts.
  secrets: {
    pizza: true,
    skydive: true,
    eagles: true,
    spidey: true,      // Spider-Man theme
    thwip: true,       // web-shooters (needs spidey)
    flash: true,
    passport: true,
    console: true      // the message in the browser's developer tools
  },

  // Files people can open in the terminal with "cat". One "line" per row; add
  // your own the same way. A name starting with a dot only shows in "ls -a".
  terminalFiles: {
    "about.txt": [
      "Actuary by training, developer by habit.",
      "I build reinsurance pricing software in C# at Guy Carpenter,",
      "and connect actuarial tools to an AI assistant.",
      "NYU Math + CS. {credentials}. I'm {fcasStatus}."
    ],
    "pizza.txt": [
      "🍕 pizza rankings (peer-reviewed, sample size: large)",
      "  1. L'Antica Pizzeria da Michele, Naples, Italy   ★★★★★",
      "  2. ...everything else is fighting for 2nd"
    ],
    ".plan": [
      "{examChecklist}",
      "[ ] 20 countries",
      "[ ] skydive #4",
      "[ ] all 50 states"
    ]
  }
};
