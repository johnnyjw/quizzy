# JQuiz

JQuiz is a browser-based German–English flashcard app built with React, TypeScript, and Vite. It includes a sample vocabulary set and lets learners create and study their own sets.

## Features

- Create flashcard sets manually or import a `.txt` file (up to 100 cards per set). Edit existing cards, add new cards, or remove cards from a set.
- Search cards, star vocabulary, and filter by learning status.
- Study the full set or only starred cards, in either German-to-English or English-to-German direction.
- Practice with multiple-choice and text-entry questions. A word's text-entry question is unlocked only after its multiple-choice answer is correct, and both question types for the same word are kept in separate study sequences of up to seven questions. Incorrect or blank answers return later for another attempt.
- Hear questions and answers using the browser's speech synthesis.
- Track set and word progress with separate learner profiles.
- Continue studying in seven-question sequences or stop and return to the library.

## Requirements

- Node.js and npm

## Run locally

```sh
npm install
npm run dev
```

Open the local URL printed by Vite in your terminal.

## Add or import cards

Enter one card per line, with the German word and English translation separated by an underscore:

```text
das Haus_house
gehen_to go; to walk
```

For text-entry answers, capitalization and articles must match exactly. Commas and semicolons provide alternative answers, and only one alternative is required. Text enclosed in parentheses, square brackets, or curly brackets is optional.

Use the same format in a plain-text `.txt` file when importing. Each set can contain up to 100 valid cards.

## Build and preview

Create a production build:

```sh
npm run build
```

The static site is generated in `dist/`. To test that build locally:

```sh
npm run preview
```

## Deployment

Deploy the contents of `dist/` to a static web host such as Netlify, Vercel, Cloudflare Pages, or GitHub Pages. Configure the host to run `npm run build` and use `dist` as the publish/output directory.

For GitHub Pages project sites served from a repository subpath, set Vite's `base` in `vite.config.ts` to that path (for example, `base: '/jquiz/'` for a repository named `jquiz`) before building. Keep the default base when deploying at the domain root. Configure GitHub Pages to publish the generated `dist/` directory, typically through a GitHub Actions workflow.

## Data and privacy

Flashcards, learner profiles, and progress are stored in the browser's `localStorage`. They are local to that browser and are not synchronized to a server. Clearing the browser's site data will remove them.
