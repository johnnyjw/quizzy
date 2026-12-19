# JQuiz

JQuiz is a browser-based flashcard app built with React, TypeScript, and Vite. It supports German–English and New Zealand Māori (Te Reo Māori)–English sets. Each set can use either language pair, and learners can create and study their own sets.

## Features

- Create flashcard sets manually or import a `.txt` file (up to 100 cards per set). Edit existing cards, add new cards, or remove cards from a set.
- The Home page lets you select from the four most recently used sets and manage their cards. The Library page displays every set in recency order.
- Search cards, star vocabulary, and filter by learning status.
- Star all in-progress cards at once, clear stars across a set, and choose enabled study directions per set and learner.
- Export a set from its editor as copyable `word_translation` text.
- Study the full set or only starred cards, in either direction for the set's language pair.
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

Choose the language pair when creating or importing a set. Enter one card per line, with the word in the set's first language and its English translation separated by an underscore:

```text
das Haus_house
gehen_to go; to walk
```

For a Te Reo Māori–English set, for example:

```text
āhua_appearance; form
aroha_love; compassion
```

For text-entry answers, capitalization and articles must match exactly. Commas and semicolons provide alternative answers, and only one alternative is required. Text enclosed in parentheses, square brackets, or curly brackets is optional.

Use the same format in a plain-text `.txt` file when importing. Each set can contain up to 100 valid cards.
The study screen includes the language-specific macron characters needed to enter Māori (ā, ē, ī, ō, ū).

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
