import { initShopProfitDemo } from './shop-profit-demo.mjs';
import { tableToCsv, buildPrompt, validateLead, buildServiceBrief } from './product-demos.mjs';
import { translate, liveMessage } from './i18n.mjs';

export function initProductPage(doc = document, clipboard = globalThis.navigator?.clipboard) {
  const locale = doc.documentElement?.lang || 'vi';
  const t = (value) => translate(value, locale);
  const get = (id) => doc.getElementById(id);
  function copy(button, output, status) {
    get(button).addEventListener('click', async () => {
      const value = get(output).value;
      if (!value) return;
      try {
        if (!clipboard?.writeText) throw new Error('Clipboard unavailable');
        await clipboard.writeText(value);
        get(status).textContent = t('Đã sao chép.');
      } catch {
        get(output).focus();
        get(output).select();
        get(status).textContent = t('Chưa sao chép được. Nội dung đã chọn; dùng Ctrl+C hoặc ⌘C để sao chép.');
      }
    });
  }
  if (get('csv-table')) {
    const update = () => {
      const rows = Array.from(get('csv-table').rows, (row) => Array.from(row.cells, (cell) => cell.textContent));
      const columns = Array.from(get('csv-columns').querySelectorAll('input:checked'), (input) => Number(input.value));
      get('csv-preview').value = tableToCsv(rows, columns);
      get('copy-csv').disabled = !columns.length;
      get('csv-status').textContent = columns.length ? `${columns.length} ${liveMessage(locale, 6)}` : t('Chọn ít nhất một cột để tạo CSV.');
    };
    get('csv-columns').addEventListener('change', update);
    copy('copy-csv', 'csv-preview', 'csv-status');
    update();
  }
  if (get('playbook-form')) {
    const update = () => {
      get('prompt-preview').value = buildPrompt(Object.fromEntries(['name', 'facts', 'audience', 'tone'].map((name) => [name, get(`prompt-${name}`).value])), locale);
      get('copy-prompt').disabled = !get('prompt-preview').value;
      get('prompt-status').textContent = t(get('prompt-preview').value ? 'Prompt đã cập nhật. Kiểm tra các khẳng định trước khi đăng bán.' : 'Nhập tên sản phẩm và thông tin đã biết để tạo prompt.');
    };
    get('playbook-form').addEventListener('submit', (event) => event.preventDefault());
    get('playbook-form').addEventListener('input', update);
    get('playbook-form').addEventListener('change', update);
    get('playbook-form').addEventListener('reset', () => { queueMicrotask(update); setTimeout(update, 0); });
    copy('copy-prompt', 'prompt-preview', 'prompt-status');
    update();
  }
  if (get('service-fields')) {
    const fields = ['kind', 'environment', 'problem', 'expected', 'deadline'];
    const update = () => {
      const values = Object.fromEntries(fields.map((field) => [field, get(`service-${field}`).value]));
      get('service-brief').value = buildServiceBrief(values, locale);
      get('copy-service-brief').disabled = false;
      get('clear-service-brief').disabled = false;
      get('service-copy-status').textContent = '';
    };
    get('service-fields').addEventListener('input', update);
    get('service-fields').addEventListener('change', update);
    get('clear-service-brief').addEventListener('click', () => {
      fields.forEach((field) => { get(`service-${field}`).value = ''; });
      update();
      get('service-kind').focus();
    });
    copy('copy-service-brief', 'service-brief', 'service-copy-status');
    update();
  }
  if (get('lite-form')) {
    get('lite-submit').disabled = false;
    const clear = () => {
      for (const name of ['email', 'consent']) {
        get(`lite-${name}`).removeAttribute('aria-invalid');
        get(`lite-${name}-error`).textContent = '';
      }
      get('lite-status').textContent = '';
    };
    get('lite-form').addEventListener('input', clear);
    get('lite-form').addEventListener('submit', (event) => {
      event.preventDefault();
      clear();
      const error = validateLead(get('lite-email').value, get('lite-consent').checked);
      if (error) {
        get(`lite-${error.field}`).setAttribute('aria-invalid', 'true');
        get(`lite-${error.field}-error`).textContent = t(error.message);
        get('lite-status').textContent = t(error.message);
        get(`lite-${error.field}`).focus();
        return;
      }
      get('lite-status').textContent = t('Email hợp lệ. Đã hoàn tất bản demo; email chưa được gửi hay lưu và bạn chưa đăng ký nhận tin.');
    });
  }
}

// One delegated listener survives replacement of the localized header and main.
export function initLanguageSwitcher(doc = document, win = window) {
  let request = 0;
  const closeMenus = () => doc.querySelectorAll?.('.language-switcher details[open]').forEach((d) => d.removeAttribute('open'));
  win.addEventListener?.('keydown', (event) => { if (event.key === 'Escape') closeMenus(); });
  doc.addEventListener('click', async (event) => {
    if (!event.target.closest?.('.language-switcher details')) closeMenus();
    const link = event.target.closest?.('.language-switcher a[hreflang]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const target = new URL(link.href, win.location.href);
    if (target.origin !== win.location.origin) return;
    event.preventDefault();
    const currentRequest = ++request;
    try {
      const response = await win.fetch(target.href);
      if (currentRequest !== request) return;
      if (!response.ok || (response.url && new URL(response.url).origin !== target.origin)) throw new Error('Language page unavailable');
      const next = new win.DOMParser().parseFromString(await response.text(), 'text/html');
      if (currentRequest !== request) return;
      const main = next.querySelector('main');
      const locale = next.documentElement.lang;
      if (!main || locale !== link.hreflang || !doc.querySelector('main')) throw new Error('Invalid language page');
      const swap = () => {
        if (currentRequest !== request) return;
        const controlSelector = 'main input, main textarea, main select';
        const values = Array.from(doc.querySelectorAll(controlSelector), (control, index) => ({
          id: control.id, index, type: control.type, value: control.value, checked: control.checked,
          selected: control.multiple ? Array.from(control.options, (option) => option.selected) : null,
        }));
        for (const selector of ['main', '.site-header', '.site-footer', '.skip-link']) {
          const incoming = next.querySelector(selector);
          if (incoming) doc.querySelector(selector)?.replaceWith(doc.importNode(incoming, true));
        }
        const controls = doc.querySelectorAll(controlSelector);
        for (const state of values) {
          const control = state.id ? doc.getElementById(state.id) : controls[state.index];
          if (!control || state.type === 'file') continue;
          control.value = state.value;
          if (state.type === 'checkbox' || state.type === 'radio') control.checked = state.checked;
          if (state.selected) Array.from(control.options).forEach((option, index) => { option.selected = state.selected[index]; });
        }
        doc.title = next.title;
        doc.documentElement.lang = locale;
        const metadata = 'link[rel="canonical"], link[rel="alternate"][hreflang], meta[name="description"], meta[property^="og:"], meta[name^="twitter:"], script[type="application/ld+json"]';
        doc.querySelectorAll(metadata).forEach((node) => node.remove());
        next.querySelectorAll(metadata).forEach((node) => doc.head.append(doc.importNode(node, true)));
        win.history.replaceState(win.history.state, '', target.href);
        try { win.localStorage.setItem('language', locale); } catch { /* Storage may be disabled. */ }
        initProductPage(doc, win.navigator?.clipboard);
        initShopProfitDemo(doc);
        doc.querySelector('.language-switcher summary')?.focus({ preventScroll: true });
      };
      if (doc.startViewTransition && !win.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        await doc.startViewTransition(swap).updateCallbackDone;
      } else {
        swap();
      }
    } catch {
      if (currentRequest === request) win.location.assign(target.href);
    }
  });
}

if (typeof document !== 'undefined') {
  initProductPage();
  initShopProfitDemo();
  initLanguageSwitcher();
}
