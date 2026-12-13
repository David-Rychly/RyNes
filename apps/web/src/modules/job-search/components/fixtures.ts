import type { Application, Cv, JobEvent } from "@repo/shared/job-search";

// The job search from the design, as it stood on 3 December 2026.

export const today = "2026-12-03";

export const cvs: Cv[] = [
  {
    id: "cv3",
    description: "Payroll and invoicing first, for fintech",
    addedOn: "2026-11-05",
    fileName: "cv-david-fintech.pdf",
    sizeBytes: 179_200,
    url: "https://res.cloudinary.com/demo/raw/upload/cv-david-fintech.pdf",
    usedBy: 3,
  },
  {
    id: "cv2",
    description: "Fullstack, Next.js project first",
    addedOn: "2026-10-14",
    fileName: "cv-david-fullstack-nextjs.pdf",
    sizeBytes: 200_704,
    url: "https://res.cloudinary.com/demo/raw/upload/cv-david-fullstack-nextjs.pdf",
    usedBy: 4,
  },
  {
    id: "cv1",
    description: "Senior React, general",
    addedOn: "2026-09-10",
    fileName: "cv-david-react-senior.pdf",
    sizeBytes: 186_368,
    url: "https://res.cloudinary.com/demo/raw/upload/cv-david-react-senior.pdf",
    usedBy: 5,
  },
];

export const unusedCv: Cv = {
  id: "cv4",
  description: "Short one-pager for agencies",
  addedOn: "2026-12-01",
  fileName: "cv-david-one-page.docx",
  sizeBytes: 48_128,
  url: "https://res.cloudinary.com/demo/raw/upload/cv-david-one-page.docx",
  usedBy: 0,
};

const mewsPosting =
  "<h3>Senior Frontend Engineer, Guest Journey</h3><p>We are looking for a frontend engineer who likes to own things end to end, from the first sketch to monitoring in production.</p><h3>What you will do</h3><ul><li>Build the guest-facing check-in and payment flows in <b>React</b> and <b>TypeScript</b></li><li>Shape our micro-frontend setup together with the platform team</li><li>Review code and help set frontend standards across squads</li></ul><h3>What we offer</h3><ul><li>Hybrid work from the Prague office, 2 days a week</li><li>Contract or full-time</li></ul>";
const mewsCover =
  "<p>Hi Mews team,</p><p>I spent the last five years as the <b>sole frontend owner</b> on a product team, from micro-frontend architecture to CI/CD and testing.</p><p>Your guest journey work sounds like exactly that kind of ownership:</p><ul><li>React and TypeScript in production, at scale</li><li>Shaping a micro-frontend setup with a platform team</li></ul><p>I would love to talk.</p><p>David</p>";

const step = (
  day: string,
  description: string,
  outcome: JobEvent["outcome"] = "waiting",
  detail = "",
): JobEvent => ({ day, description, outcome, detail });

const app = (
  a: Partial<Application> & Pick<Application, "id" | "company" | "appliedOn">,
): Application => ({
  source: "",
  link: "",
  description: "",
  note: "",
  posting: "",
  coverLetter: "",
  cvId: "cv1",
  contacts: [],
  events: [],
  isDraft: false,
  ...a,
});

export const mews = app({
  id: "a2",
  company: "Mews",
  source: "Company site",
  appliedOn: "2026-10-13",
  link: "https://www.mews.com/en/careers",
  description: "Senior frontend engineer on the guest journey team",
  note: "Hybrid, 2 days a week in Prague. Ask about the contract option.",
  contacts: [
    {
      name: "Eva Nováková",
      email: "eva.novakova@mews.com",
      phone: "+420 777 123 456",
      role: "Technical recruiter",
      company: "",
    },
    {
      name: "Tomáš Král",
      email: "tomas@talentbridge.cz",
      phone: "",
      role: "Recruitment consultant",
      company: "Talent Bridge",
    },
  ],
  cvId: "cv2",
  posting: mewsPosting,
  coverLetter: mewsCover,
  events: [
    step(
      "2026-10-20",
      "Call with recruiter",
      "waiting",
      "Hi David,\n\nThanks for applying. Could we have a short call on Monday at 10:00 to talk about the role?\n\nBest,\nEva",
    ),
    step("2026-11-06", "Take-home task sent back"),
    step("2026-11-25", "Final round with the head of engineering"),
  ],
});

/** Saved from a job link, not sent yet: the posting and three cover letter versions to pick from. */
export const draft = app({
  id: "a13",
  company: "GoodData",
  source: "jobs.cz",
  isDraft: true,
  appliedOn: "2026-12-02",
  link: "https://www.jobs.cz/rpd/2000654321/",
  description: "Senior frontend engineer, dashboards, Prague or remote, 100-130k",
  posting:
    "<h3>Senior frontend engineer</h3><p>Build the dashboards our customers use every day.</p><ul><li>React and TypeScript</li><li>Prague office or fully remote</li><li>100-130k CZK a month</li></ul>",
  coverLetter:
    "<h3>Version 1 · Short and direct</h3><p>Hi GoodData team, I build React dashboards for a living and would love to build yours.</p><p></p><h3>Version 2 · Why GoodData</h3><p>I've used GoodData embedded in two products I worked on, so I know what your customers need from a dashboard.</p><p></p><h3>Version 3 · Your requirements</h3><ul><li>Five years of React and TypeScript</li><li>Charts and large tables that stay fast</li></ul>",
});

export const applications: Application[] = [
  draft,
  app({
    id: "a12",
    company: "Twisto",
    source: "StartupJobs",
    description: "Frontend engineer, payments",
    link: "https://www.startupjobs.cz/nabidka/12345/frontend-engineer",
    appliedOn: "2026-11-28",
    cvId: "cv3",
  }),
  app({
    id: "a11",
    company: "Ataccama",
    source: "LinkedIn",
    appliedOn: "2026-11-26",
    cvId: "cv2",
    events: [step("2026-11-28", "Withdrew, they need 5 days a week in the office", "withdrawn")],
  }),
  app({
    id: "a10",
    company: "Alza.cz",
    source: "jobs.cz",
    description: "React developer for the e-shop checkout",
    note: "Salary range 90-110k. They asked to start in February.\nRecruiter seemed in a hurry.",
    link: "https://www.jobs.cz/rpd/2000123456/",
    posting:
      "<h3>React developer</h3><p>Join the team behind the Alza.cz checkout.</p><ul><li>React, TypeScript, Next.js</li><li>Full-time in Prague</li></ul>",
    appliedOn: "2026-11-24",
    cvId: "cv3",
  }),
  app({
    id: "a9",
    company: "Seznam.cz",
    source: "Company site",
    appliedOn: "2026-11-18",
    events: [step("2026-11-20", "Contacted by recruiter")],
  }),
  app({ id: "a8", company: "Notino", source: "jobs.cz", appliedOn: "2026-11-12", cvId: "cv3" }),
  app({
    id: "a7",
    company: "Apify",
    source: "Referral",
    description: "Fullstack engineer on the console",
    posting:
      "<p>Fullstack role on the Apify console, Node.js and React. Sent by a friend, no public link.</p>",
    appliedOn: "2026-11-10",
    cvId: "cv2",
    events: [
      step("2026-11-13", "Call with recruiter"),
      step("2026-11-27", "Technical interview booked for 4 December"),
    ],
  }),
  app({
    id: "a6",
    company: "Livesport",
    source: "jobs.cz",
    appliedOn: "2026-11-04",
    events: [step("2026-11-10", "Denied because they want React Native experience", "denied")],
  }),
  app({
    id: "a5",
    company: "Pipedrive",
    source: "LinkedIn",
    appliedOn: "2026-11-02",
    cvId: "cv2",
    events: [step("2026-11-05", "Contacted by recruiter")],
  }),
  app({ id: "a4", company: "Kiwi.com", source: "StartupJobs", appliedOn: "2026-10-27" }),
  app({
    id: "a3",
    company: "Rohlik Group",
    source: "jobs.cz",
    appliedOn: "2026-10-20",
    events: [
      step("2026-10-28", "Call with recruiter"),
      step("2026-11-12", "Technical interview"),
      step("2026-11-30", "Offer, 3-month contract starting in January", "offer"),
    ],
  }),
  mews,
  app({
    id: "a1",
    company: "Productboard",
    source: "LinkedIn",
    appliedOn: "2026-10-06",
    link: "https://www.productboard.com/careers/",
    events: [
      step("2026-10-09", "Contacted by recruiter"),
      step("2026-10-14", "Call with recruiter"),
      step("2026-10-23", "Technical interview with two frontend engineers"),
      step("2026-11-04", "Denied because the role was filled internally", "denied"),
    ],
  }),
];
