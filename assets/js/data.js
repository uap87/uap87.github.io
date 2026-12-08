/* ------------------------------------------------------------------
   SITE CONTENT — edit this file to update the site.
   Everything (resume, exams, travel map, terminal) reads from here.
------------------------------------------------------------------- */
window.SITE = {
  name: "Udit Patel",
  creds: "ACAS, MAAA",
  role: "Product Actuary @ Guy Carpenter",
  tagline: [
    "pricing risk",
    "writing C#",
    "building actuarial tools for AI agents",
    "chasing passport stamps",
    "eating pizza (research purposes)"
  ],

  // Optional: path to a photo, e.g. "images/me.jpg". Leave "" to hide the slot.
  photo: "",

  // Optional: path to a public resume PDF, e.g. "assets/Udit_Patel_Resume.pdf".
  // Leave "" to hide the download button. (Strip phone/address before publishing!)
  resumePdf: "",

  links: {
    linkedin: "https://www.linkedin.com/in/pateludit87/",
    github: "https://github.com/uap87",
    instagram: "https://www.instagram.com/pateludit87/",
    email: "pateludit87@gmail.com"
  },

  experience: [
    {
      when: "May 2024 — Present",
      org: "Guy Carpenter",
      url: "https://www.guycarp.com",
      title: "Product Actuary, AVP",
      where: "Remote",
      tags: ["C#", "FluentValidation", "MCP", "Pricing systems"],
      points: [
        "Build and debug a global reinsurance pricing tool in C#, with FluentValidation guarding data integrity.",
        "Architect backend actuarial code that plugs into the Model Context Protocol (MCP), so AI agents in a proprietary chatbot can run real actuarial tools.",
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

  // status: "passed" | "sitting" | "awaiting" | "upcoming"
  // When a result is out, change that exam's status to "passed".
  // After Exam 9, also set fcas: true below. The site does the rest.
  exams: [
    { name: "Exam P",      status: "passed",   date: "May 2019" },
    { name: "Exam FM",     status: "passed",   date: "Aug 2019" },
    { name: "Exam IFM",    status: "passed",   date: "Nov 2020" },
    { name: "MAS-I",       status: "passed",   date: "May 2021" },
    { name: "MAS-II",      status: "passed",   date: "May 2022" },
    { name: "Exam 5",      status: "passed",   date: "Oct 2022" },
    { name: "Exam 6",      status: "passed",   date: "May 2024", milestone: "ACAS" },
    { name: "Exam 7",      status: "passed",   date: "Apr 2026" },
    { name: "Exam 8",      status: "awaiting", date: "Oct 2026" },
    { name: "Exam 9",      status: "upcoming", date: "TBD",      milestone: "FCAS" }
  ],
  fcas: false,

  home: { name: "Philadelphia", lon: -75.17, lat: 39.95 },

  // id = ISO 3166 numeric code (used by the world map)
  countries: [
    { id: "840", name: "United States", year: 2003, note: "Home base", lon: -98, lat: 39 },
    { id: "826", name: "United Kingdom", year: 2019, note: "Semester abroad in London", lon: -0.13, lat: 51.5 },
    { id: "250", name: "France", year: 2019, note: "",lon: 2.35, lat: 48.86 },
    { id: "380", name: "Italy", year: 2019, note: "Best pizza ever: L'Antica Pizzeria da Michele, Naples", lon: 14.27, lat: 40.85 },
    { id: "724", name: "Spain", year: 2019, note: "", lon: -3.7, lat: 40.42 },
    { id: "528", name: "Netherlands", year: 2019, note: "", lon: 4.9, lat: 52.37 },
    { id: "040", name: "Austria", year: 2019, note: "", lon: 16.37, lat: 48.21 },
    { id: "356", name: "India", year: 2019, note: "", lon: 72.58, lat: 23.02 },
    { id: "360", name: "Indonesia", year: 2020, note: "", lon: 115.2, lat: -8.4 },
    { id: "756", name: "Switzerland", year: 2023, note: "", lon: 7.45, lat: 46.95 },
    { id: "124", name: "Canada", year: 2024, note: "", lon: -79.38, lat: 43.65 },
    { id: "352", name: "Iceland", year: 2024, note: "", lon: -21.9, lat: 64.15 },
    { id: "710", name: "South Africa", year: 2025, note: "", lon: 18.42, lat: -33.92 },
    { id: "764", name: "Thailand", year: 2025, note: "", lon: 100.5, lat: 13.75 },
    { id: "056", name: "Belgium", year: 2026, note: "", lon: 4.35, lat: 50.85 }
  ],

  states: {
    "Alabama": "A friend's engagement",
    "Arizona": "Grand Canyon",
    "California": "Los Angeles",
    "Colorado": "Trip, April 2024",
    "Delaware": "Visiting family",
    "Florida": "Disney World",
    "Georgia": "NC18",
    "Hawaii": "A friend's wedding",
    "Illinois": "Chicago",
    "Indiana": "Visiting friends",
    "Maryland": "Visiting friends",
    "Massachusetts": "Visiting friends",
    "Michigan": "Upper Peninsula",
    "Minnesota": "Visiting a friend",
    "Nevada": "Las Vegas, and my first skydive",
    "New Hampshire": "Snowboarding",
    "New Jersey": "Edison",
    "New York": "College at NYU",
    "North Carolina": "Visiting Duke",
    "Pennsylvania": "Home",
    "South Carolina": "Myrtle Beach",
    "Tennessee": "Smoky Mountains",
    "Texas": "Houston & Dallas",
    "Utah": "Salt Lake City",
    "Vermont": "Visiting relatives",
    "Virginia": "Visiting family",
    "Washington": "Visiting",
    "West Virginia": "Staycation",
    "Wisconsin": "Milwaukee Mandir"
  }
};
