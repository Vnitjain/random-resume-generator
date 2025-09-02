// random-resumes.ts
//
// Quick + dirty random resume generator in one file
// Usage:
//   npm i puppeteer faker
//   npx ts-node random-resumes.ts

import puppeteer from "puppeteer";
import { faker } from "@faker-js/faker";
import fs from "fs/promises";

// create a random resume as HTML string
function makeResumeHtml(): string {
    const name = faker.person.fullName();
    const title = faker.person.jobTitle();
    const email = faker.internet.email();
    const phone = faker.phone.number();
    const summary = faker.lorem.sentences(3);

    // random jobs
    const jobs = Array.from({ length: faker.number.int({ min: 2, max: 5 }) }, () => {
        return {
            company: faker.company.name(),
            position: faker.person.jobTitle(),
            start: faker.date.past({ years: 10 }).getFullYear(),
            end: Math.random() > 0.5 ? "Present" : faker.date.past().getFullYear(),
            desc: faker.lorem.sentences(2),
        };
    });

    // random education
    const school = faker.company.name() + " University";
    const degree = faker.person.jobArea() + " Degree";

    return `
  <!doctype html>
  <html>
  <head>
    <meta charset="utf-8"/>
    <style>
      body { font-family: Arial, sans-serif; padding: 32px; line-height:1.4; }
      h1 { margin: 0; }
      h2 { margin-top: 24px; border-bottom: 1px solid #ddd; }
      .job, .edu { margin-bottom: 12px; }
      .company { font-weight: bold; }
      .dates { font-size: 0.9em; color: #555; }
    </style>
  </head>
  <body>
    <h1>${name}</h1>
    <div><strong>${title}</strong></div>
    <div>${email} · ${phone}</div>

    <h2>Summary</h2>
    <p>${summary}</p>

    <h2>Experience</h2>
    ${jobs.map(j => `
      <div class="job">
        <div class="company">${j.position} @ ${j.company}</div>
        <div class="dates">${j.start} – ${j.end}</div>
        <p>${j.desc}</p>
      </div>
    `).join("")}

    <h2>Education</h2>
    <div class="edu">
      <div class="company">${school}</div>
      <div class="dates">${degree}</div>
    </div>
  </body>
  </html>
  `;
}

async function main() {
    await fs.mkdir("out", { recursive: true });
    const browser = await puppeteer.launch({ headless: "new" });

    try {
        for (let i = 1; i <= 3; i++) { // generate 3 resumes
            const page = await browser.newPage();
            const html = makeResumeHtml();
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
