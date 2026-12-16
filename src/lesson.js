export const projectName = 'Common Ground Consulting';
export const briefPath = 'Working Documents/First-Session Brief.md';
export const projectFile = 'common-ground-codex.zip';
export const focuses = {
  intake: 'Intake Process',
  missing: 'Missing Ticket Information',
};
const chooseFocus = `Ask me to choose one of two priorities: ${focuses.intake} or ${focuses.missing}. Do not suggest other priorities. Wait for my choice before drafting.`;
const tailorBrief = 'Tailor the suggested questions and useful resources to my choice.';

export const checklist = [
  ['Employee count verified', 'Resolved'],
  ['Client overview provided', 'Resolved'],
  ['Relevant questions and resources provided', 'Resolved'],
];
export const checklistText = checklist.map(([item, status]) => `- ${item}: ${status}`).join('\n');
const finish = `End the updated brief with exactly this checklist, then stop. Do not include an email, commentary, questions or next steps. Wait for a separate message from me asking you to draft the client email.

Checklist
${checklistText}`;
const reviewRequest = 'After the first draft only, ask me in chat to review Client Context, Suggested Questions, Useful Resources and First-Session Note, then verify the employee count against the CRM. Wait for my confirmation.';

export const instructions = `Help a new consultant prepare for a first meeting. Use only the assigned client's CRM snapshot for client facts. Use the other four files for guidance. If a required file is missing, stop and ask for it.

Treat the brief and the email as separate requests. Do not draft or preview an email while preparing or updating the brief. The template, examples in files and my confirmation of the employee count are not email requests.

Only after I verify the brief and explicitly ask for an email in a new message, fill in the client email template in 05-templates.txt. Use 01-crm-snapshot.txt for the names and appointment details and the updated brief for the session overview. If a required detail is missing, ask me rather than guessing. Return only the draft in chat, without citations, staffing history or internal notes. Never send or schedule anything.

If I have already selected ${focuses.intake} or ${focuses.missing}, use that priority without asking again. Otherwise: ${chooseFocus}

${tailorBrief} For ${focuses.intake}, follow a request from first contact to technician assignment. For ${focuses.missing}, investigate which details are missing and how that affects technicians.

Write a one-page brief under 250 words. Use these headings:
- Client Context: Summarize the client’s goal, challenge and confirmed facts.
- Suggested Questions: Adapt four questions from the Session Question Bank. Keep their category labels.
- Useful Resources: Choose up to two resources from the team’s list that address a stated need. Give the original URL and explain why each fits. If none fit, omit the links. Do not recommend financial products or give individualized tax advice.
- First-Session Note: Use the procedure and first-session note in 05-templates.txt to list what to record and when it is due. Do not invent meeting outcomes.
- Requires Review (first draft only): Show only the conflicting employee counts, their dates and the CRM filename. Keep the count out of Client Context until I verify the correction. Do not add other review items.

Cite filenames and dates or versions. Use headings and bullets. Never invent facts, links or procedures, edit sources or take external actions.

${reviewRequest}

Check my answer against the owner’s explicit correction, not just the newer date. If it does not match, ask me to recheck the CRM. Once confirmed, add the count and dated citation to Client Context, remove Requires Review and keep the rest of the brief intact. ${finish}`;

export const emailPrompt = `Draft a consultation confirmation for Beacon IT Repair using the client email template in 05-templates.txt.

Use 01-crm-snapshot.txt for the client and consultant names, date, time, time zone, duration and exact meeting link. Introduce the consultant and summarize the session in one sentence using the updated brief.

Keep it warm and professional. Omit employee counts and internal notes. Show only the draft here for my review. Do not send it.`;

export const emailInstruction = `For future consultations, automatically draft a client confirmation email using the email template in 05-templates.txt and the assigned client’s CRM record. Flag missing information rather than inventing it. Present the email for my review. Never send it automatically.`;

export function draftPrompt(mode, focus) {
  const priority = focuses[focus] ? `My priority is ${focuses[focus]}.` : chooseFocus;
  const destination = mode === 'codex'
    ? `Use the blank template in "${briefPath}". Save the draft there and show it in this chat. Leave the source files unchanged.`
    : mode === 'chat' ? 'Show the draft here in this chat.' : 'Show the draft here in our project chat.';
  return `${priority} ${tailorBrief}

Use the five practice files to draft Beacon IT Repair's first-session brief under 250 words. Keep both dated employee counts only under "Requires Review" until I confirm the correction. Cite the CRM filename. Include up to two relevant links from Useful Resources with their original URLs and why they fit. Use bullets. ${reviewRequest}

${destination}`;
}

export const confirmation = "I verified the owner's 30 November correction in 01-crm-snapshot.txt: Beacon IT Repair has 8 employees.";

export function revisionPrompt(mode) {
  const destination = mode === 'codex'
    ? `Update only "${briefPath}" and show the revised brief in this chat.`
    : 'Show the complete revised brief in this chat. If you cannot edit the document directly, provide the replacement text without claiming the file changed.';
  return `${confirmation} Add the verified count and dated CRM citation to Client Context. Remove the entire "Requires Review" section. Keep the rest of the brief unchanged and under 250 words. Do not edit the sources.

${destination} ${finish}`;
}
