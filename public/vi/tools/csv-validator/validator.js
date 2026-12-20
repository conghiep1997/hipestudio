/* Static CSV validator for the sprint's single sales schema. */
(() => {
  "use strict";
  const header = ["OrderID", "Ngày", "Mã", "Số lượng", "Đơn giá", "Thành tiền", "Khu vực"];
  const decoder = new TextDecoder("utf-8", { fatal: true });
  const limits = { files: 10, bytesPerFile: 1024 * 1024 };

  function* records(text) {
    let cells = [];
    let field = "";
    let state = "start";
    let line = 1;
    let startLine = 1;

    for (let i = 0; i <= text.length; i++) {
      const char = text[i];
      if (state === "quoted") {
        if (char === undefined) throw { line: startLine };
        if (char === '"') {
          if (text[i + 1] === '"') {
            field += '"';
            i++;
          } else {
            state = "closed";
          }
        } else {
          field += char;
          if (char === "\n") line++;
        }
        continue;
      }

      if (char === "\n" || char === undefined) {
        if (state !== "start" || cells.length || field) {
          yield { line: startLine, cells: [...cells, field] };
        }
        cells = [];
        field = "";
        state = "start";
        startLine = ++line;
      } else if (char === ",") {
        cells.push(field);
        field = "";
        state = "start";
      } else if (char === '"' && state === "start") {
        state = "quoted";
      } else {
        if (state === "closed" || char === '"') throw { line };
        field += char;
        state = "unquoted";
      }
    }
  }

  function scan(files) {
    if (!files.length || files.length > limits.files) {
      throw new RangeError("Chọn từ 1 đến 10 tệp CSV.");
    }
    const issues = [];
    const seen = new Map();
    let accepted = 0;
    let total = 0n;
    for (const { name, bytes, unavailable } of files) {
      const issue = (code, line = null, previous = null) => {
        issues.push({ file: name, line, code, previous });
      };
      if (unavailable) {
        issue(unavailable);
        continue;
      }
      if (bytes.byteLength > limits.bytesPerFile) {
        issue("size");
        continue;
      }

      let text;
      try {
        text = decoder.decode(bytes);
      } catch {
        issue("encoding");
        continue;
      }
      if (text.includes("\0")) {
        issue("encoding");
        continue;
      }

      // Parse before using rows: a broken quote can change record boundaries.
      let parsed;
      try {
        parsed = [...records(text.replace(/\r\n?/g, "\n"))];
      } catch (error) {
        if (!Number.isInteger(error.line)) throw error;
        issue("syntax", error.line);
        continue;
      }
      const columns = parsed.shift();
      if (!columns || columns.cells.length !== header.length ||
          !columns.cells.every((cell, i) => cell === header[i])) {
        issue("header", columns?.line ?? 1);
        continue;
      }
      for (const { line, cells } of parsed) {
        if (cells.length !== header.length || cells.some(cell => !cell.trim())) {
          issue("row", line);
          continue;
        }
        const [order, , , qty, unit, amount] = cells.map(cell => cell.trim());
        if (![qty, unit, amount].every(value => /^[0-9]{1,15}$/.test(value))) {
          issue("number", line);
          continue;
        }
        if (BigInt(qty) * BigInt(unit) !== BigInt(amount)) {
          issue("total", line);
          continue;
        }
        if (seen.has(order)) {
          issue("duplicate", line, seen.get(order));
          continue;
        }
        seen.set(order, { file: name, line });
        accepted++;
        total += BigInt(amount);
      }
    }
    return { files: files.length, accepted, total: total.toString(), issues };
  }

  globalThis.CsvValidator = Object.freeze({ scan, limits: Object.freeze(limits) });
})();
