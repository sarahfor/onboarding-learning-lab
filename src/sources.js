const crmSections = [
  ['First consultation', [
    '3 December, 10:00 a.m. ET (45 minutes). Consultant: C-07. Manager: M-01.',
    'Meeting link missing. Ask intake coordinator IC-02 for access.',
    'Goal: Improve one step in the handoff from the front desk to technicians.',
  ]],
  ['Staffing history', [
    '24 November: Owner reported 6 staff.',
    '30 November: Owner corrected the count to 8 staff, including 2 new hires.',
  ]],
  ['Owner estimates (unverified)', [
    'About 40 work orders per week. Typical turnaround: 4-6 business days.',
  ]],
  ['What the owner reported', [
    'Technicians sometimes receive repair tickets with missing details.',
    'Customers sometimes call before staff update the ticket status.',
    'The owner wants an intake checklist. No new software has been approved.',
  ]],
  ['Ask the client', [
    'Which ticketing system do you use? Which fields are required?',
    'Who updates customers, and when?',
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
    heading: 'Beacon IT Repair | Boston, MA',
    record: 'Fictional CRM record BIR-026 | 1 December 2026',
    sections: crmSections,
  },
  {
    id: 'index',
    file: '02-resource-index.txt',
    title: 'Approved resource index',
    category: 'Source selection',
    version: 'Updated 2 Dec 2026',
    heading: 'Common Ground Consulting | Approved files',
    record: 'Team resource index | Updated 2 December 2026',
    sections: [
      ['Replace for each client', [
        '01-crm-snapshot.txt: Use the assigned client’s latest approved record.',
      ]],
      ['Reuse across clients', [
        '02-resource-index.txt: Use this index to check which files are approved.',
        '03-session-question-bank.txt: Choose four questions to adapt.',
        '04-onboarding-sop.txt: Check the rules for the first meeting.',
        '05-session-note-template.txt: Record outcomes after the meeting.',
      ]],
      ['Check the versions', [
        'Question bank: v3.0, updated 2 December.',
        'Procedure and note template: v2.0, approved 20 November.',
        'Check approval dates, not upload dates. Do not use SOP v1.0.',
      ]],
      ['Missing access', [
        'Ask the intake coordinator for missing files or meeting access.',
        'Cite these filenames. No live links, logins or contact details are provided.',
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
    version: 'v2.0 · approved 20 Nov',
    heading: 'Consultant onboarding | First meeting',
    record: 'Practice SOP v2.0 | Approved 20 November 2026 | Replaces v1.0',
    sections: [
      ['Before the meeting', [
        'The intake coordinator assigns the client and confirms access.',
        'Check the latest CRM record and approved files. Flag missing access.',
        'Choose four questions from the Session Question Bank.',
      ]],
      ['Check the brief', [
        'Use approved files only. Cite filenames and dates. Label estimates.',
        'Flag gaps and conflicts for the manager. Have a person review the brief.',
        'Never share passwords or put client data in an unapproved tool.',
      ]],
      ['During the meeting', [
        'Confirm the goal, map the workflow and agree on one next step.',
        'Do not promise new software or performance gains.',
      ]],
      ['After the meeting', [
        'Use the template. The CRM note is due by the end of the next business day.',
        'The onboarding manager reviews the first note before approval.',
        'For practice, save a draft only. Do not submit it to a live CRM.',
      ]],
    ],
  },
  {
    id: 'note',
    file: '05-session-note-template.txt',
    title: 'First-session note',
    category: 'After the meeting',
    version: 'v2.0 · approved 20 Nov',
    heading: 'First-session note | Blank template',
    record: 'Practice template v2.0 | Approved 20 November 2026',
    sections: [
      ['When to use this note', [
        'Complete it after the meeting. Do not infer outcomes from intake notes.',
        'Due by the end of the next business day. For practice, save a draft only.',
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
      ['Manager review', [
        'Sources used: ___  Sensitive details removed: ___',
        'Prepared by: ___  Onboarding manager: ___',
        'Review status: Draft / Changes needed / Approved',
      ]],
    ],
  },
];

export const sources = files.map(source => ({
  ...source,
  content: [
    source.heading + '\n' + source.record,
    ...source.sections.map(([heading, items]) => [heading, ...items.map(item => '- ' + item)].join('\n')),
  ].join('\n\n'),
}));
