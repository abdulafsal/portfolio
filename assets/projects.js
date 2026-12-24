/* ================== EDIT YOUR PROJECTS HERE ==================
   One list drives both the 3D carousel and the list view.
   img:   card image (in /assets/img/)   video: optional, plays on hover
   art:   built-in placeholder artwork if there's no image
   sub:   case studies grouped under a project (list view)          */
window.PROJECTS = [
  {
    title: "Unineed & XTOPUS: an e-commerce site and the platform that runs it",
    meta: "E-commerce · Enterprise · 3 years",
    href: "/unineed/", img: "/assets/img/unineed-card.jpg", art: "", hue: ["#2a2420", "#a8865a"],
    summary: "Three years as the designer of a 450+ brand beauty store and XTOPUS, its 10+ module operations platform on web and Android handhelds.",
    sub: [
      { title: "Website and checkout redesign", href: "/unineed/website/" },
      { title: "Shipments module", href: "/shipments-module/" },
      { title: "Handhelds", href: "/handhelds/" },
      { title: "Orders filters", href: "/filters/" },
      { title: "Sidebar navigation", href: "/sidebar/" }
    ]
  },
  {
    title: "A national NHS service health professionals use every day, improved end to end",
    meta: "NHS · 5 months",
    href: "/nhs/", img: "/assets/img/nhs-card.jpg", art: "form", hue: ["#0b2547", "#2f7fd8"],
    summary: "Turning the paper-based NHS Maternity Exemption service into a digital service, through GDS assessments at alpha, beta and live."
  },
  {
    title: "Close your tabs without losing your train of thought",
    meta: "Side project · Chrome extension",
    href: "/browsecamp/", img: "", art: "camp", hue: ["#13261f", "#3fae86"],
    summary: "A Chrome extension I designed and built that saves groups of tabs as camps, reopened as tabs or on a canvas."
  },
  {
    title: "HighPo: replacing the resume with a Talent Card, from concept to 5,000+ cards",
    meta: "Qrata · 0 to 1 · AI startup",
    href: "/qrata/", img: "", art: "talent", hue: ["#2e1a0c", "#e0773a"],
    summary: "End-to-end design of a talent intelligence platform used by a 25,000+ member tech community. Clients report 30%+ less time spent hiring."
  },
  {
    title: "One sticker moved an AI shopper from 0% to 62%",
    meta: "Recent · AI agents",
    href: "/agent-nudge-lab/", img: "/assets/img/agent-card.jpg", art: "agent", hue: ["#2b1f5c", "#6b4cff"],
    summary: "Experiments on how people and AI agents decide together: when they trust, check, redirect or override."
  }
];
