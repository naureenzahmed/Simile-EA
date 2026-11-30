import { getData, commit } from '../store.js';
import { isReadOnly } from '../readOnly.js';
import { notesBoxHtml } from '../notesBox.js';
import { escapeHtml, withBoldHeadings } from '../utils.js';
import { BOARD_SECTIONS } from '../seed.js';

// Subheadings inside the Home text boxes, shown in bold when reading.
const HOME_HEADINGS = ['Caring for the Craft:', 'Building a World-changing Technology Product:'];
const homeHtml = (text) => withBoldHeadings(text, HOME_HEADINGS);

// The Home page's text sections, in order. Each is a full-width card, listed in the table of contents.
const HOME_SECTIONS = [
  { key: 'background', id: 'home-background', label: 'Background', placeholder: 'Where I come from and what I have worked on.' },
  { key: 'experience', id: 'home-contradiction', label: 'My Contradiction', placeholder: '' },
  { key: 'goals', id: 'home-success', label: 'My Consistent Success Denominator', placeholder: '' },
  { key: 'why', id: 'home-why', label: 'Why I Built This', placeholder: 'What this site is for and why I made it.' },
];

export function renderCover(container) {
  const data = getData();
  data.home = data.home || { background: '', experience: '', goals: '', why: '' };
  const home = data.home;
  const pages = buildManifest(data);

  container.innerHTML = `
    <div class="ro-note ${isReadOnly() ? '' : 'editing'}" role="note">
      ${isReadOnly()
        ? '<strong>This is a read-only file.</strong> You can browse every page, but nothing can be changed. Click <b>Edit</b> at the top right of the page to make changes.'
        : '<strong>You are editing.</strong> Changes save in this browser only. Click <b>Done editing</b> at the top right of the page to go back to read-only.'}
    </div>
    <div class="page-title">Executive Assistant to COO at Simile</div>

    <div class="card doc-card home-about home-toc" id="home-contents">
      <h4 style="margin:0 0 6px;">Table of Contents</h4>
      <ol class="home-toc-list">
        ${[...HOME_SECTIONS, { id: 'home-pages', label: 'Pages' }].map((p) => `<li><a href="#/home?anchor=${p.id}">${escapeHtml(p.label)}</a></li>`).join('')}
      </ol>
    </div>

    ${HOME_SECTIONS.map((p) => `
      <div class="card doc-card home-about" id="${p.id}">
        <h4 style="margin:0 0 4px;">${escapeHtml(p.label)}</h4>
        <div class="notes-box notes-view" data-home-view="${p.key}">${homeHtml(home[p.key] || '')}</div>
        <textarea class="notes-box notes-edit" data-home="${p.key}" placeholder="${p.placeholder}">${escapeHtml(home[p.key] || '')}</textarea>
      </div>
    `).join('')}

    <h4 id="home-pages" style="margin: 24px 0 4px;">Pages</h4>
    <div class="section-desc" style="margin: 0 0 12px;">Jump to any page or section below.</div>
    <div class="cover-grid">
      ${pages.map((p) => `
        <div class="card cover-card">
          <a class="cover-page-title" href="#/${p.key}">${escapeHtml(p.label)}</a>
          ${notesBoxHtml(p.key, { compact: true })}
          ${p.subsections.length ? `
            <ul class="cover-sublist">
              ${p.subsections.map((s) => `<li><a href="#/${p.key}?anchor=${encodeURIComponent(s.id)}">${escapeHtml(s.label)}</a></li>`).join('')}
            </ul>
          ` : ''}
        </div>
      `).join('')}
    </div>
  `;

  // Everything saves as you type. Each box grows to fit its text, so nothing hides behind a scrollbar.
  const boxes = [...container.querySelectorAll('.home-about [data-home]')];
  const fit = () => {
    if (!boxes[0]?.isConnected) return;
    boxes.forEach((el) => { el.style.height = 'auto'; });
    boxes.forEach((el) => { el.style.height = `${Math.max(110, el.scrollHeight + 2)}px`; });
  };
  fit();
  requestAnimationFrame(fit);
  document.fonts?.ready.then(fit);
  window.addEventListener('resize', fit);
  container.querySelectorAll('[data-home]').forEach((el) => {
    el.addEventListener('input', () => {
      home[el.dataset.home] = el.value;
      container.querySelector(`[data-home-view="${el.dataset.home}"]`).innerHTML = homeHtml(el.value);
      commit();
      fit();
    });
  });
}

function buildManifest(data) {
  return [
    {
      key: 'coo', label: 'Office of COO',
      subsections: [
        { id: 'coo-calendar', label: 'Calendar' },
        { id: 'coo-inbox', label: 'Inbox' },
        { id: 'coo-inquiries', label: 'Inquiries' },
        { id: 'coo-sprint', label: 'Current Sprint' },
        { id: 'coo-past', label: 'Past Sprints' },
        { id: 'coo-sprint-calendar', label: 'Sprint Calendar' },
      ],
    },
    {
      key: 'roadmap', label: 'GTM Roadmap',
      subsections: [
        { id: 'roadmap-timeline-section', label: 'Timeline / List / Board' },
        { id: 'roadmap-clients', label: 'Client Materials' },
        { id: 'roadmap-okr-section', label: 'OKRs' },
        { id: 'roadmap-calendar-section', label: 'Calendar' },
        { id: 'roadmap-tracked-goals', label: 'Tracked Goals' },
      ],
    },
    {
      key: 'pipeline', label: 'Pipeline & Forecasts',
      subsections: [
        { id: 'pipeline-revenue', label: 'Revenue' },
        { id: 'target-accounts', label: 'Target Accounts' },
        { id: 'lead-lists', label: 'Lead Lists' },
        { id: 'pipeline-glance', label: 'At a Glance' },
      ],
    },
    {
      key: 'schedule', label: 'Schedule Management',
      subsections: [
        { id: 'schedule-leadership', label: 'Leadership Schedule Management' },
        { id: 'schedule-team', label: 'Team Management' },
        { id: 'ops-milestones', label: 'Key Milestones This Week' },
        { id: 'ops-availability', label: 'Availability' },
        { id: 'ops-teams', label: 'Team Composition' },
      ],
    },
    {
      key: 'boardInvestor', label: 'Board & Investor Support',
      subsections: BOARD_SECTIONS.map((s) => ({ id: s.id, label: s.title })),
    },
    {
      key: 'events', label: 'Events & Offsites',
      subsections: [{ id: 'events-contents', label: 'Table of Contents' }, ...data.events.map((e) => ({ id: e.id, label: e.name || 'Untitled event' }))],
    },
    {
      key: 'documentation', label: 'Documentation',
      subsections: data.docs.map((s) => ({ id: s.id, label: s.title })),
    },
    {
      key: 'recruitment', label: 'Special Project: Talent Pipeline',
      subsections: data.recruitment.filter((s) => !s.isIntro).map((s) => ({ id: s.id, label: s.title })),
    },
  ];
}
