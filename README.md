# Mathematics Professor — Academic Portfolio

A responsive, single-file static academic portfolio draft. All academic records, dates, examples, statistics and identity details are deliberately labeled placeholders, not real claims.

## Preview

Open `index.html` in a browser. For a local development server:

```bash
python -m http.server 8000
```

Then open http://localhost:8000 from this directory.

## Updating the professor's details

1. Update the professor's identity, affiliation, contact, summary, biography, statistics, and academic profile links in the `content.profile` object; the website and CV generator share that data. Replace the portrait slot with her approved photograph.
2. Edit the sample records in the `content` object near the end of `index.html`.
3. Replace empty statistics with verified figures, as of a specified date.
4. Replace the portrait slot with her approved photograph.
5. Add her approved academic CV, lecture resources, publication DOIs, and profile links using real URLs. No links are fabricated.
6. Ask approval before publishing identifiable student information.
7. Remove the draft banner and noindex directive only when the professor has approved the completed site.

## Deploy

This is a plain HTML/CSS/JavaScript website without third-party dependencies or API keys. Put `index.html` at the root of a GitHub repository and import that repository into Vercel as a static/Other project. There is no build step.

Interactive features: animated mathematical wireframe, surface selection, rotation controls, publication filtering, academic-level course tabs, supervision status filtering, mobile navigation, theme switching and accessible dialogs.

## CV & résumé generator

From **CV Builder**, select the academic CV or concise résumé, tailor the target role and summary, and choose which sections to include. The preview automatically uses the portfolio's current data. Export using browser Print / Save PDF, or direct downloads of editable Word (.docx) or plain text (.txt). The Word file is a valid OOXML document created locally in the browser without dependencies. Edits in the builder do not change the public portfolio. Keep the draft notices until all credentials are verified.

The résumé also supports export-only name, honorific, designation, highest qualification, specialization, location and professional phone. Academic education records are structured separately from appointments in the shared timeline. Marital status is optional, empty by default, and must be selected manually for a private export. Do not store or publish a permanent value in the public profile without the person's permission.

### Templates and direct PDF
Five layout presets are available: Academic Classic, Research Scholar, Academic Leadership, Modern Professional and ATS Minimal. These select a suggested document length, appropriate section order and corresponding visual treatment. Download PDF creates a paginated, selectable-text A4 document in the browser, with embedded subset DejaVu fonts and Unicode text mapping; no external service or API key is needed. For unsupported scripts use browser print or Word. The bundled font license is in FONT-LICENSE.txt.

The CV Builder initially opens with a clearly labeled fictional sample profile while the portfolio is a draft. Switch the CV information selector to Portfolio details to use the actual portfolio records instead. Demo details are never copied into the public biography, and all sample exports are labeled as fictional and not for submission.
