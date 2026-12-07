// SPDX-License-Identifier: GPL-2.0-only
// The calling-convention, JSON API and source pages: the landing page's former sections.
import { snapshotPath, withBase } from './paths.mjs';
import { referenceCopy, secondResult } from './reference.mjs';
import { keepTableHeadsVisible } from './table-head.mjs';

const { t } = window.ZaryobI18n;
const $ = id => document.getElementById(id);
const rootPath = document.querySelector('meta[name="site-root"]').content;
const sitePath = path => withBase(rootPath, path);
const entryPath = sitePath(document.documentElement.lang === 'tr' ? 'tr/' : '');
keepTableHeadsVisible(document.querySelectorAll('.table-scroll > table'));
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

try {
  const response = await fetch(sitePath('data/manifest.json'));
  if (!response.ok) throw new Error(t('Could not read {url} (HTTP {status}).', { url: 'data/manifest.json', status: response.status }));
  const manifest = await response.json();
  const copy = referenceCopy(window.ZaryobI18n.language);
  const locations = a => [...a.registers, ...(a.stack_slots ?? []).map(n => `${t('Stack')} (${n})`)].join(', ');
  const rows = $('convention-rows');
  if (rows) rows.innerHTML = manifest.architectures.map(a =>
    `<tr><th scope="row"><a href="${esc(entryPath + '?' + new URLSearchParams({ arch: a.id, kernel: manifest.latest }))}">${esc(a.label)}</a></th><td>${esc(a.instruction)}</td><td>${esc(a.nr)}</td><td>${esc(a.result)}</td><td>${esc(secondResult(a.id))}</td><td>${esc(a.id === 'x64' ? 'rcx, r11' : copy.notCatalogued)}</td><td>${esc(locations(a))}</td><td>${esc(a.error_flag ?? '—')}</td></tr>`
  ).join('');
  const download = sitePath(snapshotPath(manifest, manifest.latest, 'x64.json'));
  if ($('bulk-link')) $('bulk-link').href = download;
  if ($('api-example')) $('api-example').textContent = `curl '${location.origin}${download}'`;
  if ($('api-jq-example')) $('api-jq-example').textContent = `curl '${location.origin}${download}' | jq '.syscalls[] | select(.name == "read")'`;
  if ($('snapshot-sources')) $('snapshot-sources').href = sitePath(snapshotPath(manifest, manifest.latest, 'sources.json'));
} catch (error) {
  const alert = $('library-error');
  if (alert) { alert.textContent = error.message; alert.hidden = false; }
}
