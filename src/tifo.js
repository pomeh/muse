import QRCode from 'qrcode';
import { translations } from './tifo-translations.js';
import './tifo.css';

const preferenceKey = 'muse-tifo-language';
const selectors = {
  event: '.event', headline: 'h1', lead: '.lead', join: '.jump', how: '.section-title > span',
  stepsTitle: '.section-title h2', step1: '.step:nth-of-type(1) h3', prep1: '.step:nth-of-type(1) p',
  step2: '.step:nth-of-type(2) h3', prep2: '.step:nth-of-type(2) p', step3: '.step:nth-of-type(3) h3', prep3: '.step:nth-of-type(3) p',
  signal: '.moment > span', moment: '.moment p', faq: '.faq h2', sync: '.faq p:nth-of-type(1)', black: '.faq p:nth-of-type(2)',
  video: '.faq a', spread: '.sharing > div:first-child > span', shareTitle: '.sharing h2', scan: '.sharing > div:first-child > p:first-of-type',
  share: '#share', footer: 'footer p', back: 'footer > a'
};
const languageSelect = document.querySelector('#language');
const languageLabel = document.querySelector('label[for="language"]');
const dates = { fr: '03 décembre 2026', en: '03 December 2026', es: '03 de diciembre de 2026', it: '03 dicembre 2026', de: '03. Dezember 2026', 'de-AT': '03. Dezember 2026', pt: '03 de dezembro de 2026', 'nl-BE': '03 december 2026' };
let language;
function browserLanguage() {
  for (const tag of navigator.languages?.length ? navigator.languages : [navigator.language]) {
    const normalized = tag?.toLowerCase();
    const code = normalized === 'de-at' ? 'de-AT' : normalized?.split('-')[0] === 'nl' ? 'nl-BE' : normalized?.split('-')[0];
    if (Object.hasOwn(translations, code)) return code;
  }
  return 'en';
}
function renderLanguage(preference) {
  language = Object.hasOwn(translations, preference) ? preference : browserLanguage();
  const text = translations[language];
  document.documentElement.lang = language;
  for (const [key, selector] of Object.entries(selectors)) document.querySelector(selector).innerHTML = text[key];
  languageLabel.textContent = text.language;
  document.querySelector('.event-date').textContent = dates[language];
  languageSelect.value = preference === language ? language : 'auto';
  document.querySelector('#qr').setAttribute('aria-label', text.qr);
  document.querySelector('meta[name="description"]').content = text.description;
  document.querySelector('#share-status').textContent = '';
}
let preference = 'auto';
try { preference = localStorage.getItem(preferenceKey) || 'auto'; } catch { /* Browser storage may be unavailable. */ }
renderLanguage(preference);
languageSelect.addEventListener('change', () => {
  const selection = languageSelect.value;
  try {
    if (selection === 'auto') localStorage.removeItem(preferenceKey);
    else localStorage.setItem(preferenceKey, selection);
  } catch { /* Language selection still works for this page visit. */ }
  renderLanguage(selection);
});

// The share target never includes query parameters or a fragment.
const pageUrl = new URL('./', window.location.href).href;
const canvas = document.querySelector('#qr');
QRCode.toCanvas(canvas, pageUrl, { width: 220, margin: 2, color: { dark: '#151515', light: '#ffffff' } }).catch(() => {
  canvas.hidden = true;
  canvas.insertAdjacentText('afterend', pageUrl);
});
const share = document.querySelector('#share');
if (navigator.share) {
  share.hidden = false;
  share.addEventListener('click', async () => {
    try {
      await navigator.share({ title: 'TIFO Muse France · Montpellier', text: translations[language].shareText, url: pageUrl });
    } catch (error) {
      if (error.name !== 'AbortError') document.querySelector('#share-status').textContent = translations[language].shareError;
    }
  });
}
