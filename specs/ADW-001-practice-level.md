---
task: ADW-001 (no tracker id yet; task text given in chat)
tracker_url:
phase: done       # frame | plan | build | verify | verify-intent | ship | done | dropped
gates:
  G1_frame: 2026-12-17
  G2_model: 2026-12-17
  G3_intent: 2026-12-17
branch: ADW-001-mastery-bar
---

# ADW-001: Practice level per exercise ("level of understanding")

## 1. Intent  <!-- adw-frame -->
- **Problem:** exercises are simple, and students forget them when they solve each one only once. "New numbers" (a fresh generated version of the same exercise) already exists, but students have no visible reason to press it: the only reward is stars, which they also get for the mission itself.
- **Desired outcome:** students choose to solve an exercise again with new numbers, see how well they have it, and can easily come back to the ones they do not have yet.
- **Success criteria:**
  - SC1: Each mission question that has "new numbers" shows a mastery bar with 5 steps next to it (Grades 1–7).
  - SC2: Each server-verified right answer to that mission question with new numbers (or in Grade 1 "Let's review") moves the bar one step, up to 5. Any 5 right answers fill it; time between them does not matter.
  - SC3: The level gates nothing: every unlock works exactly as before.
  - SC4: The level belongs to the student (not the device): the same student sees the same level on another device.
  - SC5: The student's progress page lists mission questions with an unfilled bar, each with a link that opens that question.
  - SC6: In Grade 1, "Let's review" picks questions with an unfilled bar first.
- **Non-goals:** changing unlock rules; changing the star economy; secundaria (Grades 8–12), which keeps its own A–D mastery model (`docs/secundaria-exam-prep-design.md` §5); spacing rules for the bar.
- **Decisions** (user, 2026-12-17): unit = mission question (`lessonId:checkIndex`); rule = any 5 right answers; name = "mastery" (es-AR «dominio», en-US "mastery"); Grade 1 "Let's review" is merged with the bar.
- **Assumptions** (confirmed by the user at G1):
  - A5: a wrong answer does not lower the bar.
  - A6: the right answer to the mission question itself (first solve) counts as step 1.

## 2. Context check  <!-- adw-frame -->
| Source | What it says about this task | Conflict / dependency / none |
|---|---|---|
| `docs/lesson-creation-plan.md` l.48, l.326 | Defines mastery: 4 right of 5 across item types A–D (recognise, do, apply, explain), including C and D, then a short re-check after 7–14 days. Plans `mastery_items` / `review_items` per package. | **Conflict (naming / model):** 5 right answers to the same generated exercise is type B only, with no delayed re-check. Calling it "mastery" / "усвоение" claims what the plan defines differently. |
| `docs/secundaria-exam-prep-design.md` §5 | Grades 8–12 replace stars with mastery per skill package on the A–D model. | **Conflict** if the bar is shown in secundaria; exclude secundaria or align with §5. |
| `README.md` (Progress row) | Says grade adventures "do not all persist answers or award mastery points". | Dependency: README wording must be updated if a level is added. |
| CHANGELOG 2.11.0, `src/lib/review.ts`, `src/scripts/reviewStore.ts` | Grade 1 "Let's review": spaced repetition per mission question (`LESSONID:checkIndex`), comes back after 1, 3, 7, 14 days, mistakes first; schedule kept in the browser only. | **Overlap:** same goal (forgetting), same unit. Two parallel mechanisms on one Grade 1 question would confuse; the review streak could be the level. Also differs on SC4 (device-only today). |
| `src/lib/server/familyReport.ts`, CHANGELOG (Familia hub) | Family report shows "topics worth reviewing" (chapter with ≥5 answers and <70% right) with a link to practise. | **Overlap** with SC5 for grown-ups: two different "needs more practice" signals must not contradict each other. |
| `src/scripts/missionPractice.ts` | "New numbers" swaps a mission question for a generated exercise of the same skill; a right answer is sent as `source: 'practice'` with `lessonId` and `checkIndex`, earns stars, counted once per seed. | Dependency: the data the level needs is already produced. |
| `src/lib/db/schema.ts` (`exercise_attempts`) + `AGENTS.md` §4 | Attempts are stored per student with `server_verified_correct`, `source`, `lesson_id`, `check_index`; correctness must always be recomputed on the server. | None: the level can be derived on the server from verified attempts, including past ones (no client-trusted counter). |
| `src/components/learn/RaceLesson.astro` and grade scripts | Which grades have "new numbers" on which questions is uneven (Grade 1, 2, 6 confirmed in CHANGELOG; secundaria has typed practice). | Open question for plan: coverage per grade decides where the bar can appear. |
| Tracker (Notion) | Not connected. | Question to the user: any planned task touching progress, review, stars or the progress page? |
| Specs dir | First spec. | None. |

- **Challenges:**
  1. **Massed practice does not fight forgetting.** Five right answers in a row within two minutes measure short-term fluency; the stated problem is forgetting over days. Spacing (coming back on later days) is what makes it stick, and the repo already encodes this twice (Grade 1 review steps; the plan's 7–14-day re-check). A bar fillable in one sitting would reward the habit that does not solve the problem.
  2. **Grinding.** Exercises are easy, so a bar invites tapping through them to fill it. Counting only right-first-try answers and letting a mistake take a step back keeps the bar honest.
  3. **Name.** "Mastery / усвоение / dominio" collides with the plan's A–D mastery model. A modest name avoids promising what is not measured.
  4. **Grade 1 duplication.** Grade 1 already has a per-question review schedule; a second counter on the same questions should be the same thing, not a parallel one.
  5. **Cheaper path:** none that meets the goal; the data exists, so the cost is mostly UI and a server read.
- **Accepted risks** (user's decisions over challenges 1–3): the bar measures repetition, not retention over days; grinding is possible on easy questions. Mitigation kept: only server-verified right answers count, once per generated seed (existing rule).
- **Verdict:** GO-WITH-CHANGES:
  1. The name "mastery" collides with the plan's A–D model: `docs/lesson-creation-plan.md` and `README.md` get a note that the mastery bar is a simplified practice measure (type B, 5 right answers), not the A–D mastery and not curriculum certification.
  2. Secundaria is out of scope (keeps its own A–D model).
  3. Grade 1 "Let's review" answers move the bar, and the review picks unfilled bars first.
  4. The level is derived on the server from verified attempts (`AGENTS.md` §4); no client-sent counter.
  5. No planned tracker tasks touching progress, review, stars or the progress page were named at G1.

## 3. Mental model  <!-- adw-plan; approved at G2 -->
- **Current behaviour** (traced 2026-12-17):
  - Voluntary "New numbers" exists in **Grade 1** (both questions of every mission, `GRADE_ONE_MISSION_SKILLS`, `src/scripts/dayLesson.ts`) and **Grade 6** (question 0 of each mission, `MISSION_PRACTICE` + `MISSION_PRACTICE_CHECK`, `src/components/learn/RaceLesson.astro`, `src/scripts/racingAdventure.ts`). Grades 2–4 only show a new version after a wrong answer; Grades 5 and 7 have none.
  - A right "new numbers" answer goes to `recordPracticeAnswer` (`src/scripts/missionProgress.ts`) → `POST /api/progress/sync` → `resolveMissionAttempt` (`src/lib/server/missionAttempts.ts`) re-creates the exercise from `(skill, seed)`; credit is stored once per `(student, skill, seed)` in `exercise_attempts` with `lesson_id` / `check_index` of the question it was shown in. The placement is checked only for "is a real mission question", not "is this the question's skill".
  - The mission's own right answer is credited once per `(student, lesson, check)`.
  - A pull (`attempts: []`) returns `solvedChecks` built from the student's stored attempts; the client keeps them per student in localStorage (`mundoki_mission_checks_v1`). Signed-out play is local only.
  - Grade 1 "Let's review" (`src/lib/review.ts`, `src/scripts/reviewStore.ts`, `src/scripts/dayReview.ts`): schedule per question in localStorage; `pickReview` orders due mistakes first, then oldest due, then soonest. Its right answers are also sent as practice attempts with the question's place.
  - The "Estrellas" progress page (`src/components/shared/ProgressDashboard.astro`, `src/scripts/progressClient.ts`) is prerendered and filled from localStorage after a sync.

- **Behaviour delta:**

| # | Scenario | Before | After | Covers |
|---|---|---|---|---|
| D1 | Student opens a Grade 1 mission or a Grade 6 mission | Questions show no level | Each question with "New numbers" shows a 5-step mastery bar ("Dominio" / "Mastery") with its current level | SC1 |
| D2 | Student answers such a question right (the mission answer, a new-numbers answer, or a Grade 1 review answer) for a seed not yet credited | Stars as before | Stars as before **and** the bar moves one step (max 5) at once | SC2, A6 |
| D3 | Student answers wrong | Logged, nothing else | Same; bar unchanged | A5 |
| D4 | Student repeats the same exercise (same seed) right again | No credit | No credit; bar unchanged | SC2 |
| D5 | Bar is full (5) and student keeps practising | — | Stars as before; bar stays at 5 | SC2 |
| D6 | Signed-in student opens the app on another device | Solved checks arrive on pull | Solved checks **and** a level per question arrive on pull; bars match the server | SC4 |
| D7 | Existing student with past practice opens a mission after release | — | Bars already show levels counted from past verified answers (backfill, no migration) | consequence |
| D8 | Student opens the "Estrellas" page | Stars, missions per grade, family numbers | Same, plus a list "To master" ("Para dominar"): questions started but with an unfilled bar, grouped by grade, each linking to its mission at that question | SC5 |
| D9 | Grade 1 "Let's review" picks 5 questions | Due mistakes, then oldest due, then soonest | Due ones still first; within due and within later ones, unfilled bars first (amended at G3, I3) | SC6 |
| D10 | A client sends a practice answer with a skill that is not the question's skill | Credited, placed at that question | Credited for stars as before, but not placed at that question (does not move its bar) | consequence (server-verified rule, AGENTS §4) |
| D11 | Signed-out student | Local progress only | Bars count locally on this device; they merge (max) with the server after sign-in | SC4 |

- **Affected flows:** progress sync response (new `mastery` map on pull); client local storage (new per-student key); Grade 1 and Grade 6 mission pages; Grade 1 review order; "Estrellas" page; i18n strings (es-AR, en-US); docs (`README.md` Progress row, `docs/lesson-creation-plan.md` note on the term). No DB schema change, no migration, no Wrangler change. Server code changes → `npm run build:worker` in verify.
- **Invariants:**
  - Two checks, both kept: the client checks an answer at once (feedback, stars, +1 on the bar with no wait); the server re-checks it before storing (AGENTS §4), and the stored level counts only server-verified credited answers. If the server rejects an answer, the bar corrects itself on the next sync.
  - Credit dedup is unchanged: once per mission question, once per practice seed.
  - Unlocks, premium gating, stars, energy and rewards are unchanged (SC3).
  - Every new user-facing string exists in es-AR and en-US.
  - Vanilla TS and native CSS only.
- **Unchanged:** the family report, except that a practice answer whose skill does not match a bar question is no longer placed there (D10; amended at G3, I5) (its chapter-level "worth reviewing" rule and links); Grade 1 review intervals (1, 3, 7, 14 days) and storage of the review schedule (stays in the browser); Grades 2–5, 7 and secundaria (no bar); training games.
- **Risks / open questions:**
  - R1: Grades 2–5 and 7 get no bar, because they have no voluntary "New numbers". Adding generators there is a separate task.
  - R2: Opening a mission "at that question" needs a start-at-question parameter in Grade 1 and Grade 6 pages; Grade 6 practice is always question 0, so only Grade 1 question 2 needs it.
  - R3: Accepted at G1: the bar measures repetition, not retention; easy questions can be ground through.

## 4. Plan  <!-- adw-plan -->
- [x] P1: Pure module `src/lib/mastery.ts`: `MASTERY_STEPS = 5`; `practiceSkillFor(lessonId, checkIndex)` (from `GRADE_ONE_MISSION_SKILLS`, `MISSION_PRACTICE` + `MISSION_PRACTICE_CHECK`); `masteryFromAttempts(attempts)` → `{ "LESSON:check": level }` counting distinct credited right attempts per question, capped; `mergeMastery(local, server)` (max). — proven by: new `src/tests/masterySuite.ts` (D2–D5, D7, D11), added to `npm test`.
- [x] P2: Server: `resolveMissionAttempt` places a practice answer at a question only when `skill === practiceSkillFor(question)`. — proven by: case in `src/tests/securityRegression.ts` (D10).
- [x] P3: Server: pull response of `/api/progress/sync` adds `mastery` from the same attempts list as `solvedChecks`. — proven by: masterySuite on `masteryFromAttempts` with stored-attempt shapes (D6, D7).
- [x] P4: Client store `src/scripts/masteryStore.ts`: per-student key `mundoki_mastery_v1`; optimistic +1 when a right answer is newly counted (mission check, practice, review); merge on pull in `syncNow`; fires `mundoki:progress-updated`. — proven by: masterySuite (merge), manual run (D2, D11).
- [x] P5: Bar UI: small native-CSS component (`MasteryBar`), shown on Grade 1 `DayLesson` questions and Grade 6 `RaceLesson` question 0; updated live after an answer; accessible label ("Dominio 3 de 5" / "Mastery 3 of 5"). — proven by: manual run in both locales (D1, D2).
- [x] P6: Grade 1 review: `pickReview` takes the mastery map and puts unfilled bars first. — proven by: review case in existing Grade 1 suite (D9).
- [x] P7: "Estrellas" page: "To master" / "Para dominar" list of started questions with level < 5, grouped by grade, linking to the mission; Grade 1 lesson accepts a start-at-question parameter. — proven by: masterySuite on the list builder; manual run (D8).
- [x] P8: Docs: `README.md` Progress row; note in `docs/lesson-creation-plan.md` that the mastery bar is a simplified practice measure, not the A–D model.
- **Data / rollout / rollback notes:** no migration; levels are derived, so rollback is removing code (the extra localStorage key is ignored by older code). Backfill is automatic from existing attempts.

## 5. Build log  <!-- adw-build -->
- P1: `mergeMastery` (max) replaced by `parseMastery` + `replaceMastery`: on a pull the server's levels **replace** the local copy. Reason: a pull carries levels only when nothing is pending, and signed-out bars move to the student with the other scoped keys (`STUDENT_SCOPED_KEYS`) and are sent before the pull, so the server count is complete; replacing also makes a rejected answer disappear (the G2 invariant). D11 as seen by the user is unchanged.
- P1: `practiceSkillFor` reads `G6_MISSION_PRACTICE`, not `MISSION_PRACTICE`: the latter still lists Grade 3 missions that have no "New numbers" button.
- P1 tests were written together with the code; P2/P3 (sync) and P6 (review order) went red first, then green.
- Files: `src/lib/mastery.ts`, `src/scripts/masteryStore.ts`, `src/components/shared/MasteryBar.astro`, `src/lib/server/missionAttempts.ts`, `src/pages/api/progress/sync.ts`, `src/scripts/missionProgress.ts`, `src/scripts/activeStudent.ts`, `src/lib/review.ts`, `src/scripts/dayReview.ts`, `src/scripts/dayLesson.ts`, `src/components/learn/DayLesson.astro`, `src/components/learn/RaceLesson.astro`, `src/components/shared/StudentGate.astro`, `src/components/shared/ProgressDashboard.astro`, `src/scripts/progressClient.ts`, `src/i18n/translations.ts`, `src/styles/design-system.css`, tests, `README.md`, `docs/lesson-creation-plan.md`, `package.json` (test script).
- User request during the browser check: the typed-answer box, the number pad, "New numbers", the hint / explanation / try-again notes and the mastery bar now share one centred column (`--mk-answer-width`, 22rem, full width on phones); the right / try-again mark sits inside the box in Grade 1 lessons, desktop and mobile. CSS only (`src/styles/design-system.css`); the calculator pad is not affected. Layout, not behaviour: the mental model is unchanged.
- User request during the browser check: on screens ≥ 900px each Grade 1 challenge is split into a task column (instruction, picture) and a reply column (question, answer box, pad, "New numbers", mastery bar, feedback), side by side, so the question stays in view while answering; phones and narrow tablets stack them as before. Markup wrappers `mk-day__task` / `mk-day__reply` in `DayLesson.astro` plus CSS. Layout only; the mental model is unchanged. Then extended at the user's request to Grade 1 "Let's review" (`DayMap.astro`) and Grade 6 missions (`RaceLesson.astro`, `.city-task` / `.city-reply` in `global.css`). `--mk-answer-width` moved to `:root`.
- Grade 6 grown-up notes (`RaceLesson.astro`, `RaceMap.astro`) said answers "do not award mastery points"; now they describe the mastery bar of the first challenge (es-AR, en-US). Other grades keep their wording (no bar there).
- Local checks at the end of build: `npm run lint`, `npm test`, `npm run build:worker` green. Not yet run in a browser.

## 6. Verification  <!-- adw-verify -->
| Check | Result |
|---|---|
| `npm run lint` | green |
| `npm test` | green (57 PASS lines, incl. masterySuite and mission-progress mastery block) |
| `npm run build:worker` | green |
| Browser (dev server, en-US) | G1 lesson bar + live step, G1 ?q / layout, "Let's review" layout, G6 bar + layout, Stars "To master" list; mobile 375px for G1 lesson |

| Criterion / delta row | Proving test |
|---|---|
| SC1 / D1 bar shown | manual (browser: G1 lesson, G6 lesson) |
| SC2 / D2 right answer = step | `missionProgress.ts` mastery block; masterySuite `addMasteryStep`, browser store block |
| A5 / D3 wrong answer | `missionProgress.ts` mastery block |
| D4 same seed | `missionProgress.ts` mastery block |
| D5 cap at 5 | `missionProgress.ts` mastery block; masterySuite |
| SC3 gates nothing | no unlock / premium code changed; `premiumAccessSuite` green |
| SC4 / D6 levels on pull | `missionProgress.ts` mastery block (pull only); masterySuite `replaceMastery` |
| D7 backfill | `masteryFromAttempts` over stored attempts (missionProgress block) |
| SC5 / D8 "To master" | masterySuite `toMaster`; manual (Stars page) |
| SC6 / D9 review order | `gradeOneSuite` review block |
| D10 skill check | `missionProgress.ts` mastery block ("another skill") |
| D11 signed out → student | masterySuite browser store block (`adoptSignedOutProgress`) |

- **Review findings** (code-review, medium):
  - fixed: a pull's levels could overwrite a step answered while the request was in flight → replace only when nothing is pending.
  - fixed: Grade 6 grown-up note said "each mission" has a bar (3 of 39 have no "New numbers").
  - fixed: stray `noteMasteryStep` in the secundaria recorder.
  - fixed: client store had no test → browser store block in masterySuite.
  - accepted: practice answers stored before the skill check (D10) still count in the backfill; historical noise only, no stored skill to filter by.

## 7. Intent check  <!-- adw-verify-intent; approved at G3 -->
- **Reconstructed purpose** (blind reviewer): "a simple per-question practice indicator (any 5 right answers) for Grade 1 and Grade 6 questions with New numbers, a To master list on the Stars page, and a side-by-side question/answer layout on desktop." Matches Intent.
- **Matched:** D1–D11 all reconstructed; invariants (server re-check, credit dedup, no unlock/premium change, both locales, vanilla TS/CSS) hold.
- **Discrepancies:**

| # | Kind | Item | Evidence | Proposed resolution |
|---|---|---|---|---|
| I1 | extra | Every page now loads the practice generators: `missionProgress` → `masteryStore` → `lib/mastery` → generators; shared chunk is 145 KB | `src/lib/mastery.ts:9-10`, `dist/client/_astro/missionProgress.*.js` | fix → build: a dependency-free mastery core for the browser; maps stay server/build-side |
| I2 | extra | The sticky reply column slides under the sticky site header (header sticks from 768px) | `design-system.css` `.mk-day__reply` top, `global.css` `.city-reply` top; `.mk-topbar--site` | fix → build: offset the sticky top by the header height |
| I3 | invariant | D9 puts *all* unfilled bars before full ones, so not-yet-due questions can push overdue mistakes (full bar) out of a review session, and the "N due" chip can promise items the session skips | `src/lib/review.ts` pickReview | update model → plan: unfilled first *within* "due" and *within* "later", due always before later |
| I4 | missing (SC4, partial) | If answers are pending when the student is picked, the pull returns no levels, and no other pull happens that visit: bars from another device arrive only next visit | `missionProgress.ts` syncNow, `sync.ts` | fix → build: when a pull also sent pending answers, pull once more |
| I5 | unchanged | Unchanged list says "family report unchanged", but D10 removes mismatched-skill practice from its placement | `missionAttempts.ts:116-121` | accept: update model wording (only forged/mismatched placements drop) |
| I6 | extra | "To master" items use the curriculum title ("One object, one number"), not the mission title the child sees ("Toys for the backpack"); same for Grade 6 | `ProgressDashboard.astro` masteryQuestions | fix → build: use the title shown on the mission page |
| I7 | extra (latent) | The right / try-again mark sits over a unit label if a typed answer has one (no Grade 1 typed exercise has a unit today) | `design-system.css` `.mk-day__entry .mk-day__entry-box .mk-icon` | fix → build: keep the old placement when a unit is present |

- **Accepted as designed:** local bar may run ahead of the server until the next pull (G2 invariant); `?q` silently opens question 1 when earlier questions are not solved on this device (R2); skill check only on questions with a bar (D10); Grade 6 note no longer says "answers are not saved" (that sentence was already untrue); the pull scans all stored attempts (pre-existing pattern).
- **Business docs re-read:** README Progress row and lesson-plan note match the code; AGENTS §4 holds.
- **Verdict:** GAPS (I1–I7). **G3 2026-12-17: resolutions approved as proposed.**
- **Resolutions applied:**
  - I1: skill maps moved to data-only `src/math/practice/missionSkills.ts`; site-wide `missionProgress` chunk 145 KB → 16 KB, generators only in the mission-page chunk.
  - I2: `SiteHeader.astro` sets `--mk-site-header-h`; sticky reply columns start below the header (checked: header 87px, reply sticks at 103px).
  - I3: `pickReview` sorts unfilled first inside due and inside later; test asserts every counted due challenge is in the session.
  - I4: `syncNow` pulls once more when a pull also sent waiting answers.
  - I5: model wording updated (Unchanged list).
  - I6: "To master" uses the Grade 1 adventure / Grade 6 race mission title (checked: "Toys for the backpack").
  - I7: in-box mark placement only when the answer has no unit label.
  - Checks after fixes: lint green, `npm test` green (57 PASS), `build:worker` green.

## 8. Ship  <!-- adw-ship -->
- Docs: README Progress row and `docs/lesson-creation-plan.md` (mastery bar vs the A–D model) updated in build; no ADR (no lasting technical decision beyond the spec).
- Version 2.12.0 (minor, new feature), CHANGELOG entry added.
- Commit `b1d7f02` on `ADW-001-mastery-bar`; PR https://github.com/ufaboy/mundoki/pull/16 (no CI checks configured).
- Tracker: Notion not connected; nothing to update.
- Left for the user: review and merge; after the merge, `pnpm run release` (tag, GitHub Release, Wrangler deploy) per AGENTS §6.

## Log
- 2026-12-17 — frame — spec created; context check done; decisions A1–A4 asked.
- 2026-12-17 — frame — user decided: mission question, any 5 right answers, name "mastery", merge with Grade 1 review. Verdict GO-WITH-CHANGES; waiting for G1.
- 2026-12-17 — frame — G1 passed (user: "Да, G1 пройден"), A5 and A6 confirmed. Phase → plan.
- 2026-12-17 — plan — flows traced, mental model and plan written; waiting for G2.
- 2026-12-17 — plan — G2 objection: "server decides correctness" read as no client check. Clarified the invariant: client checks at once, server re-checks before storing; logic unchanged. Waiting for G2.
- 2026-12-17 — plan — G2 passed (user: "Да, G2 пройден"). Phase → build on branch ADW-001-mastery-bar (renamed from chore/adw-config, carries the ADW config too).
- 2026-12-17 — build — P1–P8 done, lint/tests/worker build green. Phase → verify.
- 2026-12-17 — verify — checks green, coverage mapped, review findings fixed (1 accepted). Phase → verify-intent.
- 2026-12-17 — verify-intent — blind reconstruction done; 7 discrepancies (I1–I7), verdict GAPS; waiting for G3.
- 2026-12-17 — verify-intent — G3 passed (resolutions as proposed); I1–I7 fixed, checks green. Phase → ship.
- 2026-12-17 — ship — 2.12.0, PR #16 opened. Phase → done (merge and release pending).
