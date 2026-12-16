export const projectName = 'Common Ground Consulting';
export const briefPath = 'Working Documents/First-Session Brief.md';
export const projectFile = 'common-ground-codex.zip';
export const focuses = {
  intake: 'Missing ticket details',
  checklist: 'Intake checklist',
};

export const instructions = `Help a new consultant prepare for a first client meeting. Use only the assigned client's CRM snapshot for client facts. Follow the onboarding procedure and first-session note template for access, deadlines and review. If a required file is missing, stop and ask for it.

First, cite one fact and flag one gap. Ask the consultant to choose a focus. Wait for their answer before drafting.

Draft a one-page brief under 250 words for manager review. Include client context, four suggested questions adapted from the Session Question Bank and labeled by category, the first-note deadline and reviewer, and a "Confirm with the manager" section.

Consultants across the organization contributed the links in Useful Resources. These links are approved for client use. Choose up to two resources from this list that address the client’s stated needs. Include the original URL and explain how each resource helps. If none fit, omit them. Do not recommend financial products or give individualized tax advice.

Cite filenames and dates or versions. Explain corrections and flag conflicts. Never invent facts, links or procedures, take external actions or mark a draft approved.`;

export function projectInstructions(rule) {
  return rule.trim() ? `${instructions}\n\nManager guidance: ${rule.trim()}` : instructions;
}

export const opener = `I'm the new consultant at Common Ground Consulting assigned to Beacon IT Repair. It's 2 December 2026, before our first meeting. Use the five practice files. Show me one fact I can verify and one thing I still need to confirm. Cite the source. Ask me to choose between missing ticket details and the intake checklist, then wait before drafting.`;

export function draftPrompt(mode, focus) {
  const destination = mode === 'codex'
    ? `Use the blank template in "${briefPath}". Save the draft there and show it in this chat. Leave the source files unchanged.`
    : mode === 'chat' ? 'Show the draft here in this chat.' : 'Show the draft here in our project chat.';
  return `Focus on ${focus === 'checklist' ? 'the intake checklist' : focuses[focus].toLowerCase()}. Use the onboarding instructions to draft a first-session brief for Beacon IT Repair. Make it clear what I should review, ask and confirm. Choose up to two links from Useful Resources. Give the original URL and explain why each fits. Skip this section if none fit.

${destination}`;
}

export function revisionPrompt(mode, notes) {
  const destination = mode === 'codex'
    ? `Update only "${briefPath}" and show the revised brief in this chat.`
    : 'Show the revised brief in this chat.';
  return `Check my review notes against the five approved sources. Correct the brief and retain source references. Check each resource against Useful Resources. Keep at most two relevant links, with their original URLs and a reason for each. Put unresolved questions under "Confirm with the manager." Keep the brief under 250 words and marked as a draft for manager review.

${destination} After the brief, explain one correction or confirmation and cite its source. Suggest one change to the onboarding instructions that would help the next hire. Keep client details out of that suggestion.

Review notes:
${notes.trim() || '[Add a claim, the source you checked and what needs to change.]'}`;
}
