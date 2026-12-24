# T-HUni · Cinematic ngoại tuyến

[Tải ZIP toàn nhánh](https://github.com/haiaquamarine/T-HUni_station/archive/refs/heads/feature/thuni-cinematic.zip) · [Mã nguồn](../README.md) · [Kiểm tra tệp](SHA256SUMS.txt)

1. Giải nén ZIP, mở thư mục `offline`. Khi tải riêng một tệp trên GitHub, bấm **Download raw file** để lấy đúng nội dung.
2. Mở **THUni-Cinematic.html** bằng Chrome hoặc Edge có WebGL 2. Mô hình chạy trực tiếp khi ngắt mạng.
3. Chọn **Đuôi & động cơ**. Kéo **Lực đẩy** từ 0% đến 100% và xem Δv sau một giờ. Thử **Khoang tiếp nhận** rồi **Tầm người**. [Giả định và điều khiển](../README.md).

| Tệp | Nội dung |
|---|---|
| [THUni-Cinematic.html](THUni-Cinematic.html) | Ngoại thất điện ảnh với điều khiển lực đẩy. |

## Đối chiếu bản dựng

Mốc mã nguồn [88a5eae](https://github.com/haiaquamarine/T-HUni_station/commit/88a5eae76fa5d774488e177d09a0ba9d2a03f70f). Sau `npm ci` ở thư mục gốc, chạy `node scripts/offline.js` để tạo lại HTML trong `offline/`.

Để kiểm tra bản tải về, mở terminal trong `offline`. Trên Linux dùng `sha256sum -c SHA256SUMS.txt`, trên macOS dùng `shasum -a 256 -c SHA256SUMS.txt`. Trên Windows dùng `Get-FileHash ./THUni-Cinematic.html -Algorithm SHA256` trong PowerShell và so với dòng tương ứng. Nếu tải riêng một tệp, chỉ đối chiếu dòng của tệp đó.
