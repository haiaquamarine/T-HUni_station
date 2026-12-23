# Checklist T-HUni Station Mk.II

**24/12/2026 · Đã triển khai C0–C12. C11 còn chờ đo phần cứng. C12 có bản dựng thử và còn chờ đối chiếu trên máy thứ hai.** Nhánh làm việc `feature/thuni-mkii-cinematic` được tách từ `feature/thuni-cinematic` tại [88a5eae](https://github.com/haiaquamarine/T-HUni_station/commit/88a5eae76fa5d774488e177d09a0ba9d2a03f70f).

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

## Nhật ký kiểm tra C0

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

## Triển khai C1–C10 · 23/12/2026

Bắt đầu từ [f039c80](https://github.com/haiaquamarine/T-HUni_station/commit/f039c80568fbae2b74e243cc17233945cf088005) trên cùng nhánh. [Cách dùng và thông số](MKII.md) · [Ảnh Mk.II](reference/c10) · [Giới hạn nghiệm thu](TECHNICAL_LIMITATIONS.md). Mỗi dấu kiểm bên dưới xác nhận phạm vi có bằng chứng ở dòng đó. Các tiêu chí chưa kiểm chứng được theo dõi riêng.

- [x] C1 · Nội suy thân, tiếp giáp và 8 hốc. [Hình chiếu](reference/c1/profile.svg), [6 góc](reference/c1/contact.webp), kiểm thử hướng pháp tuyến, đường nối và đối xứng.
- [x] C2 · [Phân vùng, ngân sách khối lượng, lực, nhiệt và các giả định](ENGINEERING.md). Kiểm tra mức tản ở 800 K và 1.200 K.
- [x] C3 · Sườn, vỏ, cách nhiệt, giáp, cửa, khóa. [Thống kê C3](reference/c3/station.json) và [chi phí theo vùng trên bản cuối](reference/c10/flight.json).
- [x] C4 · 6 phân khu, 12 họ, 36 cấu hình. Kiểm tra điểm lắp và mã biến thể. Danh sách 25 vị trí trong mục districts của [báo cáo](reference/c10/flight.json).
- [x] C5 · 10 họ × 10 cấu hình cơ khí, [hai tuyến ống](reference/c5/contact.webp), cầu thang, mối hàn và đế bắt tay vịn [tại sàn](reference/c10/deck.png).
- [x] C6 · [30 mẫu](reference/c6/swatches.svg), vân theo mét, [ảnh trước và sau](reference/c6/comparison.webp), thử KTX2 và biển khu vực.
- [x] C7 · [8 chế độ đèn, vỏ xám và máy yếu](reference/c7/modes.webp). [So sánh cùng vật liệu](reference/c7/rigs.webp) và [số đo đổi chế độ kèm xuất PNG](reference/c7/cost.json).
- [x] C8 · 7 trạng thái, 24 vòi, mô-men, thiếu điện, lỗi cụm, ngắt nhiệt. Kiểm tra quán tính và cùng thời gian với 15, 24, 60, 144 lần cập nhật mỗi giây. Kiểm tra 120 tia song song ngoài miệng vòi.
- [x] C9 · Mốc từ người tới đô thị, chu kỳ sân 60 giây, đường vào bận, tạm dừng, đặt lại và khóa cửa. 1.801 thời điểm kiểm tra liên động.
- [x] C10 · [9 cảnh 230 giây, 27 khung đối chiếu](reference/c10/storyboard.webp). Có ngắt, tua, tỷ lệ khung và [ảnh thử 8 mẫu](reference/c10/lens.webp). Dò đường bay tại 5.521 mốc kể cả điểm cuối.

### Nhật ký kiểm thử Mk.II

Linux, Node 24, Chromium headless 158 và WebGL 2 qua SwiftShader. [Cách chạy lại](TESTING.md). Giữ nguyên toàn bộ tệp mốc C0 và ngưỡng so ảnh.

| Thử nghiệm | Kết quả và bằng chứng |
|---|---|
| Node | 17/17 đạt. Đã thêm ca đồng thời tắt một cụm và giới hạn 0,6 TW. |
| Vite | Build đạt. JS 723,54 kB, gzip 198,18 kB. Vẫn có cảnh báo gói lớn hơn 500 kB. |
| 9 ảnh PNG | [9/9 đạt](reference/c10/comparison.json), sai số trung bình RGB bằng 0 ở từng góc so với bộ Mk.II, 960 × 540, lực đẩy 42%. Kiểm tra lại riêng trên bản cuối sau khi sửa phân phối điện. |
| Giao diện 1200 × 800 | Đạt các ca lực đẩy, mốc người, zoom, phím, bay quanh, giảm chuyển động, toàn màn hình, đèn, tình huống lỗi động cơ, sân đỗ, tua phim, khung 2,39, ẩn/hiện, phát, dừng và ngắt bằng góc cũ. |
| Cảm ứng giả lập 390 × 844 | Không tràn ngang. Chạm mở hành trình và xác nhận đủ thứ tự mặt → sàn → khoang → toàn cảnh. Chạm để bắt đầu lần nữa, gọi nút dừng bằng DOM ở nhịp kế tiếp. Chưa xác nhận thao tác chạm dừng trên máy thật. |
| Đường bay | [Báo cáo](reference/c10/flight.json) không phát hiện cắt ngoại thất tĩnh, gần tâm tàu con thoi nhất 116,2 m. |
| Ảnh phim và đèn | 27 khung theo 9 cảnh, 8 chế độ đèn cùng 2 lựa chọn bổ sung. Tích lũy 8 mẫu làm ảnh khác bản nét và tắt hiệu ứng phục hồi ảnh nét. |

Đã sửa lỗi thiếu phép đổi tọa độ sàn khiến khởi tạo phim thất bại, khởi tạo sân lặp khi dùng phím mũi tên và sai giới hạn điện trong xem trước khi đồng thời cô lập một cụm. Trình dựng CPU có thể mất lâu hơn thời gian giữ góc đầu. Bài thử cảm ứng ghi góc ngay khi chạm và quan sát mọi thay đổi nhãn trong hành trình, không phụ thuộc thời điểm đọc sau khi dựng khung. Phần điều khiển cũ giữ riêng Δv lý tưởng sau một giờ. [Chênh lệch với mốc C0](reference/c10/change-from-c0.json) là thay đổi mỹ thuật có chủ đích.

### Tiêu chí còn mở

- [ ] C1, C3–C5 · Rà soát kín khít ở mọi góc, khoảng hở thiết bị, giao cắt từng tuyến và khả năng nhận biết các khu khi quan sát xa.
- [ ] C2, C8 · Xác nhận thông số vật lý, tải thật và cơ cấu bù mô-men, góc mở dòng phụt.
- [ ] C6–C7 · Đo VRAM thực, kiểm tra độ lặp và nhấp nháy trên nhiều GPU, so TAA có lịch sử và bloom HDR.
- [ ] C9–C10 · Kiểm tra mọi vật thể động, thể tích ống kính và độ mượt liên tục trên thiết bị thật.

## Triển khai C11–C12 · 24/12/2026

Xuất phát từ [836eaa7](https://github.com/haiaquamarine/T-HUni_station/commit/836eaa7c224f0b5f19bb83fa07bdde33d3b7f741) trên `feature/thuni-mkii-cinematic`. Giữ các mốc C0 và C10. Xem [hướng dẫn thực hành](PRODUCTION.md), [lệnh kiểm thử](TESTING.md) và [phần chưa nghiệm thu](TECHNICAL_LIMITATIONS.md).

### C11 · Chi tiết theo màn hình và hiệu năng

- [x] Tạo [bảy dải LOD](../src/core/detail.js), vùng trễ, lọc theo vùng và bản thể, tái sử dụng bộ đệm, quản lý biển sân và bản đồ cục bộ. Có chế độ Tự động, Đầy đủ, Cân bằng và Tiết kiệm. [Ba kiểm thử mới](../tests/detail.test.js) gồm di chuyển ngược và phục hồi khi cập nhật bóng.
- [x] [Đo trước](reference/c11/before.json) và [đo sau](reference/c11/after.json) bằng `npm run profile` trên cùng máy Linux với Chromium 158.0.8127.0, SwiftShader, 640 × 360, DPR 1, ánh sáng Điện ảnh. Mỗi bản có 3 lượt độc lập, mỗi trạng thái mỗi lượt ít nhất 30 giây. Sau đó đổi sàn ↔ toàn cảnh 10 vòng.
- [x] `npm test` đạt 20/20. `npm run build` đạt, còn cảnh báo JS 727,42 kB sau thu gọn, 199,74 kB gzip. `npm run test:visual` đạt [9/9 ảnh đầy đủ](reference/c11/comparison.json) trùng từng pixel C10. Chạy thêm với `QUALITY=auto` đạt [9/9 ảnh tự động](reference/c11/automatic.json). Chênh lệch lớn nhất ở góc trên, 947/518.400 pixel vượt 12 mức màu, MAE 0,0563 trở xuống. Giữ cả hai ngưỡng cũ.
- [x] `npm run check` đạt trước khi điều chỉnh biển khi tua. Kiểm thử UI bao gồm lực đẩy, xoay, mốc người, zoom, bàn phím, giảm chuyển động, toàn màn hình, ánh sáng, sự cố, sân đỗ, điều khiển phim và hành trình cảm ứng mô phỏng. Sau điều chỉnh, Node, build và bản ngoại tuyến đều đạt. Bộ 9 ảnh tự động cho cùng số đo như trước khi sửa.
- [x] [So hai chiều trước sửa](reference/c11/reverse-before.json) phát hiện 39 pixel lệch trên biển TH/07 ở khung 4536. Khoảng cách 6,756 km nằm trong vùng trễ nên biển phụ thuộc hướng tua. Đã cố định ngưỡng khi xem phim ở 7 km, giữ nguyên vùng trễ khi xem tự do. Chạy lại `node tests/visual/reverse.js` cho [10/10 cặp ảnh trùng RGB](reference/c11/reverse.json), bao gồm khung 4536. Các mốc của cảnh 8 đi qua LOD 0–5. Dải 6 được kiểm tra bằng Node.

Bảng ghi trung bình của ba lượt, gồm trung bình của ba giá trị p95. Callback là thời gian thực thi hàm cập nhật và gửi lệnh vẽ, có thể gồm chờ driver. Bộ đếm GPU không khả dụng. Khi đứng yên cả hai bản đều không vẽ thêm khung. Thời gian tới khi trang và nút mặt sẵn sàng lần lượt là 11,56 và 11,26 giây.

| Trạng thái | FPS | p95 (ms) | Callback (ms) | Lệnh vẽ/khung | Tam giác/khung |
|---|---:|---:|---:|---:|---:|
| C10 bay vòng | 0,59 | 1.936 | 2,78 | 205 | 788.424 |
| C11 bay vòng | 0,63 | 1.930 | 7,42 | 218 | 607.884 |
| C10 phim từ giây 155 | 0,79 | 1.686 | 26,55 | 159,52 | 812.301 |
| C11 phim từ giây 155 | 0,90 | 1.511 | 20,98 | 152,74 | 313.234 |

Khi bay vòng, số tam giác giảm 22,9% nhưng số lệnh vẽ tăng 6,3%. Phim tiến theo đồng hồ nên các lần đo lấy mẫu ở những vị trí hơi khác nhau. Bản đo sau dùng mã C11 trước khi bổ sung tên nhóm, đường dẫn tài sản và sửa việc hiện biển khi tua ở C12. Tác vụ dựng CPU và thử ngoại tuyến chạy đồng thời trong một phần phép đo. Các số FPS chỉ có tính tham khảo.

Ở toàn cảnh sau mỗi vòng, số texture WebGL còn cấp phát luôn là 21 ở C10 và 17 ở C11. JS heap ở toàn cảnh C11 dao động khoảng 27,0–29,2 MiB so với 22,5–23,2 MiB ở C10. Mười vòng chưa đủ để kết luận không rò rỉ bộ nhớ.

- [ ] Đo riêng trên điện thoại, GPU tích hợp và GPU rời, kèm thời gian GPU và VRAM. Kiểm tra chuyển mức liên tục ở nhiều độ phân giải và FOV.

### C12 · Từ mô hình web đến bản phim thử

- [x] `npm run offline` và `npm run test:offline` đạt. Mở tệp HTML trong Chromium tắt mạng, thử đủ bốn chế độ, từ toàn cảnh tới mặt và trở về, không có yêu cầu HTTP hay lỗi trang.
- [x] `npm run film:export -- --pilot` và `npm run film:export`. [Mẫu GLB](reference/c12/pilot.glb) có [vật chuẩn đúng 1 m](reference/c12/scale.json). Bản đầy đủ [851.642 tam giác](reference/c12/full.json) có sàn, sân và con thoi. Ghi cách đổi trục, tỷ lệ, lớp vật liệu và giấy phép trong hướng dẫn.
- [x] Chạy các bước `assemble`, `check` của `npm run film:render`. [Mở lại BLEND](reference/c12/verified.json) riêng bằng Blender 4.3.2 với cấu hình gốc. Đủ 20 ảnh nhúng và chín mốc cảnh. Kiểm tra toàn bộ 5.520 khung máy và vị trí con thoi. Sai số FOV dọc tối đa dưới 0,000003°, sai số khoảng lấy nét dưới 2 mm.
- [x] Chạy `proof`, `noise`, `hero`, `clip`, `encode`, `verify`. [Bản thử](reference/c12/proofs.webp), [ảnh UHD](reference/c12/THUni-4K.webp) và [phim xem thử](reference/c12/preview.mp4) dựng từ Cycles. [Xác minh](reference/c12/media.json) PNG 16 bit, EXR 17 kênh, 72 ảnh liên tục và giải mã H.264 960 × 540, 24 hình/giây, 3 giây. Tệp sản xuất lớn nằm ở `artifacts/c12/` khi tái dựng, Git chỉ lưu mã, mẫu và bằng chứng gọn.
- [ ] Xác nhận BLEND trên một máy sạch khác, kiểm tra nhiễu chuyển động, quầng và vật liệu cận cảnh. Chưa nghiệm thu phần cứng C11. Chưa dựng toàn bộ 230 giây hay 8K.

## Mẫu ghi tiến độ cho lần sau

Ghi ngày, mã giai đoạn, nhánh và commit xuất phát, phạm vi thực tế, tệp thay đổi, ảnh đối chiếu, lệnh đã chạy cùng kết quả, số đo theo cấu hình, giới hạn chưa kiểm chứng và việc còn mở. Khi hoàn thành một giai đoạn, cập nhật ô tương ứng và dòng trạng thái đầu trang, giữ lại lịch sử bằng chứng.
