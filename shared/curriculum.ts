export interface CurriculumSection {
  id: string;
  sectionNumber: number;
  title: string;
  requiresSubmission: boolean;
  submissionInstructions?: string;
  acceptedFormats?: string[];
}

export interface CurriculumDay {
  id: string;
  weekNumber: number;
  dayNumber: number;
  title: string;
  format: "in-person" | "virtual";
  primaryQuestion: string;
  completionRequirements: string[];
  sections: CurriculumSection[];
}

export interface CurriculumWeek {
  weekNumber: number;
  title: string;
  days: CurriculumDay[];
}

export const curriculum: CurriculumWeek[] = [
  {
    weekNumber: 1,
    title: "Week 1 — Payments & Integration",
    days: [
      {
        id: "w1d1",
        weekNumber: 1,
        dayNumber: 1,
        title: "Day 1 — Payment Setup & Verification",
        format: "in-person",
        primaryQuestion: "Can you take a payment cleanly?",
        completionRequirements: [
          "Guala account status",
          "Product list",
          "QR code",
          "Test transaction or documented blocker",
          "Day 1 readiness confirmation",
        ],
        sections: [
          {
            id: "w1d1s1",
            sectionNumber: 1,
            title: "Arrival and Standards",
            requiresSubmission: false,
          },
          {
            id: "w1d1s2",
            sectionNumber: 2,
            title: "Business Structure and Sales Channel Alignment",
            requiresSubmission: false,
          },
          {
            id: "w1d1s3",
            sectionNumber: 3,
            title: "How Payments Work in a Real Market",
            requiresSubmission: false,
          },
          {
            id: "w1d1s4",
            sectionNumber: 4,
            title: "Guala Account Setup and Verification",
            requiresSubmission: true,
            submissionInstructions:
              "Screenshot of Guala dashboard showing account created. Status can be active or pending. If blocked: screenshot of error or pending state with a short written note explaining blocker.",
            acceptedFormats: ["screenshot", "document"],
          },
          {
            id: "w1d1s5",
            sectionNumber: 5,
            title: "Product Setup and Naming Discipline",
            requiresSubmission: true,
            submissionInstructions:
              "Screenshot of product list inside Guala. At least one product with clear name and final price shown.",
            acceptedFormats: ["screenshot"],
          },
          {
            id: "w1d1s6",
            sectionNumber: 6,
            title: "QR Setup and Buyer Flow Walkthrough",
            requiresSubmission: true,
            submissionInstructions:
              "Screenshot of generated QR code inside Guala.",
            acceptedFormats: ["screenshot"],
          },
          {
            id: "w1d1s7",
            sectionNumber: 7,
            title: "Live Test Transactions",
            requiresSubmission: true,
            submissionInstructions:
              "Screenshot of successful test transaction or transaction history showing completed test payment. If blocked: screenshot of failed transaction with short explanation of issue.",
            acceptedFormats: ["screenshot"],
          },
          {
            id: "w1d1s8",
            sectionNumber: 8,
            title: "Wrap Up and Accountability Lock",
            requiresSubmission: true,
            submissionInstructions:
              "Screenshot or checkbox confirmation stating: Cleared for Day 2, or blocked with blocker listed.",
            acceptedFormats: ["screenshot", "document"],
          },
        ],
      },
      {
        id: "w1d2",
        weekNumber: 1,
        dayNumber: 2,
        title: "Day 2 — Understanding Integration",
        format: "virtual",
        primaryQuestion: "Do you understand what happens after the payment?",
        completionRequirements: [
          "Integration definition",
          "System map",
          "Gemini reflection",
          "Automation decisions",
          "Reporting commitment",
          "Completion confirmation",
        ],
        sections: [
          {
            id: "w1d2s1",
            sectionNumber: 1,
            title: "Opening Context and Reset",
            requiresSubmission: false,
          },
          {
            id: "w1d2s2",
            sectionNumber: 2,
            title: "What an Integrated Business Actually Means",
            requiresSubmission: true,
            submissionInstructions:
              "Screenshot of Notion showing: short written definition of integration for their business and one example of intentional data flow. Minimum: 2-4 sentences.",
            acceptedFormats: ["screenshot", "document"],
          },
          {
            id: "w1d2s3",
            sectionNumber: 3,
            title: "System Mapping Exercise",
            requiresSubmission: true,
            submissionInstructions:
              "Screenshot or photo of completed system map. Must clearly show: how customers find them, how customers pay, where customer info lives, where sales data lives, where expenses are tracked, how decisions are made. Accepted formats: Notion, handwritten photo, simple diagram.",
            acceptedFormats: ["screenshot", "document", "link"],
          },
          {
            id: "w1d2s4",
            sectionNumber: 4,
            title: "Introducing Gemini as an Insight Assistant",
            requiresSubmission: true,
            submissionInstructions:
              "Screenshot of Gemini response to the approved prompt. Must show: one missing or unclear area, one bottleneck or overcomplication, suggested monthly metrics.",
            acceptedFormats: ["screenshot"],
          },
          {
            id: "w1d2s5",
            sectionNumber: 5,
            title: "Automation Decision Discipline",
            requiresSubmission: true,
            submissionInstructions:
              "Screenshot of Notion showing: one task to automate now, one task to keep manual, one task to stop doing, one sentence explanation for each. All choices must come from the approved curriculum lists.",
            acceptedFormats: ["screenshot", "document"],
          },
          {
            id: "w1d2s6",
            sectionNumber: 6,
            title: "Reporting Commitment and Habit Lock",
            requiresSubmission: true,
            submissionInstructions:
              "Screenshot of Notion showing: three monthly metrics, monthly review cadence, placeholder for insight notes.",
            acceptedFormats: ["screenshot", "document"],
          },
          {
            id: "w1d2s7",
            sectionNumber: 7,
            title: "Wrap Up and Next Step Clarity",
            requiresSubmission: true,
            submissionInstructions:
              "Screenshot or form confirmation stating: system map complete, automation decisions locked, reporting habit committed.",
            acceptedFormats: ["screenshot", "document"],
          },
        ],
      },
    ],
  },
  {
    weekNumber: 2,
    title: "Week 2 — Retention & Reporting",
    days: [
      {
        id: "w2d3",
        weekNumber: 2,
        dayNumber: 3,
        title: "Day 3 — Customer Data, Retention, and Community",
        format: "in-person",
        primaryQuestion: "What happens after someone pays me?",
        completionRequirements: [
          "3 SMS drafts",
          "1 email outline with subject and goal",
          "Community concept definition",
          "Gemini revision proof",
          "Retention plan lock",
          "Completion confirmation",
        ],
        sections: [
          {
            id: "w2d3s1",
            sectionNumber: 1,
            title: "Opening Context: Why Retention Beats Acquisition",
            requiresSubmission: false,
          },
          {
            id: "w2d3s2",
            sectionNumber: 2,
            title: "What Customer Data You Are Actually Collecting",
            requiresSubmission: false,
          },
          {
            id: "w2d3s3",
            sectionNumber: 3,
            title: "SMS as the Primary Retention Channel",
            requiresSubmission: true,
            submissionInstructions:
              "Screenshot or document showing 3 drafted SMS messages: 1) Post-purchase SMS, 2) We're back at the market SMS, 3) Loyalty or appreciation SMS. Accepted formats: Notes app screenshot, Notion screenshot, doc upload.",
            acceptedFormats: ["screenshot", "document"],
          },
          {
            id: "w2d3s4",
            sectionNumber: 4,
            title: "Email as a Secondary, Intentional Channel",
            requiresSubmission: true,
            submissionInstructions:
              "Screenshot or document showing: one simple email campaign outline, subject line, goal of the email. Accepted formats: Notion page, Google Doc, Notes app.",
            acceptedFormats: ["screenshot", "document"],
          },
          {
            id: "w2d3s5",
            sectionNumber: 5,
            title: "Community as a Retention Engine",
            requiresSubmission: true,
            submissionInstructions:
              "Screenshot of a short community plan showing: what community means for their brand, one low-effort way to foster it, one thing they will stop doing that feels transactional.",
            acceptedFormats: ["screenshot", "document"],
          },
          {
            id: "w2d3s6",
            sectionNumber: 6,
            title: "Using AI to Support, Not Replace, Communication",
            requiresSubmission: true,
            submissionInstructions:
              "Screenshot of: the Gemini prompt used and the revised version of one SMS or one email after Gemini feedback. Constraint: one revision only.",
            acceptedFormats: ["screenshot"],
          },
          {
            id: "w2d3s7",
            sectionNumber: 7,
            title: "Retention Plan Lock",
            requiresSubmission: true,
            submissionInstructions:
              "Screenshot of locked retention plan showing: one primary communication channel, one secondary channel, one community touchpoint, one follow-up they will send after March 27. This can live in Notion as a single block.",
            acceptedFormats: ["screenshot", "document"],
          },
          {
            id: "w2d3s8",
            sectionNumber: 8,
            title: "Wrap-Up and Expectations",
            requiresSubmission: true,
            submissionInstructions:
              "Screenshot or checkbox confirmation stating: SMS drafts complete, email outline complete, community concept defined, retention plan locked.",
            acceptedFormats: ["screenshot", "document"],
          },
        ],
      },
      {
        id: "w2d4",
        weekNumber: 2,
        dayNumber: 4,
        title: "Day 4 — Reporting Readiness & Channel Awareness",
        format: "virtual",
        primaryQuestion:
          "Can you read numbers responsibly and be ready for post-market reporting?",
        completionRequirements: [
          "Baseline data snapshot or baseline statement",
          "Channel classification and March 27 interpretation",
          "Temporary tracking method chosen with template",
          "3 metrics locked",
          "Gemini practice snapshot",
          "Continue/change/test decision triad",
          "Monthly review habit lock",
        ],
        sections: [
          {
            id: "w2d4s1",
            sectionNumber: 1,
            title: "Opening Context: No Data Yet Is Normal",
            requiresSubmission: false,
          },
          {
            id: "w2d4s2",
            sectionNumber: 2,
            title: "Where Your Data Will Live in Guala Once Markets Begin",
            requiresSubmission: false,
          },
          {
            id: "w2d4s3",
            sectionNumber: 3,
            title: "Using Existing Payment Platforms as Baseline Signal",
            requiresSubmission: true,
            submissionInstructions:
              "Screenshot of a past payment platform summary (Stripe, Square, PayPal, Cash App, Venmo, Zelle). Or if no existing data: screenshot of a short statement in Notion saying 'No prior platform data. March 27 will be my baseline.' No sensitive details needed — totals and counts are enough.",
            acceptedFormats: ["screenshot", "document"],
          },
          {
            id: "w2d4s4",
            sectionNumber: 4,
            title: "Channel-Aware Reporting Expectations",
            requiresSubmission: true,
            submissionInstructions:
              "Screenshot in Notion choosing one: Market-first or Market + online. And one sentence stating how they will treat March 27 as either a baseline dataset or comparison point between channels.",
            acceptedFormats: ["screenshot", "document"],
          },
          {
            id: "w2d4s5",
            sectionNumber: 5,
            title: "Temporary Manual Tracking as a Bridge",
            requiresSubmission: true,
            submissionInstructions:
              "Screenshot showing which tracking method they will use: program journal, notes app, or simple spreadsheet. Plus a simple template line showing fields: transactions, approx revenue, top-selling items.",
            acceptedFormats: ["screenshot", "document"],
          },
          {
            id: "w2d4s6",
            sectionNumber: 6,
            title: "Defining the Only Metrics That Matter Right Now",
            requiresSubmission: true,
            submissionInstructions:
              "Screenshot in Notion locking 3 metrics: total revenue, number of transactions, average order value. If choosing a different behavior metric, state it clearly.",
            acceptedFormats: ["screenshot", "document"],
          },
          {
            id: "w2d4s7",
            sectionNumber: 7,
            title: "Using AI to Interpret Patterns, Not Decide Strategy",
            requiresSubmission: true,
            submissionInstructions:
              "Screenshot of Gemini output using either their existing platform data or a sample dataset. Must show: at least one pattern identified and at least one question Gemini suggests they ask next.",
            acceptedFormats: ["screenshot"],
          },
          {
            id: "w2d4s8",
            sectionNumber: 8,
            title: "Turning Reports Into Post-Market Decisions",
            requiresSubmission: true,
            submissionInstructions:
              "Screenshot in Notion listing: one thing to continue, one thing to change, one thing to test after the first market.",
            acceptedFormats: ["screenshot", "document"],
          },
          {
            id: "w2d4s9",
            sectionNumber: 9,
            title: "Locking the Reporting Habit",
            requiresSubmission: true,
            submissionInstructions:
              "Screenshot showing: a monthly review date selected, where notes will live, one standing question they will always ask after reviewing data.",
            acceptedFormats: ["screenshot", "document"],
          },
        ],
      },
    ],
  },
  {
    weekNumber: 3,
    title: "Week 3 — Finances & Market Execution",
    days: [
      {
        id: "w3d5",
        weekNumber: 3,
        dayNumber: 5,
        title: "Day 5 — Accounting, Overhead Costs, and Financial Hygiene",
        format: "in-person",
        primaryQuestion: "After expenses, was this worth it?",
        completionRequirements: [
          "Overhead cost list",
          "Break-even and target profit snapshot",
          "One tracking method chosen",
          "Market readiness financial checklist answers",
          "Completion confirmation",
        ],
        sections: [
          {
            id: "w3d5s1",
            sectionNumber: 1,
            title: "Opening Context: Revenue Is Not Profit",
            requiresSubmission: false,
          },
          {
            id: "w3d5s2",
            sectionNumber: 2,
            title: "What Overhead Actually Is",
            requiresSubmission: false,
          },
          {
            id: "w3d5s3",
            sectionNumber: 3,
            title: "Building a Simple Cost Breakdown",
            requiresSubmission: true,
            submissionInstructions:
              "Screenshot or photo of a written overhead list showing costs grouped into: direct costs, market specific costs, ongoing business costs. Minimum: at least 2 costs per category if applicable. Accepted formats: Notion, Notes app, handwritten photo.",
            acceptedFormats: ["screenshot", "document"],
          },
          {
            id: "w3d5s4",
            sectionNumber: 4,
            title: "Connecting Costs to Pricing and Profit",
            requiresSubmission: true,
            submissionInstructions:
              "Screenshot showing: per-market cost estimate, break-even sales number, a target profit number. Can be a simple calculation written out. No spreadsheet required.",
            acceptedFormats: ["screenshot", "document"],
          },
          {
            id: "w3d5s5",
            sectionNumber: 5,
            title: "Accounting Tools and Financial Tracking Options",
            requiresSubmission: true,
            submissionInstructions:
              "Screenshot showing which single tracking method selected: Inkle, Wave, or a manual option (journal, notes, simple sheet). Plus one sentence: why this method fits them now. Constraint: one choice only, no tool stacking.",
            acceptedFormats: ["screenshot", "document"],
          },
          {
            id: "w3d5s6",
            sectionNumber: 6,
            title: "Market Readiness Financial Checklist",
            requiresSubmission: true,
            submissionInstructions:
              "Screenshot of answers to: What does this market cost me to attend? How many sales do I need to break even? What is my target profit for the day? What will I do if sales are slower than expected? This can live on one Notion block.",
            acceptedFormats: ["screenshot", "document"],
          },
          {
            id: "w3d5s7",
            sectionNumber: 7,
            title: "Wrap-Up: Profit as a Confidence Builder",
            requiresSubmission: true,
            submissionInstructions:
              "Screenshot or checkbox confirmation stating completed: overhead list, per-market cost estimate, break-even and target profit, one tracking method selected, financial readiness answers complete.",
            acceptedFormats: ["screenshot", "document"],
          },
        ],
      },
      {
        id: "w3d6",
        weekNumber: 3,
        dayNumber: 6,
        title:
          "Day 6 — Market Execution Prep, Run of Show, and Contingency Planning",
        format: "in-person",
        primaryQuestion:
          "Can you execute under pressure without panicking?",
        completionRequirements: [
          "Booth plan or layout sketch",
          "Contingency plan for at least 4 scenarios",
          "Support escalation map",
          "Go/no-go checklist with any gaps listed",
          "Post-market action plan",
          "Completion confirmation",
        ],
        sections: [
          {
            id: "w3d6s1",
            sectionNumber: 1,
            title: "Opening Context: Treat Market Day Like a Live System",
            requiresSubmission: false,
          },
          {
            id: "w3d6s2",
            sectionNumber: 2,
            title: "Market Day Timeline Walkthrough",
            requiresSubmission: false,
          },
          {
            id: "w3d6s3",
            sectionNumber: 3,
            title: "Booth Setup and Buyer Flow Simulation",
            requiresSubmission: true,
            submissionInstructions:
              "Photo of booth layout sketch or screenshot of a simple booth plan in Notion. Must clearly show: QR placement plan, product visibility plan, customer flow plan (where customers stand, how line moves). This is not about design, just clarity.",
            acceptedFormats: ["screenshot", "document"],
          },
          {
            id: "w3d6s4",
            sectionNumber: 4,
            title: "Contingency Planning",
            requiresSubmission: true,
            submissionInstructions:
              "Screenshot showing answers for at least 4 scenarios: QR won't scan, phone battery dies, connectivity drops, customer disputes a charge. For each: first response, fallback option, when to escalate.",
            acceptedFormats: ["screenshot", "document"],
          },
          {
            id: "w3d6s5",
            sectionNumber: 5,
            title: "Roles, Support, and Escalation Paths",
            requiresSubmission: true,
            submissionInstructions:
              "Screenshot of a simple support map stating: what RSV support covers, what Guala support covers, what market organizer covers, when they should escalate.",
            acceptedFormats: ["screenshot", "document"],
          },
          {
            id: "w3d6s6",
            sectionNumber: 6,
            title: "Final Readiness Check and Go/No-Go Criteria",
            requiresSubmission: true,
            submissionInstructions:
              "Screenshot of a checklist confirming: Guala functional, products and prices correct, QR printed and ready, backup plan exists, profit target known. Plus one line: anything still missing and deadline to fix.",
            acceptedFormats: ["screenshot", "document"],
          },
          {
            id: "w3d6s7",
            sectionNumber: 7,
            title: "Post-Market Actions",
            requiresSubmission: true,
            submissionInstructions:
              "Screenshot of a short plan listing same day actions (confirm final transactions, capture quick notes) and next day actions (review transactions, send follow-up message, write one insight, flag questions).",
            acceptedFormats: ["screenshot", "document"],
          },
          {
            id: "w3d6s8",
            sectionNumber: 8,
            title: "Close",
            requiresSubmission: true,
            submissionInstructions:
              "Screenshot or checkbox confirmation that all Day 6 artifacts are complete: booth plan, contingencies, support map, go/no-go checklist, post-market plan.",
            acceptedFormats: ["screenshot", "document"],
          },
        ],
      },
    ],
  },
];

export function getAllSections(): (CurriculumSection & { dayId: string; dayTitle: string; weekNumber: number; dayNumber: number })[] {
  const result: (CurriculumSection & { dayId: string; dayTitle: string; weekNumber: number; dayNumber: number })[] = [];
  for (const week of curriculum) {
    for (const day of week.days) {
      for (const section of day.sections) {
        result.push({
          ...section,
          dayId: day.id,
          dayTitle: day.title,
          weekNumber: day.weekNumber,
          dayNumber: day.dayNumber,
        });
      }
    }
  }
  return result;
}

export function getSectionById(sectionId: string): CurriculumSection | undefined {
  for (const week of curriculum) {
    for (const day of week.days) {
      for (const section of day.sections) {
        if (section.id === sectionId) return section;
      }
    }
  }
  return undefined;
}
