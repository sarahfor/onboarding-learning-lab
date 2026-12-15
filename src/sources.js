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
const crmHeading = 'Beacon IT Repair | Boston, MA';
const crmRecord = 'Fictional CRM record BIR-026 | 1 December 2026';

export const sources = [
  {
    "id": "crm",
    "file": "01-crm-snapshot.txt",
    "title": "CRM snapshot",
    "category": "Client context",
    "version": "As of 1 Dec 2026",
    heading: crmHeading,
    record: crmRecord,
    sections: crmSections,
    content: [
      crmHeading + '\n' + crmRecord,
      ...crmSections.map(([heading, items]) => [heading, ...items.map(item => '- ' + item)].join('\n')),
    ].join('\n\n')
  },
  {
    "id": "index",
    "file": "02-resource-index.txt",
    "title": "Approved resource index",
    "category": "Source selection",
    "version": "Updated 2 Dec 2026",
    "content": "SIMULATION ONLY | CURRENT SOURCE INDEX\nApproved resources\nBeacon IT Repair consultation | Updated 2 December 2026\nThese are the only approved source links for this exercise. The Drive documents stand in for a consultancy's CRM and shared training library; they do not provide access to live systems.\nCurrent source files\nCRM snapshot - client BIR-026\nCurrent client context and intake notes, as of 1 December. The 30 November correction supersedes the earlier staff count. Owner estimates are not independently verified.\nConsultant Onboarding SOP v2.0\nCurrent policy, approved and effective 20 November. Controls assignment, preparation, first-note timing, review, and safe AI use.\nFirst-session note template\nCurrent practice template, approved 20 November. Use after a simulated conversation, not to invent outcomes before the meeting.\nSession Question Bank\nIndustry-neutral questions across eight categories, updated 2 December. Select and adapt questions using documented client context. Questions are suggestions, not client facts.\nAccess gaps\nNo work-email login, chat-channel URL, production CRM login, meeting link, or client contact details are provided. Ask the intake coordinator to confirm access. Do not invent links, credentials, or contact information.\nVersion control\nSuperseded SOP v1.0 is excluded from this public pack. Do not use its self-assignment or five-business-day note rules. An upload or modification timestamp is not evidence of policy approval.\n\nPUBLIC PRACTICE COPY\nApproved files in this pack:\n01-crm-snapshot.txt\n02-resource-index.txt\n03-session-question-bank.txt\n04-onboarding-sop.txt\n05-session-note-template.txt\nThese filenames replace private Drive links for this public exercise. No production-system access is provided.\n"
  },
  {
    "id": "questions",
    "file": "03-session-question-bank.txt",
    "title": "Session Question Bank",
    "category": "Suggested questions",
    "version": "v3.0 · 2 Dec 2026",
    "content": "SIMULATION SOURCE | VERSION 3.0 | 2 DECEMBER 2026\nSession Question Bank\nIndustry-neutral questions for business and technology consultations. Use this bank with the client record and current onboarding guidance; it does not contain client facts.\nSelect and adapt: Choose four to six questions that address the client’s stated goal and information gaps. Use relevant categories, not random selection. Keep questions open-ended and avoid asking for information already documented unless it needs confirmation.\nGoals and priorities\n* What would make this first conversation useful?\n* What is the most important issue or opportunity you want to work on?\n* What decision or change would you like this work to support?\nBusiness and customer context\n* What does the business provide, and who does it serve?\n* What do customers value most about working with you?\n* What has changed recently in demand, customer expectations, or the business?\nCurrent workflow\n* Walk me through a recent example, from the initial request to completion.\n* Which steps, if any, cause delays, repeated work, or inconsistent results?\n* What have you already tried, and what happened?\nPeople and handoffs\n* Who owns each step, and where does responsibility pass to someone else?\n* What information does the next person need to do their part?\n* How are missing information, exceptions, or unresolved issues handled?\n________________\nTools, information, and access\n* Which tools or records does the team use, and which is the source of truth?\n* Where is information missing, duplicated, outdated, or difficult to find?\n* What access restrictions or sensitive information must we account for?\nCapacity and constraints\n* What time, staffing, budget, or skills are available for a small improvement?\n* Are there deadlines, busy periods, or commitments we need to work around?\n* What must stay unchanged while the team tests a new approach?\nEvidence and measures of success\n* How do you know how well the process works today?\n* Which figures are recorded, and which are estimates or still unknown?\n* What observable change would indicate improvement, and when could we check it?\nNext steps and ownership\n* What is the smallest useful next step we could agree on?\n* Who needs to approve it, carry it out, and review the result?\n* What information or follow-up is needed before that step can begin?\nAdaptation rules\nUse the client’s terminology only when it appears in the approved record. Keep unknown details as questions. Label the output “Suggested questions” and retain the category so a consultant can trace the selection.\nFor example, “What information does the next person need?” can become “What information should the assigned consultant receive before the first meeting?” when that handoff is documented. Do not invent roles, systems, problems, or answers.\nThis bank supplements, but does not override, the current Consultant Onboarding SOP. Follow its confidentiality, scope, and documentation requirements. Do not request credentials or unnecessary sensitive information. Synthetic training material; no real client data."
  },
  {
    "id": "sop",
    "file": "04-onboarding-sop.txt",
    "title": "Onboarding procedure",
    "category": "Current policy",
    "version": "v2.0 · approved 20 Nov",
    "content": "SIMULATION ONLY | CURRENT GUIDANCE\nConsultant onboarding\nSOP v2.0 | Approved and effective 20 November 2026\nFictional operating guidance for the training simulation. Owner: Onboarding manager M-01. Status: Current. Supersedes v1.0, effective 1 August 2026. An archive upload date does not make an older policy current.\nBefore the first client session\n* The intake coordinator assigns the client to the appropriate consultant. Consultants do not self-assign cases.\n* Confirm the assignment and review the latest CRM snapshot, approved onboarding guidance, resource index, and Session Question Bank.\n* Separate client-reported estimates from verified observations. Record unanswered questions; do not fill gaps with assumptions.\nAccess and approved resources\nThe coordinator confirms access to work email, team chat, CRM, the training library, and shared resources. This simulation provides Google Drive source files only. There are no live CRM credentials, login links, or production accounts.\nIf a required file or system is unavailable, flag it for the coordinator. Never request device passwords or paste confidential client material into an unapproved AI tool.\nDuring the session\nConfirm the client's objective, map the current process, and agree a manageable next step. Use suggested questions from the Session Question Bank as prompts, not as established client facts. Do not promise software implementation, procurement, or performance gains.\nAfter the session\nSubmit the first session note to the CRM by the end of the next business day. Use the approved note template. A new consultant's first note must be reviewed by the onboarding manager before it is treated as the approved record.\nFor this exercise, draft the note in a separate practice document only. No live CRM submission is part of the activity.\nAI-assisted preparation\nUse only approved source files. Cite filenames, links, and source dates; use approval status and effective version to resolve policy currency. Flag missing or contradictory facts for the manager. A human reviewer checks the brief before employee use."
  },
  {
    "id": "note",
    "file": "05-session-note-template.txt",
    "title": "First-session note",
    "category": "After the meeting",
    "version": "v2.0 · approved 20 Nov",
    "content": "SIMULATION ONLY | BLANK PRACTICE TEMPLATE\nFirst-session note\nTemplate v2.0 | Approved 20 November 2026\nComplete after a simulated client conversation. Do not manufacture a meeting outcome from pre-meeting CRM notes. Save as a separate draft; this exercise does not write to a live CRM.\nSession record\nClient ID and business:\nMeeting date and duration:\nConsultant role ID:\nParticipants by role:\nClient objective:\nWhat was learned\nClient-reported facts and estimates:\nConsultant observations and supporting evidence:\nCurrent process and handoff issues:\nUnanswered questions or conflicting information:\nAgreed actions\nAction:\nResponsible role:\nDue date:\nEvidence or follow-up needed:\nResources and review\nSource files and links used:\nSensitive information removed or excluded:\nDraft prepared by:\nManager reviewer:\nReview status: Draft / Changes needed / Approved\nSubmission rule\nCurrent SOP v2.0 requires submission by the end of the next business day. The onboarding manager reviews a new consultant's first note. Any date above is a practice date, not an instruction to contact a real client."
  }
];
