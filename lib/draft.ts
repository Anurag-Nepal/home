/** What is typed in the contact form, mirrored on the laptop screen. Never leaves the page. */
export const draft = { name: '', email: '', message: '', version: 0 };

export function updateDraft(field: string, value: string) {
  if (field !== 'name' && field !== 'email' && field !== 'message') return;
  draft[field] = value;
  draft.version++;
}

export function clearDraft() {
  draft.name = draft.email = draft.message = '';
  draft.version++;
}
