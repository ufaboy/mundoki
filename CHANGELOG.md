# Changelog

All notable product and platform changes to **Mundoki** are documented in this file.
Release notes describe user-facing and product impact — never include secrets, tokens, keys, credentials, or sensitive operational details.

## [2.12.0] - 2026-12-17

### Added
- **Mastery bar** ("Dominio" / "Mastery") on mission challenges that have "New numbers": both challenges of every Grade 1 mission and the first challenge of Grade 6 missions. Five right answers fill it: the challenge itself, any "New numbers" version, a new version after a mistake and Grade 1 "Let's review" all count. A wrong answer never lowers it, and it locks nothing. The bar moves at once and is kept in the student's profile, so it follows them to another device.
- **To master** on the Stars page: the challenges a student has started but not yet mastered, each with its bar and a link straight to that challenge.

### Changed
- On computers, the challenge and the answer sit side by side, and the answer column stays in view below the header while the child scrolls through the picture. This applies to Grade 1 missions, Grade 1 "Let's review" and Grade 6 missions. On phones they stay one under the other.
- The typed answer, number pad, "New numbers" button and the explanation now share one column of the same width.
- Grade 1 "Let's review" still brings due challenges first; among them, the ones whose mastery bar is not full come first.
- Grade 6 notes for grown-ups describe the mastery bar.

## [2.11.0] - 2026-12-01

### Added
- Five new Grade 1 missions for skills the first edition missed:
  - **The dice game** (with the friends at the gate): the dice show for a moment and hide, so the child names the amount from its pattern instead of counting one by one.
  - **Grandma's list**: Grandma reads a number aloud and the child writes it in digits; fifteen is 15, not 51.
  - **Equal towers**: doubles (6 + 6) and near doubles (6 + 7 is 6 + 6 and one more).
  - **The toy kiosk**: counting $1, $2 and $5 coins and paying an exact price.
  - **Five and some more**: seeing 8 on the ten-board as a full row of five and three more, and building a number on the board.
- Three new Grade 1 missions from the CABA curriculum check (43 missions in all): **An equal snack** (equal groups, and sharing cookies by building one share), **The garden balance** (which is heavier on a pan balance, balancing with toy bricks), and **The garden clock** (whole hours on a clock face drawn with its 12 numbers, ordering the day by hours). Grade 1 also gains the cone, the prism and the pyramid among the solids, a calculator to check results in "Everything came back home!", measuring with a ruler in centimeters, and the months of the year.
- **Let's review** on the Grade 1 map: five short challenges from missions already solved, with new numbers. Challenges answered wrong (in a mission or a review) come back first; ones answered right come back after 1, 3, 7 and then 14 days. Right answers earn stars like "new numbers". The schedule is kept on the device, per student.

### Changed
- Grade 1 challenges can no longer be passed by guessing. When the answer is a number the child counts or works out, they type it on a big number pad; every other challenge has three answers, and each wrong one is a typical mistake (counting a toy twice, taking the longer row for "more", counting the starting square as a hop).
- After a wrong answer in a Grade 1 mission, Átomo brings the same challenge with new numbers and a new picture, with the hint open, so pressing every button in turn no longer works. "New numbers" now works on both challenges of every mission.
- Several Grade 1 second challenges now ask the child to do the mathematics instead of choosing an explanation: how many toys there really are after a double count, which card is in the middle, how many hops from one square to another, how many go in the other basket, how many votes in all.
- The five-question Grade 1 chapter checks use typed numbers and three options as well.
- "Build N" in Grade 1: in three missions the child shows a number by doing it, tapping objects from a pile into a target (4 sand toys into the pocket, one pile of seed for each bird, the counters missing on the ten-board). There is no counter on screen: the child counts what they move. New versions after a mistake work the same way.
- Every Grade 1 answer with words has its own "listen" button, so a child who cannot read yet hears each option before choosing (numbers and shapes need none). It uses the device's own voice, like the other read-aloud buttons.
- The equals sign in Grade 1 now also means "is the same as": parts and whole are written total first (6 = 2 + 4), and a new challenge asks for the missing number in 8 + 2 = 2 + ?, where answering 10 is the typical slip.
- Simpler Grade 1 explanations: the shapes lesson no longer says that a square is a special rectangle, and the rules lesson shows Sol adding one and Teo repeating the dance instead of a general statement about rules.
- Grade 1 numbers follow the CABA curriculum (Resolución 5426/2019): numbers up to 100 are read as "thirty and four" (34 = 30 + 4) and through the regularities of the series, not as tens and ones. Missions at home and with the friends stay within 20; from the park on, tracks and counting go up to 100, including counting by tens. "Numbers up to one hundred" comes back home, where the child labels the big sticker box. The check is written up in the project documentation.

## [2.10.4] - 2026-11-30

### Fixed
- Secundaria lessons no longer scroll sideways on phones when a step contains a long formula.
- Better text contrast (WCAG AA): the main blue and green buttons and links, challenge labels, and the house-style note are darker and easier to read.

### Changed
- The English version now uses American spelling throughout (liters, meters, color, center, math, and so on), matching the en-US locale.
- Removed unused interface texts and an unused Grade 1 catalog component.

## [2.10.3] - 2026-11-30

### Added
- Secundaria year pages mark finished lessons with a green check, and their Start button takes the student to the first unfinished lesson.

## [2.10.2] - 2026-11-30

### Added
- Finished missions show a green check on every grade map (Grades 1–7).
- The main button of each grade map ("Build", "Open the hangar!" and the others) and "Continue" on the home page now take the student to the first unfinished mission instead of always starting from the first one.
- What a student solved on another device is brought in when they are chosen (and once per visit), so the checks and "continue" work everywhere; a right "new numbers" answer also counts as solving that mission question.

## [2.10.1] - 2026-11-30

### Changed
- Profiles in a family account are called students everywhere ("Sumar un estudiante" / "Add a student"), in the picker, the Familia hub and the header.
- The "back to the map" link on Grade 2–7 mission pages is now a full-size button, the scene header keeps the team emblem next to its name with the step badges on the right, and scenes fill their frame edge to edge.
- Removed the small "challenge data are below" line under mission scenes.
- Behind the scenes, the database schema is now a single file and every part of the code uses the student naming; progress and accounts are kept.

## [2.10.0] - 2026-11-30

### Added
- Familia hub for grown-ups (Familia button in the header): one tab per child with a progress report — a summary (missions finished, right answers, accuracy, days practised, best streak, last practice), progress per grade with chapter bars (locked chapters marked Premium, secundaria topics as ready / in progress / not started), topics worth reviewing (5 answers or more and under 70% right, with a link to practise), and training-game results (rounds, accuracy, best level).
- Children can be edited (name, grade, hero) or deleted for good (confirmed by typing their name) from the hub, and new children added there. Signed-out visitors see a sample report and can create a family account.

### Changed
- Missions in every primary grade now count towards results, including the new-numbers versions in Grades 2 and 4, each checked on the server. Wrong answers and training-game rounds are checked too and kept only for the report; they never change stars.
- Premium moved out of the children's menu into the Familia hub, and the "For parents" numbers left the Stars page.

## [2.9.0] - 2026-11-30

### Added
- Child profiles: a family account can hold up to four children, each with a first name or nickname, a grade and a hero. Right after signing up, the family names the first child before playing; what was played on the browser while signed out moves to that child.
- "Who is playing now?": a device remembers the last child, and a child button in the header (showing the child's hero) switches between children or adds a new one.
- Every child keeps their own progress, stars and mission answers, on the device and on the server; the same mission counts once for each child.

### Changed
- Progress is now stored per child instead of per account. Because the app is still in development, earlier account-level progress is not carried over.

### Fixed
- Grade 1 mission and day-map pages no longer show both heroes at once when Lola is chosen.

## [2.8.0] - 2026-11-30

### Added
- Every Grade 1 mission now opens with an illustrated picture of the place of the day, like the story scenes in Grades 2–7: getting ready at home, meeting friends on the street, the playground, the garden and the walk back home, with the sky moving from morning to sunset. Each right answer adds something to the picture — toys in the backpack and the door opening, friends arriving, a ball and a kite, a sprout that becomes a flower, lights in the windows and a photo of the day.

## [2.7.7] - 2026-11-30

### Changed
- The Grade 7 Agencia Lupa detective scene is redrawn. Each of the eleven Buenos Aires places has detailed art: the Boedo school library with full bookshelves, the café on Avenida de Mayo with its street window and marble tables, downtown streets with the Obelisco and a colectivo, the iron gates and cobblestones of San Telmo, a colourful La Boca framing workshop, a top-down plan of Palermo's park, a print shop, the post office, the newspaper archive, the school-fair tent and the schoolyard with the flag. The case board is now a real corkboard with photo cards, red pins and red string, hung on the wall indoors and on an easel outdoors. Clues and cards still appear as each challenge is solved.

## [2.7.6] - 2026-11-30

### Changed
- Chispa's garage in Grade 6 now shows a realistic Formula 1-style car: a low body below the top of the tyres, a small air intake and halo over the driver, the rear wing right above the rear axle, a low nose with a two-element front wing, and tyres with a coloured sidewall stripe. Every season upgrade appears in its proper place on the car and lights up as before.

## [2.7.5] - 2026-11-30

### Changed
- The Grade 6 Copa Mundoki racing scene is redrawn. Chispa (number 23) and Nico (number 2) are now single-seater race cars with front and rear wings, a driver's helmet and wide tyres, on the track, in the last-lap duel and in Chispa's garage. Every circuit has a fuller backdrop: the team's pit garages, the Buenos Aires skyline with a cable-stayed bridge by the river, layered snowy Andes with condors, the sunset hills of Córdoba, a jungle waterfall in the rain, windy Patagonian steppe with wind turbines and a guanaco, a night track under the southern lights, and a packed grandstand for the final. Car movement, duels and garage upgrades work as before.

## [2.7.4] - 2026-11-30

### Changed
- The Grade 5 Cóndor mission scene is redrawn in every part of the trip. Base Patagonia has a sky with the Andes, a mission-control building with a radar dish, a lattice launch tower, and a detailed rocket with fins, a porthole and a nozzle that lifts off in flame and smoke. In space the ship has a cockpit, an engine glow and panelled solar wings, flying past a cratered Moon and a banded Mars. On the Moon, the lander has a gold descent stage and landing legs, the rover has spoked wheels, and Earth shines in the sky; Mars has dunes, rocks and a glass dome base with the flag; Phobos sits under a huge Mars; and the crew comes home under a striped parachute to a welcome table. Every animation and step reward works as before.

## [2.7.3] - 2026-11-30

### Changed
- The Grade 4 plane adventure is redrawn. La Golondrina is now a realistic high-wing light plane in the style of a Cessna: the wing sits on the cabin roof with struts, the body tapers to a swept tail fin, and it has a cowling with a propeller and three wheels with fairings. The hangar has plank walls, roof trusses, hanging lamps and a view of the runway with a windsock; the trip map shows the sea, the Andes and a compass; every destination postcard has richer scenery (jungle and mist at Iguazú, cacti at Humahuaca, condors at Aconcagua, icebergs at Perito Moreno, coloured houses at Ushuaia, cliffs and gulls at Península Valdés); and the festival has a sunny sky and a decorated hangar. Every challenge piece appears at the same mission as before.

## [2.7.2] - 2026-11-30

### Changed
- The Grade 2 wizard-quest scene is redrawn. Each of the six places has its own full-width illustrated background: the Gem Market with its stalls, the Stepping-Stone River, Mirror Lake, the Crystal Mine, the Shape Forest and the Tangled Tower. Wizard Embrollo, Átomo and the six friends (Pipa, Tuco, Mora, Ramón, Teo and Chispa) are now drawn characters instead of emoji; the magic cage glows, the spell knots sit on a rope and turn gold when untied, and freed friends appear as small portraits. The story works exactly as before.

## [2.7.1] - 2026-11-30

### Changed
- The Grade 3 house scene is redrawn: it now fills the whole frame, with a sky, drifting clouds, hills, neighbours' houses, trees, a pavement and a street. Before building starts, the empty lot shows Rosa's site strings and a faint outline of the planned house. Every house piece — brick pallets, foundation, walls, tiled roof, windows, door, moving truck, Canela and the party — has new, more detailed art; pieces still appear at the same missions as before.

## [2.7.0] - 2026-11-30

### Changed
- Every Train game has a new, fuller scene: grassy cliffs, a river and a stone base under the Water Locks cylinders; hills and a floating island with a tree for the Sky Balloon; a castle tower and a lake for the Angle Cannon; a lantern-lit crystal mine with a tunnel gate for the Gem Express; a palm island for the Sea Cannon; and a moonlit chasm with a gear machine and a glowing portal for the Gear Bridge.
- Text in Train is larger and easier for children to read: game tabs, the question under the scene, feedback, and the labels drawn inside every game. Sea Cannon axis numbers are easier to see against the water, and the grid sits lower so the axis titles no longer cover the numbers.
- Lesson pages in every grade show the mission title in the top bar and the story text in large type; the small chapter label above the title is gone.
- Grade maps no longer show the small "Choose a mission" link or the mission-count line, and the duplicate top navigation is removed.
- Grade 2 mission cards on the adventure map show illustrated scenes, including a gem market.
- Grade 2 place-value blocks (hundreds, tens and ones) are equal squares with large, readable numbers, and the "Let's try an example" heading has proper spacing.

## [2.6.0] - 2026-11-20

### Changed
- Grade 4 challenges can no longer be passed by pressing every button in turn. Answers that are a number are typed on a large number pad — whole numbers up to millions, fractions such as 3/4, and decimals such as 2,08 — and every other question offers three or four options built from typical mistakes, reshuffled on each attempt.
- Typed answers accept any equal way of writing the value: 1/2 for 2/4, 2.08 or 2,08, and 700.000 with a thousands separator.
- After a wrong answer in a Grade 4 mission, the buttons pause briefly, Nina works the problem out again with other numbers, and a new version appears with its hint already open. The fraction strips, angles, number lines and other models above the question show that version's own numbers, and in "why" questions the right option changes too.
- The five-question checks at the end of each Grade 4 unit also use typed answers and three or four options.

## [2.5.0] - 2026-11-20

### Changed
- Grade 3 challenges can no longer be passed by pressing every button in turn. Answers that are a number (up to 10,000) are typed on a large number pad, and every other question offers three or four options built from typical mistakes, reshuffled on each attempt.
- After a wrong answer in a Grade 3 mission, the buttons pause briefly, Rosa writes the problem again with other numbers, and a new version of the challenge appears with Átomo's hint already open. Each version keeps the same skill and building-site object, and in "why" questions the right option changes too. A house piece is added only for a correct answer.
- The five-question checks at the end of each Grade 3 unit also use typed numbers and three or four options.
- Stars for Grade 3 missions count each challenge once, whichever version was solved, and the answer is re-checked on the server.

### Fixed
- The "Your answer" label next to typed answers is now read by screen readers only instead of appearing on the page (Grades 2 and 3).

## [2.4.0] - 2026-11-20

### Changed
- Grade 2 challenges can no longer be passed by pressing every button in turn. Answers that are a number are now typed on a large number pad, and every other question offers three or four options built from typical mistakes, reshuffled on each attempt.
- After a wrong answer in a Grade 2 mission, the buttons pause briefly, the wizard "changes the numbers", and a new version of the challenge appears with Átomo's hint already open. Each version keeps the same skill and story object but uses new numbers, and in "why" questions the right option changes too. A knot of the spell unties only for a correct answer.
- The five-question checks at the end of each Grade 2 unit also use typed numbers and three or four options.

## [2.3.0] - 2026-11-18

### Added
- Secundaria exam-prep mode for 1.º and 2.º año (Grades 8 and 9): calm, adult lessons without story heroes, built to help teens understand a topic and arrive ready for their *prueba*. Each lesson has a readiness check, a real-life situation, an interactive model, a worked example, a common mistake, typed practice with one hint per exercise, and an exit check; typical wrong answers get a short explanation of the mistake.
- Grade 8 (1.º año) now covers its whole year: 12 topics and 36 lessons — integers, rationals, algebraic expressions, tables and graphs, direct and inverse proportion, first equations, angles between parallel lines, geometric loci, frequencies, probability through experiments, and modelling. Grade 9 (2.º año) has its first four topics.
- New interactive models: parallel lines cut by a transversal, equidistant points (circle, perpendicular bisector, angle bisector), an editable frequency table with a bar chart, and a coin and die simulator that shows the relative frequency approaching the probability.
- Answers are typed on the phone's number keypad and sit inside the math line; angle answers may include the degree sign, and large numbers may be written with a thousands separator (6,200 or 13.500).

### Changed
- The first topic of each secondary year is free: G08-01 (integers) for Grade 8 and G09-03 (linear relationship) for Grade 9. Other topics require Premium, and answers are checked on the server.
- The previous space-themed Grade 8/9 units and the old linear-equations topic page were replaced by the new lessons.
- Secondary answers earn stars but no rewards from the children's game world (ships, planets, outfits, guardians).
- On a shared device, each signed-in account now keeps its own list of solved questions, so a second student's correct answers are counted too.

## [2.2.10] - 2026-11-18

### Security
- Hardened social sign-in: the sign-in window now hands its result only to Mundoki itself, and an account with two-step verification is no longer left signed in before the second step is completed.
- Two-step verification recovery codes and authenticator secrets are now generated only with a cryptographically secure random generator.

## [2.2.9] - 2026-11-17

### Changed
- Hardened sign-in by requiring a private, sufficiently strong authentication secret for D1-backed Workers and blocking direct magic-link issuance without the configured flow.
- Stopped writing magic-link URLs and tokens to logs.

## [2.2.8] - 2026-11-17

### Changed
- Updated `AGENTS.md` release and pull-request workflow rules so `CHANGELOG.md` is updated prior to PR creation and direct `main` commits, and existing branch version bumps are preserved.

## [2.2.5] - 2026-11-17

### Changed
- Separated sign-in and registration (`/es-ar/login/`, `/en-us/login/`) from the family/admin account page (`/es-ar/cuenta/`, `/en-us/account/`), with server-side session checks redirecting unauthenticated visitors to login and authenticated visitors away from login.
- Protected `/admin/promos/` with a server-side admin check so unauthenticated or non-admin visitors are redirected to the home page, added common discount percentage presets, and updated the account header label to show `Admin account` (`Cuenta de administrador`) for administrators.
- Removed the redundant top breadcrumb/back-link bar (`nav.mk-crumb`) from grade hub and Grade 1 lesson pages.
- Updated `package.json` script references from `npm` to `pnpm`.

## [2.2.3] - 2026-11-17

### Changed
- Added an isolated staging environment with its own test database and Worker, giving the team a separate place to validate changes before production releases.
- Improved signup password autofill behavior so browsers can distinguish signup credentials from sign-in credentials.

## [2.2.1] - 2026-11-17

### Changed
- Removed the redundant three-step instructions from the Grade 2 adventure map so the mission list appears sooner.

## [2.2.0] - 2026-11-17

### Added
- Server-enforced Premium access rules (`first chapter` of each grade and skill-game level 1 free; remaining missions and game levels 2–3 require Premium) with a dedicated lock screen and Premium badges on locked mission links.
- Unified Pricing configuration (`9999` ARS/month) across the Premium page, Mercado Pago checkout, and promotional quotes.

### Changed
- Redesigned the Account, Progress (Stars), and Premium pages on the Mundoki design system, with automatic locale detection on `/`.
- Hardened magic-link sign-in to prevent account enumeration and disallow implicit registration via magic link.
- Separated Grade 1 and Grade 2 client story/evidence helpers from full lesson content so locked mission texts are not bundled to the browser.

### Removed
- Retired the legacy Play workspace and redirected `/es-ar/jugar/` and `/en-us/play/` routes to the skill-training hub.

## [2.1.0] - 2026-11-17

### Added
- Added six bilingual (`es-AR` / `en-US`) HTML5 Canvas skill-training mini-games under `/es-ar/entrenar/` and `/en-us/train/`: Water Locks (addition), Sky Balloon (subtraction), Angle Cannon (multiplication), Gem Express (division), Isometric Sea Cannon (`(X, Y)` coordinates), and Gear Bridge (combined operations).
- Added localized About, Privacy Policy, and Terms of Use pages (`/es-ar/acerca/`, `/es-ar/privacidad/`, `/es-ar/terminos/` and `/en-us/about/`, `/en-us/privacy/`, `/en-us/terms/`).

### Changed
- Unified all pages onto a single site layout (`AppLayout`) with a desktop top navigation bar, mobile side drawer, and stable scrollbar gutter to prevent header layout shifts across pages.

## [2.0.0] - 2026-11-17

### Changed
- Rebuilt the Grade 3–7 lesson adventures around each learner’s mission, so solving a task visibly advances the story.
- Reworked bilingual lesson prompts, examples, hints, explanations, and scenes to connect the mathematics to the story while preserving the course learning goals.

### Added
- Added generated Grade 6 practice with new numbers and server-verified answers during racing missions.

## [1.1.0] - 2026-11-16

### Changed
- Replaced Grade 2’s disconnected road-trip framing with a six-chapter wizard adventure. Lesson tasks now help the learner advance the story, free friends, and see a clear result from correct answers.
- Reworked Grade 2 lesson prompts and hints to fit the new story while preserving the mathematics and bilingual course.

## [1.0.2] - 2026-11-16

### Added
- Grade 1 "Day" interactive story adventure (`DayLesson` and `DayMap`) with bilingual missions, hints, and replayable practice.
- Worked visual diagrams and step-by-step hints across Grades 5–7 adventures (Moon, Ocean, and Park).
- Deterministic practice exercise generators across 41 skills and server-side mission attempt verification in progress sync.
- Unified grade hub experience and updated lesson-authoring guidelines.

## [1.0.1] - 2026-11-16

### Changed
- Reduced the background promo billing reconciliation schedule from every 10 minutes to every 6 hours to keep logs and Worker invocations lean while preserving reliable daily retries.

### Added
- Standardized release versioning, pre-push PR version checks, and automated Cloudflare Workers deployment workflow with product-level release notes.

## [1.0.0] - 2026-11-16

### Added
- Bilingual (`es-AR` / `en-US`) visual mathematics learning platform aligned with the CABA primary and secondary curriculum (Grades 1–7 and Secundaria 1–5).
- Interactive visual math playgrounds, guided adventures, deterministic exercise generation, and server-side answer verification.
- User accounts with email/password, magic link, and 2FA (TOTP + backup codes) authentication backed by Cloudflare D1.
- Premium subscription checkout and webhook synchronization via Mercado Pago, plus personal promotional invite management.
