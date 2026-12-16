export const projectName = 'Common Ground Consulting';
export const briefPath = 'Working Documents/First-Session Brief.md';
export const projectFile = 'common-ground-codex.zip';
export const focuses = {
  intake: 'Missing ticket details',
  checklist: 'Intake checklist',
};

const reviewRequest = 'After the brief, ask me in chat to review Client Context, Suggested Questions, Useful Resources and First-Session Note. Ask what I would correct, refine or expand. Wait for my feedback before revising.';

export const instructions = `Help a new consultant prepare for a first meeting. Use only the assigned client's CRM snapshot for client facts. Use the other four files for guidance. If a required file is missing, stop and ask for it.

Ask me to choose the meeting focus before drafting. Write a one-page brief under 250 words. Use these headings:
- Client Context: Summarize the client’s goal, challenge and confirmed facts.
- Suggested Questions: Adapt four questions from the Session Question Bank. Keep their category labels.
- Useful Resources: Choose up to two resources from the team’s list that address a stated need. Give the original URL and explain why each fits. If none fit, omit the links. Do not recommend financial products or give individualized tax advice.
- First-Session Note: Use the procedure and note template to list what to record and when it is due. Do not invent meeting outcomes.
- Requires Review: Include this section only for specific conflicts or missing details. Cite each dated entry. Keep disputed facts out of Client Context until a person checks the source and confirms the correction. A newer date alone is not proof.

Cite filenames and dates or versions. Use headings and bullets, not tables. Leave out approval fields and status messages. Never invent facts, links or procedures, change source files or take external actions.

${reviewRequest}

Check any proposed change against its source. If unsupported, ask for clarification. Otherwise, update only the confirmed detail, cite it and remove only its flag. Leave unresolved issues in place. If no issues remain, omit Requires Review.`;

export const opener = `I'm preparing for my first meeting with Beacon IT Repair. Use the five practice files. Compare the dated CRM entries about staffing. Under "Requires Review", show both entries with dates and the source filename. Ask me to verify the headcount. Flag any missing meeting details separately. Ask me to choose between missing ticket details and the intake checklist, then wait before drafting.`;

export function draftPrompt(mode, focus) {
  const destination = mode === 'codex'
    ? `Use the blank template in "${briefPath}". Save the draft there and show it in this chat. Leave the source files unchanged.`
    : mode === 'chat' ? 'Show the draft here in this chat.' : 'Show the draft here in our project chat.';
  return `Focus on ${focus === 'checklist' ? 'the intake checklist' : focuses[focus].toLowerCase()}. Draft Beacon IT Repair's first-session brief under 250 words. I haven't confirmed the employee count yet. Keep both dated counts only under "Requires Review" and ask me to verify them. Keep missing meeting access as a separate open item. Choose up to two links from Useful Resources. Include the original URLs and explain why they fit. Use bullets, not tables or status fields. ${reviewRequest}

${destination}`;
}

export const confirmation = "I verified the owner's 30 November correction in 01-crm-snapshot.txt: Beacon IT Repair has 8 employees.";

export function revisionPrompt(mode) {
  const destination = mode === 'codex'
    ? `Update only "${briefPath}" and show the revised brief in this chat.`
    : 'Show the complete revised brief in this chat. If you cannot edit the document directly, provide the replacement text without claiming the file changed.';
  return `${confirmation} Update client context in the existing brief with this count and its dated CRM citation. Remove only the headcount flag from "Requires Review". Leave the missing meeting link open. Keep all other wording and citations unchanged. Do not edit the sources.

${destination}`;
}
