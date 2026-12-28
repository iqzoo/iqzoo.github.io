import { country } from './zones.js';

/** All words of the page: [name of the language, download, coming soon, follow us, close, language, imprint, privacy, questions, feedback, terms, withdraw from contract]. */
const WORDS = {
  en: ['English', 'Download', 'Coming soon', 'Follow us', 'Close', 'Language', 'Imprint', 'Privacy', 'Questions', 'Feedback', 'Terms of Use', 'Withdraw from contract'],
  de: ['Deutsch', 'Download', 'Bald da', 'Folge uns', 'Schließen', 'Sprache', 'Impressum', 'Datenschutz', 'Fragen', 'Feedback', 'Nutzungsbedingungen', 'Vertrag widerrufen'],
  es: ['Español', 'Descargar', 'Muy pronto', 'Síguenos', 'Cerrar', 'Idioma', 'Aviso legal', 'Privacidad', 'Preguntas', 'Opinión', 'Términos de uso', 'Desistir del contrato'],
  fr: ['Français', 'Télécharger', 'Bientôt disponible', 'Suivez-nous', 'Fermer', 'Langue', 'Mentions légales', 'Confidentialité', 'Questions', 'Votre avis', "Conditions d'utilisation", 'Renoncer au contrat'],
  it: ['Italiano', 'Scarica', 'In arrivo', 'Seguici', 'Chiudi', 'Lingua', 'Note legali', 'Privacy', 'Domande', 'Opinione', "Termini d'uso", 'Recedere dal contratto'],
  pt: ['Português', 'Baixar', 'Em breve', 'Siga a gente', 'Fechar', 'Idioma', 'Aviso legal', 'Privacidade', 'Perguntas', 'Opinião', 'Termos de uso', 'Desistir do contrato'],
  nl: ['Nederlands', 'Download', 'Binnenkort', 'Volg ons', 'Sluiten', 'Taal', 'Colofon', 'Privacy', 'Vragen', 'Feedback', 'Gebruiksvoorwaarden', 'Overeenkomst herroepen'],
  pl: ['Polski', 'Pobierz', 'Już wkrótce', 'Obserwuj nas', 'Zamknij', 'Język', 'Nota prawna', 'Prywatność', 'Pytania', 'Opinia', 'Warunki użytkowania', 'Odstąp od umowy'],
  cs: ['Čeština', 'Stáhnout', 'Již brzy', 'Sledujte nás', 'Zavřít', 'Jazyk', 'Právní informace', 'Soukromí', 'Otázky', 'Názor', 'Podmínky použití', 'Odstoupit od smlouvy'],
  hu: ['Magyar', 'Letöltés', 'Hamarosan', 'Kövess minket', 'Bezárás', 'Nyelv', 'Impresszum', 'Adatvédelem', 'Kérdések', 'Vélemény', 'Felhasználási feltételek', 'Elállás a szerződéstől'],
  ro: ['Română', 'Descarcă', 'În curând', 'Urmărește-ne', 'Închide', 'Limbă', 'Informații legale', 'Confidențialitate', 'Întrebări', 'Părere', 'Termenii de utilizare', 'Retragere din contract'],
  sv: ['Svenska', 'Ladda ner', 'Kommer snart', 'Följ oss', 'Stäng', 'Språk', 'Om utgivaren', 'Integritet', 'Frågor', 'Feedback', 'Användarvillkor', 'Ångra avtalet'],
  da: ['Dansk', 'Hent', 'Kommer snart', 'Følg os', 'Luk', 'Sprog', 'Om udgiveren', 'Privatliv', 'Spørgsmål', 'Feedback', 'Brugsvilkår', 'Fortryd aftalen'],
  nb: ['Norsk', 'Last ned', 'Kommer snart', 'Følg oss', 'Lukk', 'Språk', 'Om utgiveren', 'Personvern', 'Spørsmål', 'Tilbakemelding', 'Bruksvilkår', 'Angre avtalen'],
  fi: ['Suomi', 'Lataa', 'Tulossa pian', 'Seuraa meitä', 'Sulje', 'Kieli', 'Julkaisija', 'Tietosuoja', 'Kysymykset', 'Palaute', 'Käyttöehdot', 'Peruuta sopimus'],
  el: ['Ελληνικά', 'Λήψη', 'Έρχεται σύντομα', 'Ακολούθησέ μας', 'Κλείσιμο', 'Γλώσσα', 'Στοιχεία εκδότη', 'Απόρρητο', 'Ερωτήσεις', 'Γνώμη', 'Όροι χρήσης', 'Υπαναχώρηση από τη σύμβαση'],
  tr: ['Türkçe', 'İndir', 'Çok yakında', 'Bizi takip et', 'Kapat', 'Dil', 'Künye', 'Gizlilik', 'Sorular', 'Görüşün', 'Kullanım Koșulları', 'Sözleşmeden cay'],
  ru: ['Русский', 'Скачать', 'Скоро', 'Подписывайтесь', 'Закрыть', 'Язык', 'Об издателе', 'Конфиденциальность', 'Вопросы', 'Отзыв', 'Условия использования', 'Отказаться от договора'],
  uk: ['Українська', 'Завантажити', 'Незабаром', 'Підписуйтесь', 'Закрити', 'Мова', 'Про видавця', 'Конфіденційність', 'Запитання', 'Відгук', 'Умови використання', 'Відмовитися від договору'],
  ar: ['العربية', 'تنزيل', 'قريبًا', 'تابعنا', 'إغلاق', 'اللغة', 'بيانات الناشر', 'الخصوصية', 'أسئلة', 'رأيك', 'شروط الاستخدام', 'الانسحاب من العقد'],
  he: ['עברית', 'הורדה', 'בקרוב', 'עקבו אחרינו', 'סגירה', 'שפה', 'פרטי המפרסם', 'פרטיות', 'שאלות', 'משוב', 'תנאי השימוש', 'ביטול החוזה'],
  hi: ['हिन्दी', 'डाउनलोड करें', 'जल्द आ रहा है', 'हमें फ़ॉलो करें', 'बंद करें', 'भाषा', 'प्रकाशक', 'गोपनीयता', 'सवाल', 'राय', 'उपयोग की शर्तें', 'अनुबंध से हटें'],
  id: ['Indonesia', 'Unduh', 'Segera hadir', 'Ikuti kami', 'Tutup', 'Bahasa', 'Penerbit', 'Privasi', 'Pertanyaan', 'Masukan', 'Ketentuan Penggunaan', 'Batalkan kontrak'],
  vi: ['Tiếng Việt', 'Tải xuống', 'Sắp ra mắt', 'Theo dõi chúng tôi', 'Đóng', 'Ngôn ngữ', 'Nhà phát hành', 'Quyền riêng tư', 'Câu hỏi', 'Góp ý', 'Điều khoản sử dụng', 'Rút khỏi hợp đồng'],
  th: ['ไทย', 'ดาวน์โหลด', 'เร็ว ๆ นี้', 'ติดตามเรา', 'ปิด', 'ภาษา', 'ผู้เผยแพร่', 'ความเป็นส่วนตัว', 'คำถาม', 'ความคิดเห็น', 'ข้อกำหนดการใช้งาน', 'ยกเลิกสัญญา'],
  ja: ['日本語', 'ダウンロード', '近日公開', 'フォローする', '閉じる', '言語', '運営者情報', 'プライバシー', 'よくある質問', 'ご意見', '利用規約', '契約を撤回する'],
  ko: ['한국어', '다운로드', '곧 출시', '팔로우하기', '닫기', '언어', '운영자 정보', '개인정보', '질문', '의견', '이용약관', '계약 철회'],
  zh: ['中文', '下载', '即将推出', '关注我们', '关闭', '语言', '发布者信息', '隐私', '常见问题', '反馈', '使用条款', '撤回合同'],
};
const KEYS = ['name', 'download', 'soon', 'follow', 'close', 'language', 'imprint', 'privacy', 'help', 'feedback', 'terms', 'withdraw'];

/** Languages of each country, the most common one first. Countries that are not here use the language of the browser. */
const SPOKEN = Object.fromEntries(
  ('de:AT DE LI|de fr it:CH|fr de:LU|nl fr de:BE|nl:NL SR AW CW SX BQ|fr:FR MC SN CI CD CG GA BJ TG BF ML NE GN RE GP MQ GF PF NC HT|en fr:CA CM|' +
    'es:ES MX AR CO CL PE VE EC GT CU BO DO HN PY SV NI CR PA UY GQ|es en:PR|en es:US|pt:PT BR AO MZ CV GW ST TL|it:IT SM VA|pl:PL|cs:CZ|hu:HU|' +
    'ro:RO MD|sv:SE AX|da:DK FO GL|nb:NO SJ|fi sv:FI|el:GR CY|tr:TR|ru:RU BY KZ KG|uk ru:UA|he ar:IL|' +
    'ar:SA AE EG IQ JO KW LB LY OM PS QA SD SY YE BH|ar fr:MA DZ TN MR|en hi:IN|id:ID|vi:VN|th:TH|ja:JP|ko:KR KP|zh:CN TW HK MO|en zh:SG|en:GB IE AU NZ ZA')
    .split('|').flatMap((group) => {
      const [languages, countries] = group.split(':');
      return countries.split(' ').map((c) => [c, languages.split(' ')]);
    }),
);

const CHOICE = 'iqzoo_language';
const stored = () => {
  try { return localStorage.getItem(CHOICE); } catch { return null; }
};

function language() {
  const chosen = stored();
  if (WORDS[chosen]) return chosen;
  const browser = (navigator.languages || [navigator.language || 'en'])
    .map((l) => l.toLowerCase().split('-')[0]).map((l) => (l === 'no' || l === 'nn' ? 'nb' : l === 'iw' ? 'he' : l));
  const local = SPOKEN[country()];
  return (local ? browser.find((l) => local.includes(l)) || local[0] : browser.find((l) => WORDS[l])) || 'en';
}

/** The small line of the store buttons in English. Other languages say "Download" there. */
const STORE_LINES = { apple: 'Download on the', google: 'Get it on' };

export function t(key) {
  const lang = document.documentElement.lang;
  if (STORE_LINES[key]) return lang === 'en' ? STORE_LINES[key] : t('download');
  return WORDS[document.documentElement.lang]?.[KEYS.indexOf(key)] ?? WORDS.en[KEYS.indexOf(key)];
}

function write(lang) {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' || lang === 'he' ? 'rtl' : 'ltr';
  for (const el of document.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);
  for (const el of document.querySelectorAll('[data-label]')) el.setAttribute('aria-label', t(el.dataset.label));
}

/** Writes the page in the language of the visitor's country and fills the language menu. */
export function speak(menu, changed) {
  write(language());
  for (const [code, [name]] of Object.entries(WORDS)) menu.add(new Option(name, code));
  menu.value = document.documentElement.lang;
  menu.addEventListener('change', () => {
    try { localStorage.setItem(CHOICE, menu.value); } catch {}
    write(menu.value);
    changed();
  });
}
