# playiqzoo.com

The website of IQ Zoo, on GitHub Pages. `CNAME` holds its address; iqzoo.github.io leads there. Plain HTML, CSS and JavaScript without a build step: what is on `main` is online.

- Store links: `STORES` in `js/main.js`. While one is empty, its button says "Coming soon".
- Words in all languages and the languages of each country: `js/words.js`.
- Texts of the pages: English is in the `.html` files (every element with `data-s`), the other languages are in `js/text/`, in the same order. A change in one
  needs the same change in all of them.
- `imprint.html` is in German for everybody (the owner's wish), only the links below it are translated.
- `terms.html` and `privacy.html` hold the final legal texts in German and English, the same words as in the game: change them only together with the game. German visitors
  see German, everybody else English. On the privacy page the other languages also have a translation of the website part (`.others`). `terms.html` is not counted.
- `withdraw.html` is the withdrawal button that Austrian law wants (FAGG § 13a), so its link stays at the bottom of every page and the words of link and button stay as they are. It sends to the function `store` in the app's repository.
- `delete.html` tells players how to have their account deleted. The stores link to it, so its address must stay. It must match what the game really deletes and keeps. The subject of the email stays English in every language.
- `feedback.html` sends stars and a message to the counting service, which stores them and tells the owner.
- The scene (`js/scene.js`) uses the numbers of the app's home screen; `img/cup.webp` was drawn by the app's own code.
- `stats.html` shows the owner's numbers to somebody with a temporary link (`#code`). The server (function `share`, code in the app's repository) checks the link and
  closes it 10 minutes after the first tap. It is not counted, not linked from other pages, and holds no numbers itself. `#de-code` shows it in German (`js/lang.js`).
- `js/count.js` sends visits and taps to the counting service, whose code is in the app's repository.
- Pages count their openings too (`js/page.js`). They only show what visitors of the Impressum did besides (table `site.imprint_visits`), and are not in the public numbers. `js/count.js` also sends how long a page was seen.
- This repository is public: no keys, no private addresses, no alert topics.
