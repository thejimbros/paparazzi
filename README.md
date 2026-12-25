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

## Ten Shots

A preview of a new version of Paparazzi, in `ten-shots/`: https://thejimbros.github.io/paparazzi/ten-shots/

One question a day and ten answers. A rival photographer, Vic, takes the most famous names before each shot and while you think. Each name is worth 2 to 10 points, so ten VIPs is 100.
It is one file, `ten-shots/index.html`, and it reads the main game's `answers.js` and `art.js`. It uses the 70 prompts that have at least 110 answers.
