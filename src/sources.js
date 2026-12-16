export const session = {
  client: 'Jordan Ellis',
  consultant: 'Alex Morgan',
  date: '3 December 2026',
  time: '10:00 a.m. ET',
  duration: '45 minutes',
  link: 'https://meet.example.com/beacon-consultation',
};
export const emailTemplate = `Subject: Upcoming consultation | [Business name]

Hi [Client name],

I’m [Consultant name], your consultant at Common Ground Consulting.

[Session overview]

Date: [Date]
Time: [Time and time zone] ([Duration])
Meeting link: [Meeting link]

I look forward to learning more about your business.

Best,
[Consultant name]
Common Ground Consulting`;

const crmSections = [
  ['Meeting objective', [
    'Improve the handoff between the front desk and technicians.',
  ]],
  ['Company overview', [
    'IT repair business serving small businesses.',
    '24 November: Owner reported 6 employees.',
    '30 November: Owner corrected the count to 8 employees.',
  ]],
  ['Current challenge', [
    'Repair tickets often lack essential information.',
    'Technicians have to ask the front desk for missing details.',
  ]],
  ['Owner’s request', [
    'The owner wants a standardized intake checklist.',
  ]],
  ['First consultation (fictional)', [
    `Client: ${session.client}`,
    `Consultant: ${session.consultant}`,
    `${session.date}, ${session.time} (${session.duration})`,
    `Meeting link: ${session.link}`,
  ]],
];

// The preview, copied prompts and downloads share the same headings and bullets.
const files = [
  {
    id: 'crm',
    file: '01-crm-snapshot.txt',
    title: 'CRM snapshot',
    category: 'Client context',
    version: 'As of 1 Dec 2026',
    heading: 'Beacon IT Repair',
    record: 'Fictional CRM record BIR-026 | 1 December 2026',
    sections: crmSections,
  },
  {
    id: 'index',
    file: '02-resource-index.txt',
    title: 'Useful Resources',
    category: 'Client referrals',
    version: '10 links · 2 Dec 2026',
    heading: 'Useful Resources | Common Ground Consulting',
    record: '10 client resources | 2 December 2026',
    introduction: 'Consultants across Common Ground collected these links. Choose up to two that fit the client’s needs.',
    sections: [
      ['Financing and capital', [
        { name: 'SBA 504 Loans', description: 'Financing for commercial property and long-term equipment.', url: 'https://www.sba.gov/loans/504-loans/' },
        { name: 'SBA 7(a) Loans', description: 'Working capital, equipment purchases and expansion.', url: 'https://www.sba.gov/loans/7a-loans/' },
      ]],
      ['Taxes and registration', [
        { name: 'IRS Employer Identification Number', description: 'Apply for a federal business tax ID.', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/get-an-employer-identification-number' },
        { name: 'IRS Estimated Taxes', description: 'Check payment requirements and due dates.', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/estimated-taxes' },
      ]],
      ['Business operations', [
        { name: 'ASQ Process Mapping', description: 'Map a workflow and identify handoffs.', url: 'https://asq.org/quality-resources/flowchart' },
        { name: 'Smartsheet Service Request Forms', description: 'Adapt a form to capture intake details.', url: 'https://www.smartsheet.com/content/service-request-forms-templates' },
        { name: 'ASQ Check Sheet', description: 'Track how often errors or missing details occur.', url: 'https://asq.org/quality-resources/check-sheet' },
      ]],
      ['Business planning and strategy', [
        { name: 'SBA Business Plan Guide', description: 'Choose a format and draft a business plan.', url: 'https://www.sba.gov/counseling/plan-your-business/' },
        { name: 'Census Business Builder', description: 'Compare local markets and customer demographics.', url: 'https://www.census.gov/data/data-tools/cbb.html' },
      ]],
      ['Technology and software selection', [
        { name: 'BDC IT Needs Assessment', description: 'Identify business needs before choosing software.', url: 'https://www.bdc.ca/en/articles-tools/technology/invest-technology/5-steps-for-an-it-needs-assessment' },
      ]],
      ['Consultant guidance', [
        'Choose up to two resources that address the client’s stated needs. If none fit, omit them.',
        'Use each original URL and explain how it helps the client.',
        'Do not recommend financial products or give individualized tax advice.',
      ]],
    ],
  },
  {
    id: 'questions',
    file: '03-session-question-bank.txt',
    title: 'Session Question Bank',
    category: 'Suggested questions',
    version: 'v3.0 · 2 Dec 2026',
    heading: 'Choose four questions for the first meeting',
    record: 'Practice question bank v3.0 | 2 December 2026',
    sections: [
      ['Choose a focus', [
        'Goals: What would make this meeting useful?',
        'Customers: What matters most to your customers?',
      ]],
      ['Understand the work', [
        'Workflow: Can you walk me through a recent example?',
        'Handoffs: What does the next person need before they can start?',
        'Tools: Where does your team record and check progress?',
      ]],
      ['Plan a next step', [
        'Constraints: What limits the changes you can make?',
        'Evidence: How would you know the change helped?',
        'Ownership: Who could test one change and report back?',
      ]],
      ['Adapt the questions', [
        'Use the client’s words. Ask about gaps rather than assuming answers.',
        'Keep the category labels. List these as “Suggested questions,” not facts.',
      ]],
    ],
  },
  {
    id: 'sop',
    file: '04-onboarding-sop.txt',
    title: 'Onboarding procedure',
    category: 'Current policy',
    version: 'v2.0 · 20 Nov 2026',
    heading: 'Consultant onboarding | First meeting',
    record: 'Practice SOP v2.0 | Effective 20 November 2026 | Replaces v1.0',
    sections: [
      ['Before the meeting', [
        'The intake coordinator assigns the client to a consultant.',
        'Check the latest CRM record and current team files.',
        'Choose four questions from the Session Question Bank.',
      ]],
      ['Check the brief', [
        'Use only the five practice files. Cite filenames and dates. Label estimates.',
        'Under “Requires Review,” show only the two dated employee counts. Confirm the owner’s correction in the CRM.',
        'Update Client Context with the count and dated citation. Remove “Requires Review” and end with the final checklist.',
        'Never share passwords or enter real client data in this exercise.',
      ]],
      ['During the meeting', [
        'Confirm the goal, map the workflow and agree on one next step.',
        'Do not promise new software or performance gains.',
      ]],
      ['After the meeting', [
        'Use the template. The CRM note is due by the end of the next business day.',
        'Record the client’s goal, findings, open questions and next action with an owner and due date.',
        'For this exercise, describe the note requirements only. Do not write or submit a note.',
      ]],
    ],
  },
  {
    id: 'note',
    file: '05-templates.txt',
    title: 'Templates',
    category: 'Client communications and meeting notes',
    version: 'First-session note and client email',
    heading: 'Templates',
    record: 'Practice templates v2.1 | 2 December 2026',
    emailTemplate,
    sections: [
      ['First-session note', [
        'Complete it after the meeting. Do not infer outcomes from intake notes.',
        'Due by the end of the next business day. For this exercise, leave the template blank.',
      ]],
      ['Meeting details', [
        'Business and client ID: ___  Date and duration: ___',
        'Consultant ID: ___  Participant roles: ___  Client goal: ___',
      ]],
      ['What you learned', [
        'Client reports: ___  Unverified estimates: ___',
        'Workflow and handoff issues: ___  Supporting evidence: ___',
        'Open questions or conflicting information: ___',
      ]],
      ['Agreed next step', [
        'Action: ___  Owner: ___  Due date: ___  Follow-up needed: ___',
      ]],
      ['Sources and privacy', [
        'Sources used: ___  Sensitive details removed: ___',
        'Prepared by: ___',
      ]],
    ],
  },
];

function sourceBullet(item) {
  if (typeof item === 'string') return '- ' + item;
  return `- ${item.name}: ${item.description}\n  ${item.url}`;
}

export const sources = files.map(source => ({
  ...source,
  content: [
    source.heading + '\n' + source.record,
    ...(source.introduction ? [source.introduction] : []),
    ...source.sections.map(([heading, items]) => [heading, ...items.map(sourceBullet)].join('\n')),
    ...(source.emailTemplate ? ['Client email template\n' + source.emailTemplate] : []),
  ].join('\n\n'),
}));
