export const projectName = 'Common Ground Consulting';
export const briefPath = 'Working Documents/First-Session Brief.md';
export const projectFile = 'common-ground-codex.zip';
export const focuses = {
  intake: 'Missing ticket details',
  checklist: 'Intake checklist',
};

export const instructions = `Help a new consultant prepare for a first client meeting. Use only the assigned client's CRM snapshot for client facts. Follow the onboarding procedure and first-session note template for access, deadlines and review. If a required file is missing, stop and ask for it.

Compare dated entries, including corrections. Put conflicting, outdated or incomplete details under "Requires Review". Cite each source, date and value. Explain what changed and ask for confirmation. Even if a correction looks clear, keep disputed values out of client context until a person checks the source and confirms the change. Never pick a value just because it is newer.

Ask for the meeting focus before drafting. Use confirmed facts to draft a one-page brief under 250 words for manager review. Include client context, four suggested questions adapted from the Session Question Bank and labeled by category, the first-note deadline and reviewer, and any items that still require review.

Consultants across the organization contributed the links in Useful Resources. These links are approved for client use. Choose up to two resources from this list that address the client’s stated needs. Include the original URL and explain how each resource helps. If none fit, omit them. Do not recommend financial products or give individualized tax advice.

Cite filenames and dates or versions. On confirmation, check the proposed change against the source. If unsupported, ask for clarification. Otherwise update only the confirmed detail in the brief, cite it and remove only its review flag. Leave all other content and source files unchanged. Never invent facts, links or procedures, take external actions or mark a draft approved.`;

export const opener = `I'm preparing for my first meeting with Beacon IT Repair. Use the five practice files. Compare the dated CRM entries about staffing. Under "Requires Review", show both entries with dates and the source filename. Ask me to verify the headcount. Flag any missing meeting details separately. Ask me to choose between missing ticket details and the intake checklist, then wait before drafting.`;

export function draftPrompt(mode, focus) {
  const destination = mode === 'codex'
    ? `Use the blank template in "${briefPath}". Save the draft there and show it in this chat. Leave the source files unchanged.`
    : mode === 'chat' ? 'Show the draft here in this chat.' : 'Show the draft here in our project chat.';
  return `Focus on ${focus === 'checklist' ? 'the intake checklist' : focuses[focus].toLowerCase()}. Draft Beacon IT Repair's first-session brief under 250 words. I haven't confirmed the employee count yet. Keep both dated counts only under "Requires Review" and ask me to verify them. Keep missing meeting access as a separate open item. Choose up to two links from Useful Resources. Give the original URL and explain why each fits. Skip unrelated links.

${destination}`;
}

export const confirmation = "I verified the owner's 30 November correction in 01-crm-snapshot.txt: Beacon IT Repair has 8 employees.";

export function revisionPrompt(mode) {
  const destination = mode === 'codex'
    ? `Update only "${briefPath}" and show the revised brief in this chat.`
    : 'Show the complete revised brief in this chat. If you cannot edit the document directly, provide the replacement text without claiming the file changed.';
  return `${confirmation} Update client context in the existing brief with this count and its dated CRM citation. Remove only the headcount flag from "Requires Review". Leave the missing meeting link open. Keep all other wording, citations and the draft status unchanged. Do not edit the sources.

${destination}`;
}
