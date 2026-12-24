/* global d3 */
/**
 * The language of the page behind a temporary link. The owner chooses it with the link: stats#code is English, stats#de-code is German.
 * The English texts are the keys. A new text on the page needs a line here.
 */
const [, prefix, rest] = location.hash.slice(1).match(/^(de-)?(.*)$/);
export const code = rest;
export const german = Boolean(prefix);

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
  '. Metricool’s daily totals go up to': '. Die Tageszahlen von Metricool reichen bis',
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
  'Green and red: what the last full day added. That is yesterday for website, game and money, and the newest day Metricool has for social media.':
    'Grün und Rot: was am letzten ganzen Tag dazukam. Das ist gestern für Website, Spiel und Geld, und der neueste Tag von Metricool für soziale Medien.',
  // Money
  Money: 'Geld',
  '€ made after tax (netto)': 'Verdient nach Steuern (netto)',
  'All time, after store fee, social insurance (SVS) and progressive income tax. Your own costs and fixed yearly fees (about €270 in 2027) are not taken off.': 'Insgesamt, nach Store-Gebühr, Sozialversicherung (SVS) und progressiver Einkommensteuer. Eigene Kosten und feste jährliche Gebühren (2027 etwa 270 €) sind nicht abgezogen.',
  'SVS and income tax, already off': 'SVS und Einkommensteuer, schon abgezogen',
  'Theoretical netto without store fee': 'Theoretisches Netto ohne Store-Gebühr',
  'sales have no euro amount yet and are not counted.': 'Verkäufe haben noch keinen Eurobetrag und sind nicht mitgezählt.',
  // Key figures
  'Key figures': 'Wichtigste Zahlen',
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
  'Social media': 'Soziale Medien',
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
  'Opened the site': 'Website geöffnet',
  'Tapped download': 'Download geklickt',
  'The % under the taps is their share of the visits. A device counts once a day for the visit and once for each button.':
    'Die % unter den Klicks sind ihr Anteil an den Besuchen. Ein Gerät zählt einmal am Tag für den Besuch und einmal für jeden Knopf.',
  // Game
  Game: 'Spiel',
  'Players, accounts, matches and feedback': 'Spieler, Konten, Partien und Feedback',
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

export const t = (text) => (german && DE[text]) || text;

/** Puts the texts of the HTML file into the language of the link. */
export function translate() {
  if (!german) return;
  document.documentElement.lang = 'de';
  document.title = t(document.title);
  const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (texts.nextNode()) {
    const node = texts.currentNode;
    const text = node.data.trim();
    if (text in DE) node.data = node.data.replace(text, () => DE[text]);
  }
  for (const el of document.querySelectorAll('[aria-label]')) el.ariaLabel = t(el.ariaLabel);
}

/** Numbers and days as they are written in the language. */
const de = german && d3.formatLocale({ decimal: ',', thousands: '.', grouping: [3], currency: ['', '\u00a0€'] });
const format = (spec) => (german ? de.format(spec) : d3.format(spec));
export const whole = format(',');
export const plain = (n) => String(n).replace('.', german ? ',' : '.');
export const short = (n) => {
  if (Math.abs(n) < 1e4) return whole(n);
  if (!german) return d3.format('.3~s')(n).replace('k', 'K');
  return Math.abs(n) < 1e6 ? whole(n) : `${de.format('.3~r')(n / 1e6)}\u00a0Mio.`;
};
export const euro = (n) => format(Math.abs(n) >= 1000 ? '$,.0f' : '$,.2f')(n).replace('$', '€');
export const percent = (n) => {
  const text = n > 0 && n < 0.01 ? '<1%' : n > 0.99 && n < 1 ? '>99%' : d3.format('.0%')(n);
  return german ? text.replace('%', '\u00a0%') : text;
};
const MONTHS = ['Jan.', 'Feb.', 'März', 'Apr.', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sep.', 'Okt.', 'Nov.', 'Dez.'];
export const nice = (day) => {
  const date = new Date(`${day}T00:00:00Z`);
  return german ? `${date.getUTCDate()}. ${MONTHS[date.getUTCMonth()]}` : d3.utcFormat('%-d %b')(date);
};
/** "24/12 08:40", as the database writes it. */
export const clock = (text) => (german ? text.replace(/^(\d\d)\/(\d\d)/, '$1.$2.') : text);
