import { count } from '/js/count.js';
import { speak } from '/js/words.js';

/**
 * Where links to shared games (?c=), invitations (?i=) and waiting rooms (?r=) lead. Phones with the game open it with the same code,
 * all others see the store. A link without a code (a daily result) goes straight to Google Play on Android. The words are those
 * of the game (`challenge.title` and `home.play` in its language files).
 */
const STORE = 'https://play.google.com/store/apps/details?id=com.playiqzoo.app&referrer=utm_source%3Dplayiqzoo.com%26utm_medium%3Dshared';
const WORDS = {
  ar: ["هل يمكنك متابعة الكرة؟", "العب"],
  cs: ["Dokážeš sledovat míček?", "Hrát"],
  da: ["Kan du følge bolden?", "Spil"],
  de: ["Kannst du dem Ball folgen?", "Spielen"],
  el: ["Μπορείς να ακολουθήσεις τη μπάλα;", "Παίξε"],
  en: ["Can you follow the ball?", "Play"],
  es: ["¿Puedes seguir la bola?", "Jugar"],
  fi: ["Pystytkö seuraamaan palloa?", "Pelaa"],
  fr: ["Peux-tu suivre la balle ?", "Jouer"],
  he: ["תצליחו לעקוב אחרי הכדור?", "משחק"],
  hi: ["क्या तुम गेंद पर नज़र रख सकते हो?", "खेलो"],
  hu: ["Tudod követni a labdát?", "Játék"],
  id: ["Bisakah kamu mengikuti bolanya?", "Main"],
  it: ["Riesci a seguire la pallina?", "Gioca"],
  ja: ["ボールを追える？", "プレイ"],
  ko: ["공을 따라갈 수 있나요?", "플레이"],
  nb: ["Klarer du å følge ballen?", "Spill"],
  nl: ["Kun jij de bal volgen?", "Spelen"],
  pl: ["Nadążysz za piłką?", "Graj"],
  pt: ["Você consegue seguir a bola?", "Jogar"],
  ro: ["Poţi urmări mingea?", "Joacă"],
  ru: ["Уследишь за шариком?", "Играть"],
  sv: ["Kan du följa bollen?", "Spela"],
  th: ["คุณมองตามลูกบอลได้ไหม", "เล่น"],
  tr: ["Topu takip edebilir misin?", "Oyna"],
  uk: ["Встежиш за кулькою?", "Грати"],
  vi: ["Bạn có theo kịp quả bóng không?", "Chơi"],
  zh: ["你能跟上球吗？", "开始"],
};
const $ = (id) => document.getElementById(id);
const ua = navigator.userAgent;
const android = /Android/i.test(ua);
const apple = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);

/** Only codes as the game makes them get into the link. */
const asked = new URLSearchParams(location.search);
const codes = new URLSearchParams();
for (const [key, form] of [['c', /^[A-Z0-9]{10}$/i], ['r', /^[A-Z0-9]{4,8}$/i], ['i', /^[A-Z2-9]{6}$/i]]) {
  const code = asked.get(key);
  if (code && form.test(code)) codes.set(key, code.toUpperCase());
}
const query = codes.toString();

function write() {
  const [title, play] = WORDS[document.documentElement.lang] ?? WORDS.en;
  $('title').textContent = title;
  $('play').textContent = play;
}
speak($('language'), write);
write();

$('store').href = STORE;
$('store').addEventListener('click', () => count('app_android'));
$('store').hidden = apple;
$('soon').hidden = !apple;
if (android && !query) location.replace(STORE);
if (android) {
  $('play').hidden = false;
  $('play').href = `intent://${query && `?${query}`}#Intent;scheme=iqzoo;package=com.playiqzoo.app;S.browser_fallback_url=${encodeURIComponent(STORE)};end`;
}
/** Whoever installs the game first can type the code there. */
$('code').textContent = codes.get('c') ?? codes.get('r') ?? codes.get('i') ?? '';
for (const el of document.querySelectorAll('.social [data-ev]')) el.addEventListener('click', () => count(el.dataset.ev));
