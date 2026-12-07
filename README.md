# JSON-Driven Personal Portfolio Website

**Author:** James Harold P. Gruta   Section: FVGW1
**Course:** IT 110 – Final Project

## Description

A personal portfolio website whose content comes entirely from a static JSON file (`data/portfolio.json`). JavaScript fetches the file, checks the response, parses it with `response.json()`, and builds the page with DOM methods. Adding a project, skill, education record, or social link only requires editing the JSON file. No HTML or rendering code changes are needed.

## Live Site and Repository

- **Live site:** https://lanfearnoia.github.io/gruta-jamesharold-portfolio/
- **Repository:** https://github.com/lanfearnoia/gruta-jamesharold-portfolio

## Technologies

- HTML5 (semantic elements: `header`, `nav`, `main`, `section`, `article`, `figure`, `footer`)
- CSS3 (Flexbox, Grid, custom properties, media queries)
- Vanilla JavaScript (`fetch`, DOM manipulation, hash routing, `localStorage` for the theme)
- JSON
- GitHub and GitHub Pages

No frameworks or libraries are used.

## Features

**Core (JSON → fetch → DOM)**
- Loads `data/portfolio.json` with `fetch()`, checks `response.ok`, parses with `response.json()`
- Visible loading state, and an error message with a "Try again" button if loading fails
- Renders hero, about, skills, projects, education, contact, and footer from JSON using `map`/loops

**Interactive features**
1. Left slide-out menu (vertical links; closes with Close, the backdrop, a link click, or Escape)
2. One section per page: choosing a menu item shows only that section (hash routing, so the browser Back button works)
3. Active menu link that highlights the section being shown
4. Previous / Next buttons in the footer that follow the menu order
5. Arrow-key navigation (Left / Right arrows move between sections)
6. Dark / light theme toggle (burgundy dark theme by default; the choice is remembered)

**Accessibility and design**
- Skip link, visible focus styles, burgundy theme with light text for strong contrast, Segoe UI typeface
- Descriptive `alt` text, real `button` and `a` elements for all controls
- Layout adapts at 900px and 600px; no horizontal scrolling
- Cards respond to hover: contact cards nudge right, other cards lift up (CSS only)

## Project Structure

```
Gruta_JamesHarold_FVGW1/
├── index.html
├── README.md
├── data/portfolio.json
├── css/style.css
├── js/script.js
└── images/ (profile.png, about.png, skills.png, projects.png, education.png, contact.png, calculator.png, student-grade-management-system.png, student-record-viewer.png)
```

## Run Locally

`fetch()` does not work from `file://`. Serve the folder instead:

```
python -m http.server 8000
```

Then open http://localhost:8000.

## Screenshots

Add your desktop and mobile screenshots from the deployed site here:

- desktop_view.png
- mobile_view.png

