export type PortfolioProject = {
  id: string;
  title: string;
  type: string;
  description: string;
  tools: string[];
  href: string;
  linkLabel: string;
  /** Optional extra buttons on the project card. */
  websiteUrl?: string;
  dashboardUrl?: string;
};

export type SkillGroup = {
  id: string;
  title: string;
  items: string[];
};

export type EducationItem = {
  id: string;
  institution: string;
  degree: string;
  detail: string;
  dates: string;
};

export type InternshipItem = {
  id: string;
  company: string;
  role: string;
  dates: string;
  location: string;
  description: string;
};

export type CertificationItem = {
  id: string;
  title: string;
  issuer: string;
  year: string;
  link: string;
};

export type PortfolioContent = {
  hero: {
    headline: string;
    tagline: string;
    introduction: string;
    /** Home page photo. Replaced from the owner editor. */
    photo?: string;
  };
  projects: PortfolioProject[];
  skills: SkillGroup[];
  experience: {
    company: string;
    role: string;
    department: string;
    dates: string;
    location: string;
    responsibilities: string[];
    automation: string[];
    alongside: string[];
  };
  education: EducationItem[];
  /** Optional so content saved before these sections existed still loads. */
  internships?: InternshipItem[];
  certifications?: CertificationItem[];
  contact: {
    heading: string;
    note: string;
    email: string;
    linkedin: string;
    github: string;
    /** Optional. Shown in the contact section when filled in. */
    phone?: string;
    resume: string;
  };
};

export const DEFAULT_PHOTO = '/images/portrait.jpg';

export const defaultPortfolioContent: PortfolioContent = {
  "hero": {
    "headline": "Explore My Work in Finance & Risk",
    "tagline": "MSc Finance | Risk & Econometrics | Northern Trust",
    "introduction": "Finance, to me, is a language written in patterns — behind every price movement and market shift lies a story waiting to be understood. I'm Lokesh Bora, a finance professional shaped by two worlds: the operational precision of Asset Servicing at Northern Trust, and the analytical rigor of an MSc in Finance from University College Cork. I'm drawn to the quantitative side of markets — risk, econometrics, and the discipline of turning data into insight. This space reflects that pursuit: a blend of industry experience and academic depth, grounded in curiosity and a genuine interest in how financial systems really work.",
    "photo": "/images/portrait.jpg"
  },
  "projects": [
    {
      "id": "thesis",
      "title": "India's Trade Under Pressure",
      "type": "MSc Thesis · Econometrics",
      "description": "An empirical study of how the Global Financial Crisis, European Sovereign Debt Crisis and China market turbulence affected India's import and export flows across 165 monthly observations.",
      "tools": [
        "Stata",
        "Econometrics",
        "Risk Analysis"
      ],
      "href": "https://india-trade-under-pressure.lokeshbora05.chatgpt.site",
      "linkLabel": "Explore the research"
    },
    {
      "id": "website",
      "title": "Interactive Research Website",
      "type": "Finance · Data Storytelling",
      "description": "A recruiter-friendly digital extension of the thesis, translating model outputs, lag effects and financial-shock transmission into a clear interactive narrative.",
      "tools": [
        "Research Design",
        "Data Visualisation",
        "Web"
      ],
      "href": "https://india-trade-under-pressure.lokeshbora05.chatgpt.site",
      "linkLabel": "Visit the website"
    },
    {
      "id": "dashboard",
      "title": "Trade Impact Dashboard",
      "type": "Dashboard · Financial Analysis",
      "description": "A focused analytical view that compares crisis periods, import and export responses, and the timing of market shocks without losing the statistical context behind the findings.",
      "tools": [
        "Dashboard Design",
        "Financial Analysis",
        "Visualisation"
      ],
      "href": "https://india-trade-under-pressure.lokeshbora05.chatgpt.site",
      "linkLabel": "View the dashboard"
    },
    {
      "id": "project-1796744966634-em7kv",
      "title": "Risk & Operations Control Tower — Simulated $21m Multi-Asset Fund",
      "type": "Finance Project",
      "description": "*Built a market, credit and operations risk model on synthetic data: 1-day VaR at 95% and 99% using historical, parametric and Monte Carlo methods, backtested over 250 days against the Basel traffic-light test (4 exceptions, green zone); added four stress scenarios (worst case -41% of NAV) and Black-Scholes option valuation with Greeks.\n*Linked operations to credit risk with an operational risk score (failed-trade value × broker default probability × age) and escalation alerts for settlement fails, reconciliation breaks and limit breaches; rebuilt every result as a formula-driven Excel model (25 of 25 checks match the Python version).",
      "tools": [],
      "href": "https://claude.ai/artifact/1Rx95NEhanwbhCHdoFHjxP",
      "linkLabel": "View project"
    }
  ],
  "skills": [
    {
      "id": "professional",
      "title": "Professional Competencies",
      "items": [
        "Interpersonal Communication",
        "Client Service",
        "Team Collaboration",
        "Organisational Skills"
      ]
    },
    {
      "id": "analysis",
      "title": "Quantitative & Risk",
      "items": [
        "Regression",
        "Time Series Analysis",
        "Unit Root Testing (ADF, KPSS)",
        "Distributed Lag / ARDL",
        "ARIMA",
        "VAR",
        "ARCH/GARCH",
        "CAPM & Conditional Beta",
        "Option Valuation (Binomial Trees)",
        "Monte Carlo Simulation"
      ]
    },
    {
      "id": "technology",
      "title": "Operations",
      "items": [
        "Cash & Stock Reconciliation",
        "Exception Management",
        "Corporate Actions",
        "STIF",
        "Client Onboarding & Migration",
        "SWIFT (MT940/950/535/536)",
        "ISIN/CUSIP/SEDOL",
        "BCP"
      ]
    },
    {
      "id": "skill-1796745156929-6do26",
      "title": "Technology",
      "items": [
        "Python (pandas, NumPy, statsmodels, arch, Matplotlib)",
        "Jupyter",
        "Stata",
        "Advanced Excel (VLOOKUP, XLOOKUP, Macros)",
        "Power BI",
        "TLM PLC",
        "Fund Master",
        "Xnet",
        "Alpaca API"
      ]
    },
    {
      "id": "skill-1796745171173-8uzgx",
      "title": "Professional",
      "items": [
        "Stakeholder Communication",
        "Training & Knowledge Sharing",
        "Cross-functional Teamwork",
        "Attention to Detail"
      ]
    }
  ],
  "experience": {
    "company": "Northern Trust",
    "role": "Financial Analyst II",
    "department": "Investment Operations Outsourcing · Asset Servicing",
    "dates": "June 2022 — August 2025",
    "location": "Pune, India",
    "responsibilities": [
      "Performed daily cash and securities reconciliation in TLM PLC for 8–9 EMEA and North American clients (∼10,000 transactions per client per day), first confirming receipt of SWIFT MT940/MT950 (cash) and MT535/MT536 (stock) messages through Xnet and MTS reports.",
      "Individually investigated and resolved the 20–30% of transactions that became exceptions (probable duplicates, pseudo entries, misbalances, out-of-balance STIF, missing SWIFT items) by working with custodians and internal teams, tracing each to its root cause and manually preparing and loading SOT, SOC and SOP entries where needed.",
      "Reconciled transaction and account records with fund administrators, escalated regulatory discrepancies to investment managers, and documented 100% of query updates in the case tracker.",
      "Assigned exceptions to corporate actions, trade, Bank-to-Bank Loans, Customer-to-Bank Loans, Overdraft OTC and ETD derivatives, income, tax, FX and Short-Term Investment Fund(STIF) teams using ISIN, CUSIP, SEDOL and internal references, so breaks reached the right owner first time and closed within SLA.",
      "Prepared the daily STIF narration report (40,000+ EMEA and 10,000+ NA transactions) and the all-client narrated and unnarrated report covering ∼400,000 transactions per day.",
      "Delivered 6 client migrations and onboardings: analysed 500+ transactions per tranche, confirmed STIF set-up, portfolios and reporting deadlines, and set up and tested SWIFT codes on the UAT platform before go-live."
    ],
    "automation": [
      "Built a macro to automate the all-client transaction report, saving 50–60 minutes a day, and automated TLM matching and assignment rules, saving 10–15 minutes per client reconciliation.",
      "Improved Straight Through Processing (STP) from 20% to 32% through process improvement projects, saving 30–40 minutes of manual work and reducing errors per client by 40%.",
      "Designed Power BI dashboards to monitor team workload, exceptions and reporting performance, which reducing reconciliation errors by 40% while reconciling.",
      "Prepared 11 manual Business Continuity Planning (BCP) reports for system outages; reviewed the Detailed Procedure Analysis Document (DPAD) weekly and supported internal audits."
    ],
    "alongside": [
      "Designed and delivered training for new joiners on stalled transaction resolution, corporate bonds, ABS and MBS, speeding up onboarding and improving consistency across the team."
    ]
  },
  "internships": [
    {
      "id": "internship-1796747035242-7kfoc",
      "company": "KSN Credence Commodity Trading Pvt. Ltd.",
      "role": "Financial Advisor Intern",
      "dates": "Dec 2021- May2022",
      "location": "Pune, India",
      "description": "Analysed live commodity markets daily, progressing from paper trading to placing real orders against performance targets while weighing return against risk."
    },
    {
      "id": "internship-1796747094286-6n3mv",
      "company": "Aanand Dayma & Associates, Chartered Accountants",
      "role": "Audit Assistant Intern",
      "dates": "Aug 2021- Sep 2021",
      "location": "Pune, India",
      "description": "Audited transactions and controls on-site for clients including Exotic Plastic and TATA Batteries, checking transaction records and supporting documentation across at least 2 client audits."
    }
  ],
  "education": [
    {
      "id": "ucc",
      "institution": "University College Cork",
      "degree": "MSc Finance",
      "detail": "Banking & Risk Management",
      "dates": "2025 — 2026"
    },
    {
      "id": "mit",
      "institution": "Maharashtra Institute of Technology (World Peace University)",
      "degree": "Bachelor of Commerce",
      "detail": "Banking & Finance",
      "dates": "2019 — 2022"
    },
    {
      "id": "aps",
      "institution": "Army Public School",
      "degree": "HSC",
      "detail": "Accounting & Business Management",
      "dates": ""
    }
  ],
  "certifications": [
    {
      "id": "cert-powerbi",
      "title": "Power BI — Level 1",
      "issuer": "Northern Trust",
      "year": "",
      "link": ""
    },
    {
      "id": "cert-excel",
      "title": "Excel Crash Course",
      "issuer": "Corporate Finance Institute",
      "year": "",
      "link": ""
    },
    {
      "id": "cert-banking",
      "title": "Banking Products & Services",
      "issuer": "Corporate Finance Institute",
      "year": "",
      "link": ""
    },
    {
      "id": "cert-strategy",
      "title": "Strategic Planning Foundations",
      "issuer": "LinkedIn Learning",
      "year": "",
      "link": ""
    },
    {
      "id": "cert-trading",
      "title": "Financial Trading & Investment",
      "issuer": "Shaw Academy",
      "year": "",
      "link": ""
    }
  ],
  "contact": {
    "heading": "Let's Connect",
    "note": "Open to opportunities across finance, risk, investment operations and data analytics.",
    "email": "lokeshbora05@gmail.com",
    "linkedin": "https://www.linkedin.com/in/lokesh-bora-88a5b1224/",
    "github": "",
    "resume": "/resume/lokesh-bora-resume.pdf"
  }
};

/** Fills in sections that older saved content does not have yet. */
export function withDefaults(content: PortfolioContent): PortfolioContent {
  return {
    ...content,
    internships: content.internships ?? defaultPortfolioContent.internships,
    certifications: content.certifications ?? defaultPortfolioContent.certifications,
  };
}
