---
name: job-draft
description: Save a job posting as a draft application in the family app, with three cover letter versions to pick from.
argument-hint: <job posting link>
disable-model-invocation: true
allowed-tools: Bash, Read, mcp__rynes__job_search_list_applications, mcp__rynes__job_search_create_application
---

Save the job posting at $ARGUMENTS as a draft job application. Follow the steps in order and stop where a step says so.

## 1. Read the posting

- If no link was given, ask for one and stop.
- You need the **full posting text, word for word**: title, company, place, salary, every section with its headings
  and lists. Not a summary: the text is saved as the posting.
- Download the page with `curl -sL -A "Mozilla/5.0" -o <scratchpad>/job/page.html "<link>"` (a new folder in the
  scratchpad) and pull the text out yourself. WebFetch won't do: for most sites it only returns a summary.
  - First look for a `<script type="application/ld+json">` with `"@type": "JobPosting"` (jobs.cz, most job
    boards). Its `description` is the posting as HTML; `title`, `hiringOrganization`, `jobLocation`, `baseSalary`
    and `validThrough` fill in the rest. Parse it with `node -e` and `JSON.parse`, not by hand.
  - Otherwise take the posting's main block from the HTML (strip tags, keep headings and lists).
  - Contacts (recruiter name, phone, email) are often outside the description: grep the page for them.
  - If `baseSalary` is in the data but the visible text says no salary, save the range and say where it came from.
- If the page needs a sign-in (LinkedIn does), shows no posting, or the job is closed, say so, ask the user to
  paste the posting text, and stop.
- If you can't get the original text from the download, ask the user to paste it and stop. Say what you learned so
  far (role, place, remote, salary) so they can decide whether it's worth it.

## 2. Check it isn't saved already

Call `job_search_list_applications` with `query` set to a short piece of the company name (`Seznam`, not
`Seznam.cz a.s.`). If an entry has the same link, or the same company and a similar role, reply with that entry
(status and link) and stop.

## 3. Read about the user

Read both files in this skill's folder, `.claude/skills/job-draft/`:

- `profile.md`: the CV and the facts the letters may use.
- `cover-letter-examples.md`: letters the user wrote. Match their voice.

If either file is missing, say so and stop: letters without them would be invented.

## 4. Write three cover letters

In the posting's language: a Czech posting gets Czech letters, an English one English letters.

If the posting asks for something other than a cover letter (a short story about a system you built, answers to
its questions), write three versions of that instead, under the same rules, and say so in `note`.

| Title | What it does |
|---|---|
| Short and direct | Who the user is and the one or two facts that fit this job best. About 100 words. |
| Why this company | Opens with something specific about this company or product from the posting, then the experience that fits it. |
| Built on the requirements | Takes the posting's main requirements and answers each with real experience. |

Rules for every version:

- **Use only facts from `profile.md`.** If the posting asks for something the user doesn't have, leave it out or
  say it honestly, as in the product manager example ("I don't have years of experience in…, but…"). Never claim
  a technology, a number or a result that isn't in the profile.
- Under 250 words, 3 to 5 short paragraphs. Plain, personal, concrete: name real work (Cera Care, the finance
  micro-frontend, the Playwright migration) instead of adjectives.
- Write like the examples: no "I am writing to express my interest", no buzzwords, no flattery. A light touch of
  humour is fine when the posting invites it.
- Greeting and sign-off as in the examples: "Dobrý den," / "S pozdravem,\nDavid Rychlý" in Czech; "Dear <company>
  team," or "Hello <company> team," / "Best regards,\nDavid Rychlý" in English. Use a person's name if the posting
  names who reads applications.
- Don't reuse things from the examples that belonged to one application: referrals, a friend's recommendation,
  release dates, a broken upload form.
- HTML: `<p>` per paragraph, `<br>` for the line break in the sign-off. Don't add a "Version 1" heading; the tool
  adds it from the title.

## 5. Save

Call `job_search_create_application` once, with:

- `company` as the company calls itself.
- `source` from the link's site: `jobs.cz`, `LinkedIn`, `Startupjobs`, … or `company website`.
- `link`: the posting's address.
- `description`: one line **in English**: role, place, remote or not, salary if given. Under 200 characters.
- `postingHtml`: the full posting from step 1, as simple HTML (`h3` headings, `ul`/`li` lists, `p` paragraphs).
- `contacts`: only people the posting names, such as a recruiter, with the email or phone it gives. Never guess.
- `coverLetters`: the three versions, in the order of the table above.
- `isDraft` true, `events` empty, `appliedOn` left out (today).

## 6. Reply

The tool's confirmation line (it has the app link), plus at most one line on anything worth knowing before
applying, such as a requirement the user doesn't meet or a salary below what the profile asks for.
