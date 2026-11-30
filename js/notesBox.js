import { getData, commit } from './store.js';
import { escapeHtml, withBoldHeadings } from './utils.js';
import { NOTE_HEADINGS } from './seed.js';

// The note as HTML, with its section headings in bold.
const noteHtml = (text) => withBoldHeadings(text, NOTE_HEADINGS);

// One note per page, stored in data.pageNotes[pageKey]. The same note shows at the top of the page
// and on that page's card on Home, so editing either one changes both.
export function notesBoxHtml(pageKey, { compact = false } = {}) {
  const value = getData().pageNotes?.[pageKey] || '';
  // Read-only shows the formatted note; editing shows the plain text box.
  const box = `
    <div class="notes-box notes-view ${compact ? 'cover-notes' : ''}" data-note-view="${pageKey}">${value ? noteHtml(value) : '<span class="notes-empty">No notes yet.</span>'}</div>
    <textarea class="notes-box notes-edit ${compact ? 'cover-notes' : ''}" id="${compact ? 'card' : 'page'}-notes-${pageKey}" data-page-note="${pageKey}" placeholder="No notes yet." aria-label="Notes">${escapeHtml(value)}</textarea>`;
  return compact ? box : `
    <div class="page-notes-wrap">
      <div class="section-label">Notes</div>
      ${box}
    </div>
  `;
}

// Save notes as you type, wherever the box is.
export function startNotesSync() {
  document.addEventListener('input', (e) => {
    const box = e.target.closest?.('[data-page-note]');
    if (!box) return;
    const data = getData();
    data.pageNotes = data.pageNotes || {};
    data.pageNotes[box.dataset.pageNote] = box.value;
    commit();
    document.querySelectorAll(`[data-page-note="${box.dataset.pageNote}"]`).forEach((other) => {
      if (other !== box) other.value = box.value;
    });
    document.querySelectorAll(`[data-note-view="${box.dataset.pageNote}"]`).forEach((view) => {
      view.innerHTML = box.value ? noteHtml(box.value) : '<span class="notes-empty">No notes yet.</span>';
    });
  });
}
