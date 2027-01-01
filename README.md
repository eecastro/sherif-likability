# Perceived Likability

A two-step partner activity, loosely based on Sherif's Robbers Cave experiment. Step 1 is a competition: partners play Tic-Tac-Toe against each other. Step 2 is a cooperation: partners build a twelve-cup red Solo cup tower together. After each step, each partner privately rates how they feel about the other on a 1–5 scale. The teacher dashboard shows each student's rating after Step 1 next to their rating after Step 2.

Expected pattern (the learning outcome): competition breeds disfavor, and cooperation engenders fondness.

Developed by Eric E Castro, Psychology Department, St Ignatius College Prep, San Francisco, CA.

## Files

| File | Purpose |
|---|---|
| `index.html` | Student page: group, seat, step, rating |
| `config.js` | The one place to paste the Apps Script Web app URL |
| `code.gs` | Apps Script backend that writes to the Google Sheet and serves data to the dashboard |
| `dashboard.html` | Teacher dashboard comparing Step 1 with Step 2 |

## Setup

If you already have the Sheet and deployment, you only need to update the code (see "Updating" below). The sheet's column layout did not change, so existing responses still show up.

For a new setup:

1. **Create the Sheet.** Make a new Google Sheet, for example "Perceived Likability Responses."
2. **Add the script.** Extensions > Apps Script. Replace the default code with `code.gs`, then save.
3. **Create the tab.** Choose `setup` in the function dropdown and click Run. Authorize when asked. This creates a "Responses" tab with headers.
4. **Deploy.** Deploy > New deployment > type "Web app."
   - Execute as: **Me**
   - Who has access: **Anyone**

   "Anyone within your school" makes students sign in, which blocks the page.
5. **Connect the page.** Copy the Web app URL (ends in `/exec`) into `config.js` as `apiUrl`.
6. **Publish on GitHub.** Upload all files to the `sherif-likability` repository, then go to Settings > Pages and deploy from the `main` branch, root folder.

Your links will be:

- Students: `https://eecastro.github.io/sherif-likability/`
- Teacher dashboard: `https://eecastro.github.io/sherif-likability/dashboard.html`

## Running the activity

- Students enter their group number, choose "tallest partner" or "least-tall partner," choose the step they just finished, and rate their partner from 1 to 5. Each group uses the same in-class standard: the tallest partner is seat 1 and the least-tall partner is seat 2. This is stored in the sheet's `Seat` column (1 = tallest, 2 = least-tall).
- Ask students to answer right after each step, so the two answers are close together in time.
- No names or session codes are collected. The timing of answers keeps separate runs apart.

## How steps are matched

- Each Step 2 answer is paired with the same partner's most recent Step 1 answer, if it came within **60 minutes** before. This limit is `MAX_GAP_MS` at the top of the script in `dashboard.html`.
- If a partner answers Step 2 again, the newer answer is used. If a partner answers Step 1 again before Step 2, the newer Step 1 answer is used.
- Answers that cannot be paired are counted below the pair table. Common causes: a partner answered Step 2 before Step 1, a partner has only one step so far, or the two answers are more than 60 minutes apart.

## What the dashboard shows

- **Show menu.** Opens on **Today**, so only today's answers count. **This semester** (Spring is January through July, Fall is August through December) and **All dates** are the other choices. Old rows stay in the Sheet; nothing needs clearing between classes or semesters.
- **Finding.** A plain-language sentence giving the average change and whether its 95% confidence interval excludes zero.
- **Headline numbers.** Students with both steps, mean liking after Step 1 and after Step 2, and mean change with its 95% confidence interval.
- **Slope chart.** Each partner's two ratings joined by a line: green for liked more after cooperating, red for liked less, grey for no change. Group means and their 95% confidence intervals are drawn over the lines.
- **Matched pairs.** A collapsed table of each pair.

## Privacy

- No names, emails or class periods are collected.
- Students never see results, and their partner cannot see their answers.
- The Apps Script URL is in `config.js`, and this repository is public. Anyone who has that URL can read the responses (group number, seat, step, rating and timestamp). The dashboard does not ask for a key. Use this only if that openness is acceptable for your class.
- The dashboard is marked `noindex`, so search engines should not list it.

## Updating

Paste the new `code.gs` into the Apps Script editor, then Deploy > Manage deployments > edit the deployment > Version: New version > Deploy. The URL stays the same, so `config.js` does not change. Re-run `setup` only if you change the headers.

## Notes

- Results are for classroom discussion, not for scoring students.
- Group size is assumed to be two. The dashboard pairs the tallest and least-tall partners within each group.
- Points and tower-success columns from the earlier version are still in the sheet, blank for new rows.

## License

© Eric E Castro, Psychology Department, St Ignatius College Prep, San Francisco, CA. Licensed under the [Creative Commons Attribution 4.0 International License (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/); the full text is in `LICENSE`.

You may share and adapt this work for any purpose, including in your own classes, as long as you credit Eric E Castro, link to https://github.com/eecastro/sherif-likability, and say what you changed.
