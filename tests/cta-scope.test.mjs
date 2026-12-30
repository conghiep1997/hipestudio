import test from 'node:test';
import assert from 'node:assert/strict';
import {renderServices} from '../src/templates.mjs';

for (const [locale, quote, label, scope, helper] of [
  ['en', 'Prepare a quote request', 'View $15 PDF scope &amp; CSV sample',
    'One redacted catalog PDF with selectable text. Up to 4 pages, 30 rows and 8 columns. 2 days · 1 revision · No scans or OCR.',
    'Copy your brief and send it yourself via Payhip Contact.'],
  ['vi', 'Soạn yêu cầu báo giá', 'Xem phạm vi gói PDF 15 USD và mẫu CSV',
    'Một PDF danh mục đã ẩn thông tin nhạy cảm, có thể chọn văn bản. Tối đa 4 trang, 30 dòng và 8 cột. 2 ngày · 1 lần chỉnh sửa · Không nhận bản quét hoặc OCR.',
    'Sao chép nội dung và tự gửi qua mục Contact trên Payhip.']
]) {
  test(locale + ' separates manual quote from the fixed PDF offer', () => {
    const html = renderServices(locale, 'https://hipestudio.xyz');
    const card = html.match(/<aside class="service-quote">([^]*?)<\/aside>/)[1];
    for (const text of ['US$25–60', 'href="#request-quote">' + quote + '</a>', helper, scope, 'href="#pdf-service-proof">' + label + '</a>']) {
      assert.equal(card.split(text).length, 2, text);
    }
    assert.ok(card.indexOf(helper) < card.indexOf(scope));
    assert.ok(html.indexOf('id="pdf-service-proof"') < html.indexOf('https://www.upwork.com/'));
    assert.equal(html.split('https://www.upwork.com/').length, 2);
  });
}
