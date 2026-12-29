import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { marked } from 'marked';
import YAML from 'yaml';
import { featuredBy } from './homepage.mjs';
import { ROOT, email, esc, linkedIn } from './site-layout.mjs';

const cv = YAML.parse(readFileSync(join(ROOT, '_content/cv.yaml'), 'utf8'));
if (!existsSync(join(ROOT, 'cv', cv.pdf))) throw new Error(`Missing CV PDF: cv/${cv.pdf}`);

export const cvPage = { title: cv.title, meta_title: cv.meta_title, description: cv.description, path: 'cv/', active: 'about' };

const inline = (text) => marked.parseInline(text);
const list = (items) => `<ul>${items.map(item => `<li>${inline(item)}</li>`).join('\n')}</ul>`;
const section = (id, title, content) => `<section class="cv-section" aria-labelledby="cv-${id}">
    <h2 id="cv-${id}">${title}</h2>
    <div>${content}</div>
  </section>`;

function job({ role, company, dates, place, points, text }) {
  return `<article class="cv-job">
      <header><h3>${esc(role)} <span>${esc(company)}</span></h3><p class="cv-dates">${esc(dates)}</p></header>
      ${place ? `<p class="cv-place">${esc(place)}</p>` : ''}
      ${points ? list(points) : `<p>${esc(text)}</p>`}
    </article>`;
}

function project({ name, url, case_study: study, text }) {
  if (study && !existsSync(join(ROOT, 'case-studies', study, 'index.html'))) throw new Error(`Missing case study: ${study}`);
  const link = study
    ? `<a href="../case-studies/${study}/" data-event="case_study_click" data-content-id="${study}">${esc(name)}</a>`
    : url ? `<a href="${esc(url)}">${esc(name)}</a>` : esc(name);
  return `<div><dt>${link}</dt><dd>${esc(text)}</dd></div>`;
}

export const cvContent = () => `<main id="main" class="wrap cv">
  <header class="cv-head">
    <div>
      <h1>Mark Jason <em>Nastor</em></h1>
      <p class="cv-roles">${esc(cv.roles)}</p>
      <p class="cv-contact">
        <a href="mailto:${email}" data-event="email_click">${email}</a>
        <a href="${linkedIn}" data-event="linkedin_click">LinkedIn</a>
        <a href="../">Portfolio</a>
      </p>
      ${featuredBy(true, '../')}
    </div>
    <div class="cv-photo"><img src="../images/jason-portrait.jpg" width="640" height="800" alt="Mark Jason Nastor"></div>
  </header>
  ${section('summary', 'Summary', `<p>${inline(cv.summary)}</p>`)}
  ${section('achievements', 'Key achievements', list(cv.achievements))}
  ${section('experience', 'Professional experience', cv.experience.map(job).join('\n'))}
  ${section('skills', 'Technical expertise', `<dl class="cv-list">${cv.skills.map(project).join('\n')}</dl>`)}
  ${section('work', 'Selected Shopify and CRO work', `<dl class="cv-list">${cv.work.map(project).join('\n')}</dl>`)}
  ${section('earlier', 'Earlier web development', cv.earlier.map(job).join('\n'))}
  <a class="button cv-download" href="${esc(cv.pdf)}" download="${esc(cv.download_name)}" type="application/pdf" data-event="cv_download">Download CV <span aria-hidden="true">↓</span></a>
</main>`;
