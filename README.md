# Perceived Likability

A two-task partner activity, loosely based on the Robbers Cave experiment. Partners first compete at Tic-Tac-Toe, then cooperate on building a twelve-cup red Solo cup tower. After each task, each partner privately rates how they feel about the other on a 1–5 scale. The teacher dashboard compares each student's rating after the competition with their rating after the cooperation.

Converted from the Google Form "Perceived likability."

Developed by Eric E Castro, Psychology Department, St Ignatius College Prep, San Francisco, CA.

## Files

| File | Purpose |
|---|---|
| `index.html` | Student page |
| `config.js` | The one place to paste the Apps Script Web app URL |
| `code.gs` | Apps Script backend that writes to a Google Sheet and serves the dashboard data |
| `dashboard.html` | Teacher dashboard comparing Round 1 (competition) with Round 2 (cooperation) |

## One-time setup

1. **Create the Sheet.** Make a new Google Sheet, for example "Perceived Likability Responses."
2. **Add the script.** In the Sheet, go to Extensions > Apps Script. Replace the default code with `code.gs`, then save.
3. **Create the tab.** Choose `setup` in the function dropdown and click Run. Authorize when asked. This creates a "Responses" tab with headers.
4. **Deploy.** Click Deploy > New deployment > type "Web app."
   - Execute as: **Me**
   - Who has access: **Anyone**

   "Anyone within your school" makes students sign in, which blocks the page.
5. **Connect the page.** Copy the Web app URL (it ends in `/exec`) into `config.js` as `apiUrl`.
6. **Publish on GitHub.** Create a public repository named `sherif-likability` under `eecastro`. Upload all files, then go to Settings > Pages and deploy from the `main` branch, root folder.

Your links will be:

- Students: `https://eecastro.github.io/sherif-likability/`
- Teacher dashboard: `https://eecastro.github.io/sherif-likability/dashboard.html`

## Running the activity

- **No session code.** Students enter only their group number and whether they are Partner 1 or Partner 2. Group numbers can repeat across days and classes, so the timing of answers is what keeps runs apart (see below).
- **Order.** Each student answers once after the Tic-Tac-Toe game (Round 1) and once after the Tower task (Round 2). Each answer is saved as its own row with a timestamp.
- **How rounds are matched.** A Round 2 answer is paired with the same student's Round 1 answer when it comes within 30 minutes of it. Ask students to answer each round right after finishing it, so the two are always close together. A Round 2 answer more than 30 minutes after Round 1 is treated as a separate run and is not paired with it.
- **Corrections.** If a student answers the same round again within the 30-minute window, the newer answer replaces the earlier one in the dashboard. The sheet keeps both rows.
- **Their names are not collected.** To match rows to students, use your roster, which maps each group and seat to names.

## What the dashboard shows

- **Headline numbers.** Mean liking after Round 1 and after Round 2, using only students who answered both rounds, so both means describe the same people.
- **Mean change.** The cooperation rating minus the competition rating for each student, averaged, with a 95% confidence interval. Positive means students liked their partner more after cooperating.
- **Finding.** A plain-language sentence stating the average change, and whether its confidence interval excludes zero.
- **Slope chart.** Each student's two ratings joined by a line, colored green (liked more), red (liked less), or grey (no change), with the round means and their confidence intervals.
- **Distribution of change.** How many students moved by each whole-point amount.
- **Change by date.** Each day's runs combined, to check whether the pattern holds across classes. Runs on the same day are combined in this table.
- **Every rating.** A collapsed table with one row per student per run, including Tic-Tac-Toe points and whether the tower was successful. Download CSV exports the table for the current date filter.
- A count of runs with only one of the two ratings so far. Those runs are not in the comparison.

## Privacy

- No names, emails or class periods are collected.
- Students never see results, and their partner cannot see their answers.
- The Apps Script URL is in `config.js`, and this repository is public. Anyone who has that URL can read all responses (group number, seat, task, points, tower result, ratings and timestamps). The dashboard does not ask for a key. Use this only if that openness is acceptable for your class.
- The dashboard is marked `noindex`, so search engines should not list it.

## Updating after a change to code.gs

Paste the new `code.gs` into the Apps Script editor, then Deploy > Manage deployments > edit the deployment > Version: New version > Deploy. The URL stays the same, so `config.js` does not need to change. Re-run `setup` only if you change the headers.

The Responses tab still has `Session` and `Key` columns from earlier versions. New rows leave them blank.

## Notes

- Results are for classroom discussion, not for scoring students.
- Group size is assumed to be two. The dashboard pairs Partner 1 and Partner 2 within each group.
