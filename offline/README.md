# T-HUni · Mk.II · Cinematic ngoại tuyến

[Tải ZIP toàn nhánh](https://github.com/haiaquamarine/T-HUni_station/archive/refs/heads/feature/thuni-mkii-cinematic.zip) · [Mã nguồn](../README.md) · [Kiểm tra tệp](SHA256SUMS.txt)

1. Giải nén ZIP, mở thư mục `offline`. Khi tải riêng một tệp trên GitHub, bấm **Download raw file** để lấy đúng nội dung.
2. Mở **THUni-Offline.html** bằng Chrome hoặc Edge có WebGL 2. Mô hình chạy trực tiếp khi ngắt mạng.
3. Chọn góc nhìn, thử đèn và điều khiển sân đỗ theo [13 bài thực hành](../docs/HUONG_DAN_SU_DUNG.md). Xem [quy trình xuất GLB, Blender và OpenEXR](../docs/PRODUCTION.md) nếu muốn dựng lại cảnh sản xuất.

| Tệp | Nội dung |
|---|---|
| [THUni-Offline.html](THUni-Offline.html) | Ngoại thất Mk.II C12. |
| [THUni-4K.png](THUni-4K.png) | Ảnh Cycles 3840 × 2160. |
| [THUni-Orbit.mp4](THUni-Orbit.mp4) | Phim quỹ đạo 3 giây, 72 khung hình. |

## Đối chiếu bản dựng

Mốc mã nguồn [fdf1365](https://github.com/haiaquamarine/T-HUni_station/commit/fdf1365dabff1d0c019504b3fe42549f02813351). Sau `npm ci` ở thư mục gốc, chạy `npm run offline` để tạo `artifacts/c12/THUni-Offline.html`.

Để kiểm tra bản tải về, mở terminal trong `offline`. Trên Linux dùng `sha256sum -c SHA256SUMS.txt`, trên macOS dùng `shasum -a 256 -c SHA256SUMS.txt`. Trên Windows dùng `Get-FileHash ./THUni-Offline.html -Algorithm SHA256` trong PowerShell và so với dòng tương ứng. Nếu tải riêng một tệp, chỉ đối chiếu dòng của tệp đó.
