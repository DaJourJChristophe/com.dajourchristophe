# How to add a project

About 10 minutes. You edit one or two files, preview locally, then commit.

There are two ways to show a project on the site:

| | What it looks like | Files | Time |
|---|---|---|---|
| **A. Project row** | A row under the featured case study, like Pace. Links to GitHub, a demo or a write-up. | `template/partials/_editorial.pug` | 5 min |
| **B. Featured case study** | The big image card and the full case-study panel (Cycle Philly today). | `_editorial.pug` and `src/client/page-controller.ts` | 15 min |

---

## A. Add a project row

1. Open `template/partials/_editorial.pug` and find the `a.work-row` block for Pace (in the `section.selected-work` part).
2. Copy the whole block and paste it right below. Keep the indentation (4 spaces before `a.work-row`).
3. Change the five values:

```pug
    a.work-row(
      href='https://github.com/DaJourJChristophe/your-repo',
      target='_blank', rel='noopener noreferrer')
      span.work-heading
        span.project-category Open source, Python
        span.work-name Project name
      span.work-desc
        | One or two sentences: what it does and what it achieved.
      span.work-link
        | View the code on GitHub
        span.sr-only  (opens in a new tab)
```

- `href`: where the row links to.
- `project-category`: a short context line, for example "Open source, C++" or "Client project, 2026".
- `work-name`: the project name. It shows in uppercase automatically.
- `work-desc`: what it does and the result, ideally under 30 words.
- `work-link`: the link text, for example "View the code on GitHub" or "Read the write-up".

Rows appear in the order they are in the file, so put the strongest project first.

---

## B. Replace or update the featured case study

### 1. Add the images

Put three files in `assets/img/` (replace `myproject` with your project name):

- `myproject.webp`, 1000 × 750 px
- `myproject-640.webp`, 640 × 480 px
- `myproject.jpg`, 1000 × 750 px (fallback for old browsers)

With ImageMagick:

```bash
magick photo.jpg -resize 1000x750^ -gravity center -extent 1000x750 -quality 80 assets/img/myproject.webp
magick photo.jpg -resize 640x480^  -gravity center -extent 640x480  -quality 80 assets/img/myproject-640.webp
magick photo.jpg -resize 1000x750^ -gravity center -extent 1000x750 -quality 82 assets/img/myproject.jpg
```

Colour photos are fine: the site shows them in black and white automatically.

### 2. Update the card on the page

In `template/partials/_editorial.pug`, inside `button.project-feature`, change:

- the three image paths (`bikes-640.webp`, `bikes.webp`, `bikes.jpg`) to your files
- `alt`: one sentence describing the image
- `figcaption`: place and year, for example "Philadelphia, 2026"
- `project-category`, `project-name` and `project-summary`

### 3. Update the case-study panel

In `src/client/page-controller.ts`, find `renderExperienceSection()`. Inside the `<article class="case">` block, change:

- the image paths, `alt` and `figcaption` (same as step 2)
- `<h2 class="name">`: project name
- `<h3 class="subhero">`: one-line summary
- the two `<p class="text">` paragraphs: the problem, what you built, the result
- the `<li>` items in `<ul class="tags">`: 2 to 4 focus areas

Leave the "Experience" timeline below the case study as it is.

---

## Preview and publish

```bash
npm run serve        # builds, then opens the site at http://localhost:3000
npm test             # runs the automated checks
```

Check the new project on desktop and on a phone-sized window, then commit and open a pull request as usual.

## Optional: tell Google about it

For an open-source project, copy the `SoftwareSourceCode` block for Pace in `template/partials/_head.pug`, then change the name, description, `codeRepository` and `programmingLanguage`. This helps search engines connect the project to you.

## Quick checklist

- [ ] The description says what it does **and** the result
- [ ] The image has a clear `alt` description
- [ ] The links work and open the right page
- [ ] It looks right at desktop and phone sizes
- [ ] `npm test` passes

*Want a second full case study with its own panel, or a projects page? That needs a small code change. Just ask.*
