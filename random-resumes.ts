// random-resumes-layouts.ts
//
// Random resume generator with randomized layouts
//
// Usage:
//   npm i puppeteer @faker-js/faker
//   npx ts-node random-resumes-layouts.ts

import puppeteer from "puppeteer";
import { faker } from "@faker-js/faker";
import fs from "fs/promises";

function makeResumeData() {
  const name = faker.person.fullName();
  const title = faker.person.jobTitle();
  const email = faker.internet.email();
  const phone = faker.phone.number();
  const summary = faker.lorem.sentences(3);

  const jobs = Array.from({ length: faker.number.int({ min: 2, max: 5 }) }, () => ({
    company: faker.company.name(),
    position: faker.person.jobTitle(),
    start: faker.date.past({ years: 10 }).getFullYear(),
    end: Math.random() > 0.5 ? "Present" : faker.date.past().getFullYear(),
    desc: faker.lorem.sentences(2),
  }));

  const school = faker.company.name() + " University";
  const degree = faker.person.jobArea() + " Degree";

  return { name, title, email, phone, summary, jobs, school, degree };
}

// Layout 1: Classic single column
function layoutOne(d: ReturnType<typeof makeResumeData>): string {
  return `
  <h1>${d.name}</h1>
  <div><strong>${d.title}</strong></div>
  <div>${d.email} · ${d.phone}</div>
  <h2>Summary</h2>
  <p>${d.summary}</p>
  <h2>Experience</h2>
  ${d.jobs.map(j => `
    <div><b>${j.position}</b> @ ${j.company} <span>(${j.start} – ${j.end})</span><br/>
    <small>${j.desc}</small></div>`).join("")}
  <h2>Education</h2>
  <div>${d.school} — ${d.degree}</div>
  `;
}

// Layout 2: Two-column (left = info, right = content)
function layoutTwo(d: ReturnType<typeof makeResumeData>): string {
  return `
  <div class="two-col">
    <aside>
      <h1>${d.name}</h1>
      <div>${d.title}</div>
      <hr/>
      <div>${d.email}<br/>${d.phone}</div>
    </aside>
    <main>
      <h2>Summary</h2>
      <p>${d.summary}</p>
      <h2>Experience</h2>
      ${d.jobs.map(j => `<div><b>${j.position}</b> @ ${j.company}<br/><small>${j.start} – ${j.end}</small><p>${j.desc}</p></div>`).join("")}
      <h2>Education</h2>
      <div>${d.school} — ${d.degree}</div>
    </main>
  </div>
  `;
}

// Layout 3: Header bar
function layoutThree(d: ReturnType<typeof makeResumeData>): string {
  return `
  <div class="header-bar">
    <div class="left"><h1>${d.name}</h1><div>${d.title}</div></div>
    <div class="right">${d.email} · ${d.phone}</div>
  </div>
  <section>
    <h2>Summary</h2><p>${d.summary}</p>
    <h2>Experience</h2>
    ${d.jobs.map(j => `<p><b>${j.position}</b>, ${j.company} (${j.start} – ${j.end})<br/>${j.desc}</p>`).join("")}
    <h2>Education</h2>
    <p>${d.school} — ${d.degree}</p>
  </section>
  `;
}

const CSS = `
body { font-family: Arial, sans-serif; padding: 28px; line-height:1.4; }
h1 { margin: 0; }
h2 { margin-top: 18px; border-bottom: 1px solid #ccc; font-size: 16px; }
p { margin: 6px 0; }

/* two-column */
.two-col { display: grid; grid-template-columns: 200px 1fr; gap: 24px; }
.two-col aside { border-right: 2px solid #eee; padding-right: 12px; }
.two-col main h2 { border-bottom: 1px solid #ddd; }

/* header bar */
.header-bar { display: flex; justify-content: space-between; align-items: center; padding: 12px; background: #f3f4f6; margin-bottom: 16px; }
.header-bar h1 { margin: 0; font-size: 22px; }
.header-bar .right { font-size: 12px; color: #333; }
`;

async function main() {
  await fs.mkdir("out", { recursive: true });
  const browser = await puppeteer.launch({ headless: "new" });

  const layouts = [layoutOne, layoutTwo, layoutThree];

  try {
    for (let i = 1; i <= 10; i++) {
      const d = makeResumeData();
      const layoutFn = layouts[Math.floor(Math.random() * layouts.length)];
      const html = `
      <!doctype html><html><head><style>${CSS}</style></head><body>
      ${layoutFn(d)}
      </body></html>`;
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: "networkidle0" });
      const file = `out/resume_${i}.pdf`;
      await page.pdf({ path: file, format: "A4", printBackground: true });
      console.log("✔ wrote", file);
      await page.close();
    }
  } finally {
    await browser.close();
  }
}

main();
