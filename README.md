# Paparazzi

A daily celebrity trivia game. You get seven prompts a day and 25 seconds for each. The rarer your answer, the more your shot is worth.

**Play:** https://thejimbros.github.io/paparazzi/

| Rarity | Points |
| --- | --- |
| Common | 20 |
| Red Carpet | 40 |
| Backstage | 60 |
| Exclusive | 80 |
| VIP | 100 |

A perfect day is 700. Everyone gets the same seven prompts, and a new set arrives at midnight local time.

## Files

- `index.html` is the whole game. There is no build step: open it in a browser, or serve the folder.
- `answers.js` holds every prompt and answer.
- `art.js` draws the cars, the crowd and every character as SVG.
- `ten-shots/` only forwards old preview links to the main page.
- `cover.png` is the link preview, and `icon.png` is the tab icon.

## Editing answers

Each block in `answers.js` is one prompt. The first line is `@group|prompt|note`. The next five lines are the answers from Common to VIP, separated by `;`. Add other spellings after `=`, like `Dwayne Johnson=The Rock`.

Each day uses one prompt from each group, A to G. Adding or removing a prompt changes the order of upcoming days.

## 100 Ducks

A second game, in `100-ducks/`: https://thejimbros.github.io/paparazzi/100-ducks/

A daily game show about what you know. Five of six quick games each day, 20 ducks per game, score out of 100.
`questions.js` holds every question, `game.js` the rules, `index.html` the page. Everyone gets the same show on the same date.

## Wild Goose Chase

A third game, in `goose-chase/`: https://thejimbros.github.io/paparazzi/goose-chase/

A goose chases you while you answer two-choice questions. One counted run a day, the same questions for everyone.
A dare link holds the sender's run in the address, so a friend can race their ghost. There is no server.

## Taken

In `taken/`: https://thejimbros.github.io/paparazzi/taken/

One question a day, played in a group. Everyone gets five guesses. The first person to say an answer owns it for the day, and anyone who tries it later loses that guess.
A name is worth 10 points, plus 1 for every four names already gone. The owner gets 10 more each time someone else tries it.

- `game.js` is the game, `index.html` the page and styles, `questions.js` every question and answer.
- `db.js` talks to a Firestore database over HTTP. `config.js` holds the project ID. Until it's filled in, only practice against the computer is open.
- `firestore.rules` is what stops cheating: one owner per answer, five guesses each, nothing edited or deleted. Paste it into the project's Rules tab after any change.

## Literally

In `literally/`: https://thejimbros.github.io/paparazzi/literally/

One picture with 12 everyday things in it (animals, foods or sayings), each drawn as what the words say. Type them to find them. Harder ones are worth more, and a full picture is 100 points. A hint halves that one's points.

- `pictures.js` holds every drawing, answer, hint and points value. `game.js` is the game, `index.html` the page and styles.
- Links can open one picture (`#food`) or one thing in it (`#food-8`).

## Goldilocks

In `goldilocks/`: https://thejimbros.github.io/paparazzi/goldilocks/

Five questions a day, played alone. 100 imaginary people were asked the same question, and you want the answer exactly 50 of them gave. The answer closest to 50 always scores 100, and every person further away than that costs 2, so any day can reach 500.

- `questions.js` holds the days in order, starting from 18 December 2026. A line starting with `# ` names the day's theme, then come five questions. Each question is one line, then one line of answers separated by `;`. Other wordings go after `=`, and the number after `~` is how many of the 100 say it. A question ending in `?` is shown as it is, and anything else gets "Name" in front.
- A theme ending in `!` belongs to its date (Boxing Day, Valentine's Day). There are 60 days, which lasts until 15 February 2027. After that the days come round again without the dated ones. Add new days at the end, and don't reorder or remove days that have already been played.
- The archive is at `#days`, and every day has its own link, such as `#2026-12-19`. Days after today can't be opened. Days played late don't count towards days in a row.
- `bowl` and `heat` in `game.js` draw the porridge at any temperature from 0 to 100: spilling and bubbling when lots of people said it, ice when hardly anyone did. Answers worth 90 points or more get the gold bowl, and the best answer gets a spoon. `cover.png` and `icon.png` are made from the same drawing.
- The numbers are estimates, not a survey. How many answers each person gives in total was checked against the averages in Castro, Curley and Hertzog (2021), https://doi.org/10.3758/s13428-020-01454-9, for the questions that overlap.
- `game.js` is the game, `index.html` the page and styles. When `game.js` or `questions.js` changes, raise both `?v=` numbers in `index.html` so nobody gets a mix of old and new files.
