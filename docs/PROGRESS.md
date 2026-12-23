# Checklist T-HUni Station Mk.II

**23/12/2026 · Hoàn thành C0, 1/13 giai đoạn. C1 chưa bắt đầu.** Nhánh làm việc `feature/thuni-mkii-cinematic` được tách từ `feature/thuni-cinematic` tại [88a5eae](https://github.com/haiaquamarine/T-HUni_station/commit/88a5eae76fa5d774488e177d09a0ba9d2a03f70f).

[Hướng dẫn C0–C12](CINEMATIC_ROADMAP.md) · [Ảnh và thông số](DESIGN_SPEC.md) · [Chạy lại kiểm thử](TESTING.md) · [Giới hạn và việc còn mở](TECHNICAL_LIMITATIONS.md)

## Nghiệm thu C0

- [x] Xác minh commit nguồn và tạo nhánh riêng. Dựng bản gốc độc lập, chạy 3/3 kiểm thử có sẵn.
- [x] Lưu [9 ảnh PNG trước khi tách mã](reference/c0), 960 × 540, 42% lực đẩy.
- [x] Ghi [camera, FOV và tiêu cự](reference/c0/cameras.json), cấu hình ánh sáng, tọa độ, hạt giống, tỷ lệ và điểm neo.
- [x] Kiểm kê [hình học, bộ đệm, vật liệu và texture](reference/c0/station.json). Dấu kiểm tra của các mảng hình học trước và sau trùng nhau.
- [x] Tách nguồn ngẫu nhiên, vật liệu, ánh sáng, camera và phép đổi tọa độ sàn. Giữ API của thân tàu và chức năng người dùng.
- [x] Cài sạch bằng npm ci, chạy 7/7 kiểm thử Node, build và chạy kiểm thử WebGL trên bản tĩnh.
- [x] So sánh [9/9 góc](reference/c0/comparison.json). Sai số trung bình RGB bằng 0 trên từng ảnh. Kiểm tra bổ sung bằng cmp xác nhận 9 PNG trùng từng byte trên máy chạy thử.
- [x] Thử lực đẩy, bay quanh tàu, mốc người, zoom, phím trừ, chế độ giảm chuyển động, vào/thoát toàn màn hình và xuất PNG.
- [x] Thử khung cảm ứng 390 × 844. Không tràn chiều ngang, hành trình từ cận mặt kết thúc ở toàn cảnh, có thể dừng giữa chừng.
- [x] Ghi [tốc độ, thời gian khung và JS heap](reference/c0/benchmark.json) ở hai kích thước. Ghi giới hạn phần cứng và các tình huống chưa thử.
- [x] Hoàn tất hướng dẫn C0–C12 và phạm vi từng giai đoạn. Không thay đổi dáng tàu, thiết bị, điều khiển hoặc giá trị chiếu sáng.

## Nhật ký kiểm tra

Môi trường Linux, Node 24.24.0, npm 11.21.3, Three.js 0.183.2, Vite 7.3.1, Playwright Core 1.58.2 và Chromium headless 158.0.8127.0. WebGL 2 chạy qua ANGLE/SwiftShader bằng CPU.

| Kiểm tra | Kết quả |
|---|---|
| npm ci | Cài được 16 gói. npm cảnh báo về cấu hình proxy của môi trường và script cài đặt esbuild. |
| npm run check | Đạt cả kiểm thử Node, build, ảnh và giao diện. Không phát hiện lỗi JavaScript trong các ca trình duyệt. |
| npm run build | Thành công. JavaScript 680,14 kB, gzip 180,42 kB. Cảnh báo gói lớn hơn 500 kB còn mở. |
| Thống kê ngoại thất | 679.594 tam giác, 21.972 bản thể kể cả lưới đơn, 60 vật liệu, 8 texture. |
| npm run benchmark | 5 khung khởi động rồi 20 khoảng thời gian khi bay quanh tàu cho mỗi kích thước. |

| Canvas | FPS trung bình | P95 | JS heap cuối mẫu |
|---|---:|---:|---:|
| 960 × 540 | 0,592 | 1934 ms | 21,53 MiB |
| 390 × 844 | 1,005 | 1075 ms | 17,5 MiB |

Các tốc độ trên chỉ mô tả máy dựng hình bằng phần mềm. JS heap không phải tổng bộ nhớ của trình duyệt hay VRAM. Chưa đánh giá mục tiêu FPS của C11.

## Các giai đoạn chưa thực hiện

- [ ] C1 · Đường bao thân, vai đuôi, hốc động cơ và phần tiếp giáp.
- [ ] C2 · Sơ đồ kỹ thuật, phân khu, tỷ lệ, truyền lực và cân bằng nhiệt.
- [ ] C3 · Sáu lớp kết cấu và giáp.
- [ ] C4 · Kiến trúc phân khu và thư viện công trình.
- [ ] C5 · Linh kiện cơ khí và tuyến kỹ thuật đa cấp.
- [ ] C6 · Vật liệu PBR nhiều tỷ lệ.
- [ ] C7 · Ánh sáng, bóng và kết xuất điện ảnh.
- [ ] C8 · Hoạt động động cơ và kiểm tra lực, mô-men.
- [ ] C9 · Mốc tỷ lệ, phương tiện và hoạt động ngoài tàu.
- [ ] C10 · Camera, chuyển động và bản dựng thử.
- [ ] C11 · LOD, hiệu năng và kiểm tra trên thiết bị đích.
- [ ] C12 · Xuất tài sản và dựng phim.

## Mẫu ghi tiến độ cho lần sau

Ghi ngày, mã giai đoạn, nhánh và commit xuất phát, phạm vi thực tế, tệp thay đổi, ảnh đối chiếu, lệnh đã chạy cùng kết quả, số đo theo cấu hình, giới hạn chưa kiểm chứng và việc còn mở. Khi hoàn thành một giai đoạn, cập nhật ô tương ứng và dòng trạng thái đầu trang, giữ lại lịch sử bằng chứng.
