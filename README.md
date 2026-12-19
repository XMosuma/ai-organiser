# AI Organiser

Paste messy notes (meeting notes, a voice-note transcript, anything) and get a short summary plus action items. Every action item lands in one place, ranked so you can see what to do today.

## How to run it

You need Node.js 18 or newer. There are no dependencies to install.

1. Create a free API key at https://aistudio.google.com/apikey
2. Copy `.env.example` to `.env` and paste the key after `GEMINI_API_KEY=`
3. Run `npm start` and open http://localhost:3000
4. Try the three files in `samples/` by pasting them in.

`npm test` runs a smoke test with a stubbed AI, so it needs no key or network.

Your key stays in `.env`, which is git-ignored. Your data is stored in `data/db.json` (also git-ignored).

If you get a 404 about the model, Google has retired it for new accounts. Set GEMINI_MODEL in .env to a current model (see https://ai.google.dev/gemini-api/docs/models).

Your key stays in .env, which is git-ignored. Saved data goes to data/db.json, also git-ignored.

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

I built this with Claude (in the claude.ai chat) as my main coding assistant. I described the brief and it wrote the first version: the Node server, the extraction prompt, the web page, the sample notes and a first draft of this README. I then ran it on my own machine (Windows) and went back to Claude each time something broke, including the API key problems and the model error described below.

Gemini is the AI inside the product. Claude helped me write its prompt, with rules such as "never guess an owner" and "return null for vague dates".

How I checked the work:

Claude wrote a smoke test (npm test) with a stubbed AI that checks duplicate removal, cleaning of invalid dates and priorities, and that missing owners stay empty.
I ran the real app on the three sample notes and compared the output with the text by hand.

## One place the AI got it wrong

The code Claude wrote defaulted to the model gemini-2.5-flash. When I ran it with my new key, the app returned a 404: Google had stopped offering that model to new accounts and named a replacement. The AI's knowledge was out of date, because model names change faster than its training data.

I only saw this because I ran the app against the real API. The stub test passed, since it never contacts Google, so it could not catch it.

What I did:

Set GEMINI_MODEL=gemini-3.5-flash-lite in my .env, which fixed it straight away.
Changed the default in server.js and .env.example so a fresh clone works.
Made the app show Google's actual error message. Before, it said only "returned an error (400)", which hid the real cause.
Added the note in "How to run it" about retired models.

A smaller case: when I got an invalid-key error, the test command Claude gave me was Linux syntax and did not work in Windows PowerShell, so I had to ask for a PowerShell version.

## What does not work yet / what I would improve

- Dates in notes are worked out from the day I paste them, not the day of the meeting. Pasting old notes gives wrong dates. I would add a "meeting date" field.
- It is a single-user local app with no login.
- "Ask your notes" sends the last 30 notes to the AI. For more notes it needs search (embeddings).
- Date handling uses UTC, so near midnight in South Africa "today" can be a day out.
- The tests use a fake AI, because real AI output varies. The real behaviour I checked by hand on the samples.
- Ideas: recurring tasks, calendar export, editing a note and re-extracting, a "waiting on others" view.
