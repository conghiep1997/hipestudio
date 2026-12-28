import { english } from './translations-en.mjs';
import { translations } from './translations-extra.mjs';
import { serviceTranslations } from './service-copy.mjs';

export const locales = ['en','vi','es','pt','fr','de','ja','ko','zh-CN','hi'];
export const localeNames = {en:'English',vi:'Tiếng Việt',es:'Español',pt:'Português',fr:'Français',de:'Deutsch',ja:'日本語',ko:'한국어','zh-CN':'简体中文',hi:'हिन्दी'};
export const siteOrigin = (value = 'https://hipestudio.xyz') => {
  const url = new URL(value);
  if (!['https:', 'http:'].includes(url.protocol) || url.pathname !== '/' || url.search || url.hash || url.username || url.password) throw new Error('SITE_URL must be an HTTP(S) origin');
  if (['hipestudio.abrdns.com', 'www.hipestudio.abrdns.com'].includes(url.hostname.replace(/\.$/, ''))) {
    throw new Error('SITE_URL must use the primary domain or a non-legacy preview origin');
  }
  return url.origin;
};
export const localePath = (pathname, locale = 'en') => (locale === 'en' || locale === 'x-default') ? pathname : `/${locale.toLowerCase()}${pathname}`;

const liveMessages = {
  en:['Profit','Margin','Break even','undefined','impossible','units','columns selected. Formula cells are protected with an apostrophe.'],
  vi:['Lợi nhuận','Biên','Hòa vốn','không xác định','không thể','đơn vị','cột được chọn. Ô công thức được bảo vệ bằng dấu nháy đơn.'],
  es:['Beneficio','Margen','Punto de equilibrio','no definido','imposible','unidades','columnas seleccionadas. Las celdas con fórmulas están protegidas con un apóstrofo.'],
  pt:['Lucro','Margem','Ponto de equilíbrio','indefinido','impossível','unidades','colunas selecionadas. As células com fórmulas são protegidas por um apóstrofo.'],
  fr:['Bénéfice','Marge','Seuil de rentabilité','indéfini','impossible','unités','colonnes sélectionnées. Les cellules de formule sont protégées par une apostrophe.'],
  de:['Gewinn','Marge','Gewinnschwelle','nicht definiert','nicht möglich','Einheiten','Spalten ausgewählt. Formelzellen sind durch ein Apostroph geschützt.'],
  ja:['利益','利益率','損益分岐','未定義','不可能','個','列を選択しました。数式セルはアポストロフィで保護されています。'],
  ko:['이익','이익률','손익분기점','정의되지 않음','불가능','개','개 열이 선택되었습니다. 수식 셀은 아포스트로피로 보호됩니다.'],
  'zh-CN':['利润','利润率','盈亏平衡','未定义','无法达到','件','列已选择。公式单元格由撇号保护。'],
  hi:['लाभ','मार्जिन','लागत वसूली बिंदु','अपरिभाषित','असंभव','इकाइयाँ','कॉलम चुने गए। फ़ॉर्मूला सेल अपॉस्ट्रॉफ़ी से सुरक्षित हैं।'],
};
export const liveMessage = (locale, index) => (liveMessages[locale] || liveMessages.en)[index];
const dictionaries = Object.fromEntries(Object.entries({en:english,...translations}).map(([locale,dict]) => [locale,{...dict,...serviceTranslations[locale]}]));
const entries = Object.fromEntries(Object.entries(dictionaries).map(([locale,dict]) => [locale,Object.entries(dict).sort(([a],[b]) => b.length-a.length)]));
export function translate(value, locale = 'en') {
  if (locale === 'vi') return value;
  // Longest phrases first allow shared labels inside captions and live messages.
  for (const [vi, translated] of (entries[locale] || entries.en)) value = value.replaceAll(vi, translated);
  return value;
}

export function localizePage(html, locale = 'en', pathname = '/', origin = siteOrigin(), alternate = true) {
  if (!locales.includes(locale)) throw new Error(`Unsupported locale: ${locale}`);
  html = html.replace('<html lang="vi">', `<html lang="${locale}">`);
  if (locale !== 'vi') html = html.replace(/>([^<>]+)</g, (_, text) => `>${translate(text, locale)}<`)
    .replace(/\b(alt|aria-label|content|placeholder|value)="([^"]*)"/g, (_, attr, value) => `${attr}="${translate(value, locale)}"`);
  if (locale !== 'en') html = html.replace(/href="(\/(?:products\/[^"]*|services\/(?:#[^"]*)?|(?:#[^"]*)?))"/g, (_, path) => `href="${localePath(path, locale)}"`);
  const reviewLabel = {en:'In review',vi:'Bản duyệt',es:'En revisión',pt:'Em revisão',fr:'En cours de révision',de:'In Prüfung',ja:'レビュー中',ko:'검토 중','zh-CN':'审核中',hi:'समीक्षाधीन'}[locale];
  for (const label of ['Bản duyệt v1.0.0', 'Bản duyệt RC5']) {
    html = html.replaceAll(`>${translate(label, locale)}<`, `>${reviewLabel}<`);
  }
  // Hide version labels in rendered copy while keeping asset names and source data intact.
  const hideVersion = (text) => text.replace(/\s*\(v\d+(?:\.\d+)+\)/gi, '').replace(/\s*v\d+(?:\.\d+)*/gi, '').replace(/\s*RC\d+/gi, '');
  html = html.replace(/>([^<>]+)</g, (_, text) => `>${hideVersion(text)}<`)
    .replace(/\b(alt|aria-label)="([^"]*)"/g, (_, attr, value) => `${attr}="${hideVersion(value)}"`);
  const newTab = {en:'opens in a new tab',vi:'mở tab mới',es:'se abre en una pestaña nueva',pt:'abre em nova aba',fr:'ouvre un nouvel onglet',de:'öffnet einen neuen Tab',ja:'新しいタブで開く',ko:'새 탭에서 열림','zh-CN':'在新标签页打开',hi:'नए टैब में खुलेगा'}[locale];
  html = html.replace(/<a class="button" ([^>]*target="_blank"[^>]*)>([^<]*)<\/a>/g, (_, attrs, label) => `<a class="button" ${attrs}>${label}<span class="new-tab-note"> (${newTab})</span></a>`);
  const links = alternate ? `<link rel="canonical" href="${origin}${localePath(pathname, locale)}">${locales.map((lang) => `<link rel="alternate" hreflang="${lang}" href="${origin}${localePath(pathname, lang)}">`).join('')}<link rel="alternate" hreflang="x-default" href="${origin}${pathname}">` : '';
  // Use the already localized and HTML-escaped title/description from the page.
  const title = (html.match(/<title>([^<]*)<\/title>/)?.[1] || 'Hipe Studio').replaceAll('"', '&quot;');
  const description = html.match(/<meta name="description" content="([^"]*)">/)?.[1] || title;
  const social = alternate ? `<meta property="og:type" content="website"><meta property="og:site_name" content="Hipe Studio"><meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:url" content="${origin}${localePath(pathname, locale)}"><meta property="og:image" content="${origin}/media/hipe-studio.png"><meta name="twitter:card" content="summary"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${description}"><meta name="twitter:image" content="${origin}/media/hipe-studio.png">` : '';
  const jsonLd = alternate ? JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    url: origin + localePath(pathname, locale),
    inLanguage: locale,
  }) : '';
  const structuredData = jsonLd ? '<script type="application/ld+json">' + jsonLd + '</script>' : '';
  const switcher = `<nav class="language-switcher" aria-label="${({en:'Language',vi:'Ngôn ngữ',es:'Idioma',pt:'Idioma',fr:'Langue',de:'Sprache',ja:'言語',ko:'언어','zh-CN':'语言',hi:'भाषा'})[locale]}"><details><summary>${localeNames[locale]}</summary><div class="language-menu">${locales.map((lang) => `<a href="${localePath(pathname, lang)}" lang="${lang}" hreflang="${lang}"${locale === lang ? ' aria-current="page"' : ''}>${localeNames[lang]}</a>`).join('')}</div></details></nav>`;
  return html.replace('</head>', `${links}${social}${structuredData}</head>`).replace('</header>', `${switcher}</header>`);
}
