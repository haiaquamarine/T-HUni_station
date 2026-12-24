# T-HUni · Mk.III · Interior ngoại tuyến

[Tải ZIP toàn nhánh](https://github.com/haiaquamarine/T-HUni_station/archive/refs/heads/feature/thuni-mkiii-interior.zip) · [Mã nguồn](../README.md) · [Kiểm tra tệp](SHA256SUMS.txt)

1. Giải nén ZIP, mở thư mục `offline`. Khi tải riêng một tệp trên GitHub, bấm **Download raw file** để lấy đúng nội dung.
2. Mở **THUni-MkIII-I12.html** bằng Chrome hoặc Edge có WebGL 2. Mô hình chạy trực tiếp khi ngắt mạng.
3. Chọn **Nội thất 3D** để đi vào tàu. Nhấn **Esc** để trở ra. Máy yếu có thể mở riêng bản 2D. Xem [atlas](../docs/interior/IMPLEMENTATION.md), [đi bộ](../docs/interior/WALK.md) và [các bài thực hành I12](../docs/interior/RELEASE.md). Giải nén gói Assets tại đây nếu cần các thư mục `assets/`, `checks/` và `licenses/`.

| Tệp | Nội dung |
|---|---|
| [THUni-MkIII-I12.html](THUni-MkIII-I12.html) | Trình xem kết hợp ngoại thất và nội thất I12. |
| [THUni-Interior-2D.html](THUni-Interior-2D.html) | Atlas 2D, địa chỉ và tuyến đi. |
| [THUni-Interior-3D.html](THUni-Interior-3D.html) | Mở thẳng không gian đi bộ. |
| [THUni-Interior-90s.mp4](THUni-Interior-90s.mp4) | Bản nén lại để tải từ GitHub, đủ 90 giây ở 960 × 540 và 24 hình/giây. Thông số trong checks mô tả phim gốc. |
| [THUni-MkIII-Assets.zip](THUni-MkIII-Assets.zip) | Sáu mô hình GLB, ảnh so sáng, thiết lập camera, đối chiếu và giấy phép. |

## Đối chiếu bản dựng

Mốc mã nguồn [e5c4028](https://github.com/haiaquamarine/T-HUni_station/commit/e5c4028dcf4c36b8105474d1c6ab03fa9002bd0e). Sau `npm ci` ở thư mục gốc, chạy `npm run offline` để tạo `artifacts/c12/THUni-Offline.html`. Trên nhánh I12, tệp này được phát hành dưới tên `THUni-MkIII-I12.html`. Dùng `npm run interior` để tạo hai trang nội thất trong `artifacts/interior/`.

Để kiểm tra bản tải về, mở terminal trong `offline`. Trên Linux dùng `sha256sum -c SHA256SUMS.txt`, trên macOS dùng `shasum -a 256 -c SHA256SUMS.txt`. Trên Windows dùng `Get-FileHash ./THUni-MkIII-I12.html -Algorithm SHA256` trong PowerShell và so với dòng tương ứng. Nếu tải riêng một tệp, chỉ đối chiếu dòng của tệp đó.
