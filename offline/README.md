# T-HUni · Station gốc ngoại tuyến

[Tải ZIP toàn nhánh](https://github.com/haiaquamarine/T-HUni_station/archive/refs/heads/main.zip) · [Mã nguồn](../README.md) · [Kiểm tra tệp](SHA256SUMS.txt)

1. Giải nén ZIP, mở thư mục `offline`. Khi tải riêng một tệp trên GitHub, bấm **Download raw file** để lấy đúng nội dung.
2. Mở **THUni-Station.html** bằng Chrome hoặc Edge có WebGL 2. Mô hình chạy trực tiếp khi ngắt mạng.
3. Chọn **Tầm người**, thử **Cận khuôn mặt** rồi bấm **Từ tầm người ra toàn tàu** để so sánh kích thước. [Điều khiển và mô hình](../README.md).

| Tệp | Nội dung |
|---|---|
| [THUni-Station.html](THUni-Station.html) | Mô hình đầu tiên, có mốc tỷ lệ và sàn bảo trì. |

## Đối chiếu bản dựng

Mốc mã nguồn [184ed3a](https://github.com/haiaquamarine/T-HUni_station/commit/184ed3a501b07392532dd1cfefb3772b65d8e668). Sau `npm ci` ở thư mục gốc, chạy `node scripts/offline.js` để tạo lại HTML trong `offline/`.

Để kiểm tra bản tải về, mở terminal trong `offline`. Trên Linux dùng `sha256sum -c SHA256SUMS.txt`, trên macOS dùng `shasum -a 256 -c SHA256SUMS.txt`. Trên Windows dùng `Get-FileHash ./THUni-Station.html -Algorithm SHA256` trong PowerShell và so với dòng tương ứng. Nếu tải riêng một tệp, chỉ đối chiếu dòng của tệp đó.
