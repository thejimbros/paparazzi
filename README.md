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
