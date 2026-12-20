(() => {
  "use strict";
  const { scan, limits } = CsvValidator;
  const form = document.querySelector("#check");
  const picker = document.querySelector("#files");
  const sample = document.querySelector("#sample");
  const submit = document.querySelector("#submit");
  const status = document.querySelector("#status");
  const results = document.querySelector("#results");
  const issueRows = document.querySelector("#issues");
  const describe = {
    header: "Tên hoặc thứ tự cột lệch mẫu. So hàng tiêu đề.",
    duplicate: "Mã đơn đã xuất hiện ở một dòng hợp lệ trước đó. Đối chiếu hai dòng.",
    total: "Thành tiền khác số lượng × đơn giá.",
    row: "Thừa hoặc thiếu ô, hoặc có ô bắt buộc bị bỏ trống.",
    number: "Số lượng, đơn giá và thành tiền phải là số nguyên không âm, tối đa 15 chữ số.",
    syntax: "Dấu ngoặc kép không đúng. Tệp này được bỏ qua.",
    encoding: "Không đọc được UTF-8. Hãy lưu lại dưới dạng CSV UTF-8.",
    size: "Tệp vượt quá 1 MiB.",
    read: "Không đọc được tệp đã chọn."
  };

  function display(report) {
    status.textContent = "";
    document.querySelector("#file-count").textContent = report.files;
    document.querySelector("#accepted").textContent = report.accepted;
    document.querySelector("#flag-count").textContent = report.issues.length;
    document.querySelector("#total").textContent =
      new Intl.NumberFormat("vi-VN").format(BigInt(report.total)) + " đ";
    issueRows.replaceChildren();
    for (const issue of report.issues.slice(0, 50)) {
      const row = document.createElement("tr");
      const previous = issue.previous;
      const message = describe[issue.code] +
        (previous ? " Dòng trước: " + previous.file + ", dòng " + previous.line + "." : "");
      for (const value of [issue.file, issue.line ?? "—", message]) {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.append(cell);
      }
      issueRows.append(row);
    }
    document.querySelector("#report-note").textContent = !report.issues.length
      ? "Không phát hiện vấn đề theo các phép kiểm hiện có."
      : report.issues.length > 50 ? "Hiển thị 50 vấn đề đầu tiên." : "Đối chiếu các mục này với tệp gốc.";
    results.hidden = false;
    document.querySelector("#result-title").focus();
  }

  sample.addEventListener("click", () => {
    const encoder = new TextEncoder();
    const header = "OrderID,Ngày,Mã,Số lượng,Đơn giá,Thành tiền,Khu vực\n";
    const sources = [
      ["01-valid.csv", header + "A01,2026-12-20,X,2,15000,30000,Huế\nA02,2026-12-20,Y,1,45000,45000,Hà Nội\n"],
      ["02-mixed.csv", header + "A02,2026-12-20,Y,1,45000,45000,Hà Nội\nA03,2026-12-20,Z,3,12000,37000,Đà Nẵng\nA04,2026-12-20,W,2,6000,12000,Huế\n"],
      ["03-header.csv", "OrderID,Ngày,Mã,Số lượng,Thành tiền,Khu vực\nA05,2026-12-20,V,1,6000,Huế\n"]
    ];
    display(scan(sources.map(([name, text]) => ({ name, bytes: encoder.encode(text) }))));
  });

  form.addEventListener("submit", async event => {
    event.preventDefault();
    const selected = [...picker.files];
    results.hidden = true;
    if (!selected.length || selected.length > limits.files) {
      status.textContent = "Chọn từ 1 đến 10 tệp CSV.";
      return;
    }
    sample.disabled = submit.disabled = true;
    status.textContent = "Đang kiểm tra tệp…";
    try {
      const files = [];
      for (const file of selected) {
        if (file.size > limits.bytesPerFile) {
          files.push({ name: file.name, unavailable: "size" });
          continue;
        }
        try {
          files.push({ name: file.name, bytes: new Uint8Array(await file.arrayBuffer()) });
        } catch {
          files.push({ name: file.name, unavailable: "read" });
        }
      }
      display(scan(files));
    } catch {
      status.textContent = "Chưa thể kiểm tra. Hãy thử lại với ít tệp hơn hoặc dùng bộ mẫu.";
    } finally {
      sample.disabled = submit.disabled = false;
    }
  });
})();
