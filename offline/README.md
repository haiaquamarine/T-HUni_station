# T-HUni · Mk.IV · Space City ngoại tuyến

[Tải ZIP toàn nhánh](https://github.com/haiaquamarine/T-HUni_station/archive/refs/heads/feature/thuni-mkiv-space-city.zip) · [Mã nguồn](../README.md) · [Kiểm tra tệp](SHA256SUMS.txt)

1. Giải nén ZIP, mở thư mục `offline`. Khi tải riêng một tệp trên GitHub, bấm **Download raw file** để lấy đúng nội dung.
2. Mở **THUni-MkIV-S16.html** bằng Chrome hoặc Edge có WebGL 2. Mô hình chạy trực tiếp khi ngắt mạng.
3. Nhấn **M** để mở bản đồ, chọn **Học viện** rồi thử **Cư dân**. Xem [hướng dẫn 15 chương](../docs/space-city/HUONG_DAN_SU_DUNG.md) hoặc mở bản hướng dẫn HTML. Giữ năm tệp mô phỏng HTML cùng thư mục để **Tùy chọn** mở được các phiên bản trước. Giải nén gói Inspection tại đây để tra `inspection/`. Mã nguồn nằm ở thư mục gốc của nhánh.

| Tệp | Nội dung |
|---|---|
| [THUni-MkIV-S16.html](THUni-MkIV-S16.html) | Thành phố, mô phỏng dài hạn, phim tương tác. |
| [Huong-dan-T-HUni-MkIV-Space-City.html](Huong-dan-T-HUni-MkIV-Space-City.html) | Tài liệu có ảnh và mục lục, đọc được khi ngắt mạng. |
| [THUni-Interior-2D.html](THUni-Interior-2D.html) | Atlas 2D, địa chỉ và tuyến đi. |
| [THUni-Interior-3D.html](THUni-Interior-3D.html) | Mở thẳng không gian đi bộ. |
| [THUni-MkIV-Inspection.zip](THUni-MkIV-Inspection.zip) | 98 tệp gồm kết quả, ảnh, ma trận thử và trạng thái trước/sau sự cố. |
| [THUni-MkIV-S12.html](THUni-MkIV-S12.html) | Bản S12 lưu từ mốc 39abe60 trước khi có Hành trình. |
| [THUni-MkIV-S16.mp4](THUni-MkIV-S16.mp4) | Một ngày ở Thiên Hà, 18 giây, 432 khung hình. |
| [THUni-Offline.html](THUni-Offline.html) | Ngoại thất Mk.II và lối vào nội thất Mk.III. |

## Đối chiếu bản dựng

Mốc mã nguồn [06c5a5b](https://github.com/haiaquamarine/T-HUni_station/commit/06c5a5b1075edf5069f6d1cf841e84a665aaeb5e). Sau `npm ci` ở thư mục gốc, chạy `npm run offline` để tạo `artifacts/c12/THUni-Offline.html`. Dùng `npm run interior` để tạo hai trang nội thất trong `artifacts/interior/`. Chạy `node scripts/space-city/build.js --s16` để tạo `artifacts/space-city/THUni-MkIV-S16.html`. Xem [hồ sơ S16](../docs/space-city/S16.md) để dựng web và kiểm tra 36 kịch bản.

Để kiểm tra bản tải về, mở terminal trong `offline`. Trên Linux dùng `sha256sum -c SHA256SUMS.txt`, trên macOS dùng `shasum -a 256 -c SHA256SUMS.txt`. Trên Windows dùng `Get-FileHash ./THUni-MkIV-S16.html -Algorithm SHA256` trong PowerShell và so với dòng tương ứng. Nếu tải riêng một tệp, chỉ đối chiếu dòng của tệp đó.
