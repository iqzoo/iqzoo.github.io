import { FR } from './lang-fr.js';
/* global d3 */
/**
 * The language of the page behind a temporary link. The owner chooses it with the link: stats#code is English, stats#de-code German, stats#fr-code French.
 * The English texts are the keys. A new text on the page needs a line here and in lang-fr.js.
 */
const [, prefix, rest] = location.hash.slice(1).match(/^(?:(de|fr)-)?(.*)$/);
export const code = rest;
const german = prefix === 'de';
const french = prefix === 'fr';

const DE = {
  // Before the numbers
  'IQ Zoo statistics': 'IQ Zoo Statistik',
  'One moment …': 'Einen Moment …',
  'You are invited to see our numbers.': 'Du bist eingeladen, unsere Zahlen anzusehen.',
  'Ask for a new link to see the newest numbers.': 'Frag nach einem neuen Link, um die neuesten Zahlen zu sehen.',
  'That didn’t work. Check your internet and try again.': 'Das hat nicht geklappt. Prüfe dein Internet und versuch es noch einmal.',
  'Show the numbers': 'Zahlen ansehen',
  'Try again': 'Noch einmal',
  Privacy: 'Datenschutz',
  // Top
  'brought the most views:': 'brachte die meisten Aufrufe:',
  of: 'von',
  '.': '', // "1,31 Mio." already ends with one
  Fetched: 'Abgerufen am',
  ', so they can be behind what you see in the apps.': ' und können deshalb hinter den Apps zurückliegen.',
  'Green and red: change against the': 'Grün und Rot: Veränderung gegenüber den',
  'days before. Counting began on 17 Dec, for the website on 20 Dec.': 'Tagen davor. Gezählt wird seit 17. Dez., auf der Website seit 20. Dez.',
  Period: 'Zeitraum',
  'Last 7 days': 'Letzte 7 Tage',
  'Last 30 days': 'Letzte 30 Tage',
  'Last 90 days': 'Letzte 90 Tage',
  'Show change': 'Veränderung',
  'Period before': 'Zeitraum davor',
  'Last full day': 'Letzter ganzer Tag',
  'Green and red: what the last full day added. That is yesterday, and for social media the newest day Metricool has. For website and game a day ends at 23:00 Israel time.':
    'Grün und Rot: was am letzten ganzen Tag dazukam. Das ist gestern, und für soziale Medien der neueste Tag von Metricool. Bei Website und Spiel endet ein Tag um 23:00 Uhr israelischer Zeit.',
  // Money
  Money: 'Geld',
  '€ made after tax and expenses (netto)': 'Verdient nach Steuern und Ausgaben (netto)',
  'All time: what the stores pay out, minus expenses, social insurance (SVS) and income tax. Fixed yearly fees (about €270 in 2027) are not taken off.': 'Insgesamt: was die Stores auszahlen, minus Ausgaben, Sozialversicherung (SVS) und Einkommensteuer. Feste jährliche Gebühren (2027 etwa 270 €) sind nicht abgezogen.',
  'SVS and income tax, already off': 'SVS und Einkommensteuer, schon abgezogen',
  'sales have no euro amount yet and are not counted.': 'Verkäufe haben noch keinen Eurobetrag und sind nicht mitgezählt.',
  // Key figures
  Followers: 'Follower',
  'Social views': 'Aufrufe',
  'all four platforms': 'alle vier Plattformen',
  'Website visits': 'Website-Besuche',
  'each device once a day': 'jedes Gerät einmal am Tag',
  'App button taps': 'Download-Klicks',
  'download buttons on the website': 'Download-Knöpfe auf der Website',
  'App accounts': 'App-Konten',
  'signed up in the app': 'in der App angemeldet',
  // Social media
  'Total views': 'Aufrufe insgesamt',
  'All four platforms added up, from the start of the chosen period. Touch the line to see a day.': 'Alle vier Plattformen zusammengezählt, ab dem Beginn des gewählten Zeitraums. Tippe auf die Linie, um einen Tag zu sehen.',
  'that day': 'an dem Tag',
  'Views per day': 'Aufrufe pro Tag',
  followers: 'Follower',
  views: 'Aufrufe',
  published: 'veröffentlicht',
  'views up to': 'Aufrufe bis',
  'Each chart has its own scale. A day without a bar has no views or has not been reported yet; YouTube reports a few days late.':
    'Jedes Diagramm hat seinen eigenen Maßstab. Ein Tag ohne Balken hat keine Aufrufe oder wurde noch nicht gemeldet; YouTube meldet ein paar Tage später.',
  'These numbers didn’t load.': 'Diese Zahlen wurden nicht geladen.',
  'No data in this period yet.': 'Noch keine Daten in diesem Zeitraum.',
  'no number': 'keine Zahl',
  'per day, highest': 'pro Tag, höchster Wert',
  // Website
  'Visits per day': 'Besuche pro Tag',
  'App button taps per day': 'Download-Klicks pro Tag',
  visits: 'Besuche',
  taps: 'Klicks',
  'Where visitors come from': 'Woher die Besucher kommen',
  From: 'Von',
  Other: 'Andere',
  Total: 'Gesamt',
  'Opened site': 'Website geöffnet',
  'Tapped download': 'Download geklickt',
  'Conversion: download taps for every 100 visits. Since 24 Dec only a person’s first download tap of the day counts. Before that, tapping both the iPhone and the Android button counted twice.':
    'Conversion: Download-Klicks pro 100 Besuche. Seit 24. Dez. zählt nur der erste Download-Klick einer Person am Tag. Davor zählte doppelt, wer auf iPhone und auf Android klickte.',
  'Visitors by country': 'Besucher nach Land',
  Country: 'Land',
  Visitors: 'Besucher',
  'Nobody in this period yet.': 'In diesem Zeitraum noch niemand.',
  'Counted since 23 Dec, on the new website only. A person counts once a day. The iPhone and Android shares are from the download taps.': 'Gezählt seit 23. Dez., nur auf der neuen Website. Eine Person zählt einmal am Tag. Die Anteile von iPhone und Android beziehen sich auf die Download-Klicks.',
  Unknown: 'Unbekannt',
  'other countries': 'andere Länder',
  'other country': 'anderes Land',
  'Download taps per 100,000 views, by day': 'Download-Klicks pro 100.000 Aufrufe, nach Tag',
  Day: 'Tag',
  tap: 'Klick',
  early: 'früh',
  'Per app and day, not per reel. “Early” means Metricool may still add views to that day, so the number can fall. A dash means fewer than 1,000 views, or not reported yet.': 'Pro App und Tag, nicht pro Video. „Früh“ heißt, dass Metricool für diesen Tag noch Aufrufe ergänzen kann und die Zahl dann sinkt. Ein Strich heißt weniger als 1.000 Aufrufe oder noch nicht gemeldet.',
  // Game
  Game: 'Spiel',
  Open: 'Öffnen',
  Close: 'Schließen',
  'Nobody has played yet. This part fills itself once the app is in the stores.': 'Noch hat niemand gespielt. Dieser Teil füllt sich, sobald die App in den Stores ist.',
  'Players per day': 'Spieler pro Tag',
  'New accounts per day': 'Neue Konten pro Tag',
  'new accounts': 'neue Konten',
  players: 'Spieler',
  Players: 'Spieler',
  'New players in this period:': 'Neue Spieler in diesem Zeitraum:',
  'Matches 1 vs 1:': 'Partien 1 gegen 1:',
  'Games with friends:': 'Partien mit Freunden:',
  'Feedback from app and website:': 'Feedback aus App und Website:',
  'Average stars:': 'Sterne im Durchschnitt:',
  'Average campaign level:': 'Level im Durchschnitt:',
  'Accounts active in the last 7 days:': 'Aktive Konten in den letzten 7 Tagen:',
  'Accounts deleted in this period:': 'Gelöschte Konten in diesem Zeitraum:',
  // Averages, guesses and what is worth knowing
  Statistics: 'Statistik',
  Average: 'Durchschnitt',
  'views a day. Guess for tomorrow': 'Aufrufe am Tag. Schätzung für morgen:',
  'visits a day. Guess for tomorrow': 'Besuche am Tag. Schätzung für morgen:',
  'taps a day. Guess for tomorrow': 'Klicks am Tag. Schätzung für morgen:',
  'players a day. Guess for tomorrow': 'Spieler am Tag. Schätzung für morgen:',
  'new accounts a day. Guess for tomorrow': 'neue Konten am Tag. Schätzung für morgen:',
  guess: 'Schätzung',
  'Blue: real numbers. Grey: the guess for tomorrow. Dashed line: average.': 'Blau: echte Zahlen. Grau: die Schätzung für morgen. Gestrichelte Linie: Durchschnitt.',
  'Metricool’s daily totals go up to': 'Die Tageszahlen von Metricool reichen bis',
  'Worth knowing': 'Gut zu wissen',
  'When to post': 'Beste Uhrzeit zum Posten',
  Posted: 'Gepostet',
  'Typical views': 'Typische Aufrufe',
  'Before 12:00': 'Vor 12:00',
  '12:00 to 17:00': '12:00 bis 17:00',
  'After 17:00': 'Nach 17:00',
  'Typical is the middle video of each group, so one hit doesn’t decide it. Israel time, videos older than 2 days.': 'Typisch ist das mittlere Video jeder Gruppe, damit nicht ein einziger Hit entscheidet. Uhrzeit in Israel, Videos älter als 2 Tage.',
  'Too early to plan by this: each time needs at least 5 videos.': 'Noch zu früh, um danach zu planen: Jede Uhrzeit braucht mindestens 5 Videos.',
  'Hits and followers': 'Hits und Follower',
  'The 3 best videos brought': 'Die 3 besten Videos brachten',
  'of all video views.': 'aller Videoaufrufe.',
  'Growing fastest now:': 'Wächst gerade am schnellsten:',
  'views in about a day.': 'Aufrufe in etwa einem Tag.',
  'Best at turning views into followers:': 'Macht aus Aufrufen am meisten Follower:',
  'new followers per 10,000 views.': 'neue Follower pro 10.000 Aufrufe.',
  'What 100,000 views bring': 'Was 100.000 Aufrufe bringen',
  'Views on': 'Aufrufe auf',
  'Download taps': 'Download-Klicks',
  'Which app sends people to the website, counted since 21 Dec. Visitors whose app isn’t known are left out.': 'Welche App Leute auf die Website bringt, gezählt seit 21. Dez. Besucher, deren App nicht bekannt ist, fehlen hier.',
  // Videos
  'Views of every video': 'Aufrufe von jedem Video',
  'Green and red: views added since about this time yesterday, for all apps together.': 'Grün und Rot: Aufrufe, die seit etwa gestern um diese Zeit dazukamen, für alle Apps zusammen.',
  'Sort by': 'Sortieren nach',
  'Sort videos by': 'Videos sortieren nach',
  Newest: 'Neueste',
  'Most views': 'Meiste Aufrufe',
  'Facebook views': 'Aufrufe auf Facebook',
  'Instagram views': 'Aufrufe auf Instagram',
  'TikTok views': 'Aufrufe auf TikTok',
  'Tap a video for each app’s views.': 'Tippe auf ein Video, um die Aufrufe je App zu sehen.',
  'No videos in this period.': 'Keine Videos in diesem Zeitraum.',
};

const TEXTS = { de: DE, fr: FR }[prefix];
export const t = (text) => TEXTS?.[text] || text;

/** Puts the texts of the HTML file into the language of the link. */
export function translate() {
  if (!TEXTS) return;
  document.documentElement.lang = prefix;
  document.title = t(document.title);
  const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (texts.nextNode()) {
    const node = texts.currentNode;
    const text = node.data.trim();
    if (text in TEXTS) node.data = node.data.replace(text, () => TEXTS[text]);
  }
  for (const el of document.querySelectorAll('[aria-label]')) el.ariaLabel = t(el.ariaLabel);
}

/** Numbers and days as they are written in the language. */
const local = TEXTS && d3.formatLocale({ decimal: ',', thousands: german ? '.' : '\u202f', grouping: [3], currency: ['', '\u00a0€'] });
const format = (spec) => (TEXTS ? local.format(spec) : d3.format(spec));
export const whole = format(',');
export const plain = (n) => String(n).replace('.', TEXTS ? ',' : '.');
export const short = (n) => {
  if (Math.abs(n) < 1e4) return whole(n);
  if (!TEXTS) return d3.format('.3~s')(n).replace('k', 'K');
  return Math.abs(n) < 1e6 ? whole(n) : `${local.format('.3~r')(n / 1e6)}\u00a0${german ? 'Mio.' : 'M'}`;
};
export const euro = (n) => format(Math.abs(n) >= 1000 ? '$,.0f' : '$,.2f')(n).replace('$', '€');
export const percent = (n) => {
  const text = n > 0 && n < 0.01 ? '<1%' : n > 0.99 && n < 1 ? '>99%' : d3.format('.0%')(n);
  return TEXTS ? text.replace('%', '\u00a0%') : text;
};
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const MONTHS = ['Jan.', 'Feb.', 'März', 'Apr.', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sep.', 'Okt.', 'Nov.', 'Dez.'];
export const nice = (day) => {
  const date = new Date(`${day}T00:00:00Z`);
  if (french) return `${date.getUTCDate() === 1 ? '1er' : date.getUTCDate()} ${MOIS[date.getUTCMonth()]}`;
  return german ? `${date.getUTCDate()}. ${MONTHS[date.getUTCMonth()]}` : d3.utcFormat('%-d %b')(date);
};
/** "24/12 08:40", as the database writes it. */
export const clock = (text) => (german ? text.replace(/^(\d\d)\/(\d\d)/, '$1.$2.') : text);
/** A video without a number yet is called "New 24/12 20:00". */
export const video = (name) => (TEXTS ? name.replace(/^New /, german ? 'Neu ' : 'Nouvelle ') : name);
/** The names of the countries, by their two letters. */
export const countries = new Intl.DisplayNames([prefix || 'en'], { type: 'region' });
