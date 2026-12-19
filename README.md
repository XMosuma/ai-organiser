# AI Organiser

Paste messy notes (meeting notes, a voice-note transcript, anything) and get a short summary plus action items. Every action item lands in one place, ranked so you can see what to do today.

## How to run it

You need Node.js 18 or newer. There are no dependencies to install.

1. Get a free API key at https://aistudio.google.com/apikey
2. Copy `.env.example` to `.env` and paste the key after `GEMINI_API_KEY=`
3. Run `npm start` and open http://localhost:3000
4. Try the three files in `samples/` by pasting them in.

`npm test` runs a smoke test with a stubbed AI, so it needs no key or network.

Your key stays in `.env`, which is git-ignored. Your data is stored in `data/db.json` (also git-ignored).

## What it does

- **Makes sense of notes.** Returns a summary and action items with owner, due date and priority.
- **Keeps one list across all notes.** Group by project, filter by owner or status, tick items off, edit owners and dates.
- **Do today.** A ranked top five: overdue first, then due today, then soonest, weighted by priority.
- **Ask your notes.** Ask a question like "What did I promise Thabo?" and get an answer based only on your saved notes.

## Decisions and why

- **Never guess owner or date.** The prompt tells the AI to return `null` when the text does not say. The app then shows "no owner" / "no due date" in amber so you can fill it in. A wrong deadline is worse than a missing one.
- **Relative dates are resolved by the AI, validated by code.** Today's date is in the prompt so "by Friday" becomes a real date. The server then rejects anything that is not a valid `YYYY-MM-DD`.
- **Ranking is plain code, not AI.** The AI suggests a priority; the "Do today" order is a visible formula, so it is predictable and I can explain it.
- **Duplicates are skipped** if an open task with the same title already exists.
- **Notes are treated as data.** The prompts tell the model to ignore instructions inside notes.
- **No dependencies, JSON file storage.** It keeps setup to one command. A database would be my first change for real use.
- **Gemini free tier.** No cost to run. The model is set with `GEMINI_MODEL`.

## How I used AI to build it

<!-- TODO (write this yourself, in your own words): which tools you used, for what (e.g. scaffolding, prompt drafts, debugging), and how you checked the output. -->

## One place the AI got it wrong

<!-- TODO (write this yourself, from something that really happened): what the AI produced, how you noticed, and what you changed. Examples of where to look: the prompt returning wrong dates for "next Tuesday", inventing an owner, or treating an idea as a task. Run the three samples and look closely. -->

## What does not work yet / what I would improve

- No login: it is a single-user local app.
- The "Ask your notes" feature sends the last 30 notes to the AI; it would need search (embeddings) to scale.
- Dates use the server's clock and UTC, so near midnight in South Africa "today" can be off by a day.
- No tests against the real AI, because its output varies. I check the samples by hand.
- Ideas: recurring tasks, calendar export, editing a note and re-extracting.
