import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { locales, localeNames, localePath, liveMessage } from '../src/i18n.mjs';
import { translations } from '../src/translations-extra.mjs';
import { english } from '../src/translations-en.mjs';
import { buildPrompt } from '../src/product-demos.mjs';
import { renderHome, renderProduct } from '../src/templates.mjs';

const products = JSON.parse(await readFile(new URL('../content/fixtures/products.json', import.meta.url), 'utf8'));
test('all ten locales have complete nonempty translation dictionaries and localized dynamic labels', () => {
  assert.equal(locales.length, 10);
  for (const locale of locales.filter((value) => !['en','vi'].includes(value))) {
    for (const key of Object.keys(english)) assert.ok(typeof translations[locale]?.[key] === 'string' && translations[locale][key].trim(), `${locale}: ${key}`);
    for (let i=0; i<7; i++) assert.ok(liveMessage(locale,i));
    const prompt = buildPrompt({name:'Product Ω',facts:'Known fact',audience:'',tone:'clear'}, locale);
    assert.ok(prompt.includes('Product Ω') && prompt.includes('Known fact'));
    assert.notEqual(prompt, buildPrompt({name:'Product Ω',facts:'Known fact',audience:'',tone:'clear'}, 'en'));
    const home=renderHome(products, locale);
    assert.ok(home.includes(`lang="${locale}"`));
    assert.ok(home.includes(`href="${localePath('/',locale)}" lang="${locale}" hreflang="${locale}" aria-current="page">${localeNames[locale]}`));
  }
});

// These phrases describe financial results and privacy; mistranslations change their meaning.
test('reviewed translations preserve brand and critical financial terms', () => {
  for (const locale of Object.keys(translations)) {
    assert.match(translations[locale]['Hipe Studio, trang chủ'], /Hipe Studio/);
    assert.match(translations[locale]['Về trang chủ Hipe Studio'], /Hipe Studio/);
  }
  assert.match(translations.hi['47.2% biên · hòa vốn 2 đơn vị'], /लागत वसूली/);
  assert.match(translations.ja['Thời gian dự phòng'], /資金/);
  assert.match(translations.ko['Thời gian dự phòng'], /자금/);
  assert.doesNotMatch(translations.ko['Số liệu chỉ nằm trong trang này. Vận chuyển là tổng khoản của cả lô, không phải chi phí cho từng đơn vị. Công thức trừ phí sàn, giá vốn và các khoản chi đã nhập.'], /전화번호/);
});

 test('rendered copy hides version identifiers in every locale', () => {
  for (const locale of locales) for (const product of products) {
    const html = renderProduct(product, locale);
    for (const [, text] of html.matchAll(/>([^<>]+)</g)) assert.doesNotMatch(text, /\b(?:v\d+(?:\.\d+)*|RC\d+)\b/i, `${locale} ${product.slug}`);
    assert.doesNotMatch(html, /आरसी\s*\d+/u, `${locale} ${product.slug}: translated release identifier`);
  }
});

test('review badges preserve Lite and media gates in every locale', () => {
  const renderedLabels = {
    "Đang xác minh giao Lite và media thao tác": {
      "vi": "Đang xác minh giao Lite và media thao tác",
      "en": "Lite delivery and operations media under review",
      "es": "Entrega de Lite y medios de funcionamiento en revisión",
      "pt": "Entrega do Lite e mídia operacional em análise",
      "fr": "Livraison Lite et médias de fonctionnement en cours de vérification",
      "de": "Lite-Lieferung und Bedienmedien werden geprüft",
      "ja": "Lite の受け取りと操作メディアを確認中",
      "ko": "Lite 제공 및 작동 미디어 검토 중",
      "zh-CN": "正在审核 Lite 获取方式和操作媒体",
      "hi": "Lite डिलीवरी और संचालन मीडिया की समीक्षा जारी",
    },
    "Bản duyệt RC5 · chưa có video thao tác": {
      "vi": "Bản duyệt · chưa có video thao tác",
      "en": "Review · no operations video yet",
      "es": "Revisión · aún no hay vídeo de funcionamiento",
      "pt": "Revisão · ainda sem vídeo de operação",
      "fr": "Révision · vidéo de fonctionnement manquante",
      "de": "Prüfung · Bedienvideo fehlt",
      "ja": "レビュー · 操作動画は未作成",
      "ko": "검토 · 작업 영상 없음",
      "zh-CN": "审核 · 尚无操作视频",
      "hi": "समीक्षा · संचालन वीडियो अभी उपलब्ध नहीं",
    },
    "Ứng dụng cục bộ · media thao tác đang chờ duyệt": {
      "vi": "Ứng dụng cục bộ · media thao tác đang chờ duyệt",
      "en": "Local app · product operations media under review",
      "es": "Aplicación local · medios de funcionamiento del producto en revisión",
      "pt": "Aplicação local · mídia operacional do produto em análise",
      "fr": "Application locale · médias de fonctionnement du produit en cours de vérification",
      "de": "Lokale App · Produktmedien zur Bedienung werden geprüft",
      "ja": "ローカルアプリ · 製品の操作メディアを確認中",
      "ko": "로컬 앱 · 제품 작동 미디어 검토 중",
      "zh-CN": "本地应用 · 产品操作媒体正在审核",
      "hi": "स्थानीय ऐप · उत्पाद संचालन मीडिया की समीक्षा जारी",
    },
  };
  const states = {
    'shop-profit-calculator': 'Đang xác minh giao Lite và media thao tác',
    'product-listing-ai-playbook': 'Đang xác minh giao Lite và media thao tác',
    'indie-launch-directory': 'Đang xác minh giao Lite và media thao tác',
    'irregular-income-budget-2027': 'Bản duyệt RC5 · chưa có video thao tác',
    'reelday-studio': 'Ứng dụng cục bộ · media thao tác đang chờ duyệt',
  };
  for (const [slug, stage] of Object.entries(states)) {
    const product = products.find((entry) => entry.slug === slug);
    assert.equal(product.stage, stage, slug);
    for (const locale of locales) {
      const publicLabel = renderedLabels[stage][locale];
      assert.ok(publicLabel?.trim(), locale + ': ' + slug);
      assert.ok(renderProduct(product, locale).includes('>' + publicLabel + '</span>'), locale + ': ' + slug);
    }
  }
});
