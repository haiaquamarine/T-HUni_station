# Checklist Mk.IV · Space City

[Trang đầu](README.md) · [Hiện trạng và rủi ro](BASELINE.md) · [Hướng dẫn triển khai](ROADMAP.md)

**24/12/2026 · S0 đã khóa. S1–S16 đã có nguyên mẫu và phép thử. Còn mở nghiệm thu thiết bị thật, nhận diện và khả năng tự chủ.** Điểm đầu là [e5c4028](https://github.com/haiaquamarine/T-HUni_station/commit/e5c4028dcf4c36b8105474d1c6ab03fa9002bd0e) trên `feature/thuni-mkiii-interior`. Nhánh làm việc là `feature/thuni-mkiv-space-city`. Số mốc hoàn thành đo tiến độ công việc, không dùng để ước tính khả năng sinh tồn hoặc độ chân thực.

## Trạng thái S0–S16

Dấu chọn ghi nhận phần đã triển khai và chạy thử trong phạm vi mẫu. [Bảng S1–S12](#s12) và [bảng S13–S16](#s16) tách riêng điều kiện chưa đạt. S1 vẫn mở về kết cấu, S3 vẫn mở về nhận diện độc lập.

- [x] [S0 · Kiểm kê và khóa phạm vi](ROADMAP.md#s0) — giữ ứng dụng, lưu mốc kiểm thử và hướng dẫn.
- [x] [S1 · Trọng lực và kết cấu](ROADMAP.md#s1) — đã đo phương án sáu cặp vành, chưa chốt kết cấu.
- [x] [S2 · Quy hoạch](ROADMAP.md#s2) — sơ đồ, địa chỉ, diện tích và công suất theo quy mô.
- [x] [S3 · Kiến trúc](ROADMAP.md#s3) — bộ chi tiết, bản sắc và kiểm tra nhận diện.
- [x] [S4 · Trung tâm đô thị](ROADMAP.md#s4) — tuyến qua quảng trường, mối nối và chi phí tải.
- [x] [S5 · Nhà ở](ROADMAP.md#s5) — sinh hoạt cá nhân, gia đình, tiếp cận và chỗ dự phòng.
- [x] [S6 · Thiên nhiên](ROADMAP.md#s6) — công viên, chu kỳ sáng và nhu cầu dịch vụ.
- [x] [S7 · Thương mại](ROADMAP.md#s7) — giao dịch, phục vụ, tiếp tế và thu hồi.
- [x] [S8 · Dịch vụ thiết yếu](ROADMAP.md#s8) — lịch học, y tế, hành chính và chuyển tuyến.
- [x] [S9 · Văn hóa và vận động](ROADMAP.md#s9) — không gian riêng theo hoạt động và sự kiện.
- [x] [S10 · Giao thông](ROADMAP.md#s10) — đo từ cửa tới cửa và công bố phần còn chuyển nhanh.
- [x] [S11 · Cư dân](ROADMAP.md#s11) — hồ sơ, hộ, lịch 24 giờ, lưu và khôi phục.
- [x] [S12 · Phân phối](ROADMAP.md#s12) — nghề, ca trực, sổ giao dịch và dòng vật tư.
- [x] [S13 · Hệ sinh thái](ROADMAP.md#s13) — đầu vào, công suất, sai số và số dư từng mạng.
- [x] [S14 · Hành trình nhiều năm](ROADMAP.md#s14) — ma trận dân số × thời gian, lỗi và phục hồi.
- [x] [S15 · Hình ảnh](ROADMAP.md#s15) — vật liệu, hoạt cảnh, phim và nhận diện công năng.
- [x] [S16 · Nghiệm thu](ROADMAP.md#s16) — đã đo phần mềm, đóng gói và thử quay lui. Còn chờ máy thật.

## Bằng chứng S0

- [x] Xác nhận điểm tách nhánh và tình trạng Git. Thay đổi giới hạn trong README gốc, `docs/space-city/` và `scripts/space-city/`.
- [x] [Đánh giá hiện trạng](BASELINE.md) tách phần có mã, phần có tài liệu và phần chưa biết. Theo dõi Q01–Q10 từ Mk.III.
- [x] [Đếm lại dữ liệu và kiểm tra tuyến](evidence/s0.json). Giữ riêng số chỗ, người, địa chỉ và vùng 3D đại diện.
- [x] [Đối chiếu trực quan](evidence/h3p.webp) và [số điểm ảnh khác nhau](evidence/pairs.json) tại tám phòng.
- [x] [Hướng dẫn S0–S16](ROADMAP.md) có đầu vào, thao tác, phép thử và điều kiện bàn giao cho từng mốc.
- [x] [Kiểm thử hồi quy, mã Git và tệp đã so sánh](evidence/regression.json). Kết quả chỉ áp dụng cho bản dựng và môi trường ghi bên dưới.

<a id="kiem-thu"></a>
## Quy trình hồi quy

Dùng Node 20.19+ hoặc 22.12+, npm và Chromium có WebGL 2. Khi cài mới, chạy `npm ci` rồi `npx playwright-core install chromium`. Nếu đã có Chromium, có thể đặt `CHROMIUM_PATH` như trong [TESTING](../TESTING.md). Từ thư mục gốc chạy lần lượt

```sh
npm run audit:interior
npm run check
npm run offline
npm run test:offline
npm run test:interior
npm run test:walk
npm run test:release
node scripts/space-city/audit-s0.js --check
node scripts/space-city/capture-s0.js
```

- `check` bao gồm Node, bản dựng Vite, so ảnh C10 và thao tác giao diện. Không dùng lệnh tạo lại ảnh chuẩn để sửa một bài thất bại.
- `build` trong `check` tạo hai bản nội thất. `offline` tạo bản tích hợp. Cần hai bước này trước các bài trình duyệt. Chạy trong bản sao riêng nếu cần giữ tệp đầu ra lần trước.
- Hai chương trình S0 chạy độc lập, ngoài ứng dụng. `audit-s0.js --check` so đầu ra với [mốc ban đầu](evidence/s0.json). `capture-s0.js` dùng nút PNG của bản 3D khi ngắt mạng, ghi dưới `artifacts/space-city/s0/`. Xem khác biệt thực tế trước khi kết luận hồi quy.
- Khi thay bộ ráp cảnh, camera hoặc quy trình phim, chạy thêm [C12](../PRODUCTION.md) và [I11–I12](../interior/RELEASE.md). Khi thay tải vùng hoặc ngân sách tài nguyên, đo thêm `npm run benchmark` và `npm run benchmark:interior`. Lưu kết quả theo mốc riêng.
- Kiểm tra S0 không chạm mã cũ với lệnh dưới đây. Trước khi commit, đối chiếu cả tệp chưa theo dõi. Các đường dẫn mới của S0 được loại ra tường minh.

```sh
git status --short
git diff --exit-code e5c4028dcf4c36b8105474d1c6ab03fa9002bd0e -- . ':(exclude)README.md' ':(exclude)docs/space-city/**' ':(exclude)scripts/space-city/**'
```

## Nhật ký S0

**Môi trường.** Linux, Node 24.24.0, Three.js 0.183.2, Vite 7.3.1, Playwright Core 1.58.2, Chromium 158.0.8127.0, SwiftShader. Chạy bộ cũ trong thư mục trống từ `git archive` của commit đầu vào, dùng bản sao phụ thuộc đã cài, bỏ cache Vite. Sau đó kiểm tra hai công cụ S0 và chạy lại Node, kiểm toán dữ liệu, dựng web và HTML trên một bản sao khác lấy từ các tệp dự kiến commit. Không cài mới từ registry. Kích thước màn hình di động và thao tác cảm ứng được mô phỏng.

| Lệnh hoặc phép thử | Kết quả |
|---|---|
| `npm run audit:interior` | Đạt. Dữ liệu, lát cắt và mười tình huống Mk.III trùng mốc I12 |
| `npm run check` | Đạt 38/38 bài Node, build, chín góc C10 đều có MAE bằng 0. Desktop, toàn màn hình, điều khiển phim, sự cố và hành trình cảm ứng đạt |
| `npm run offline` | Đạt. Toàn bộ 12 tệp web trong `dist/`, bản HTML tích hợp và hai HTML nội thất dựng từ S0 giống từng byte với bản dựng từ e5c4028 |
| `npm run test:offline` | Đạt cả năm tổ hợp góc nhìn và mức chi tiết khi ngắt mạng |
| `npm run test:interior` | Đạt tại 1.366 và 390 px, thử tra cứu, xuất dữ liệu, tuyến thay thế, tình huống sự cố và 10 lượt khôi phục trình xem |
| `npm run test:walk` | Đạt. Thử khóa A, chuyển chặng, đi học, phân quyền, trạng thái máy, 10 lượt tải khu, S08, chạm, mặt cắt, thoát và mở lại |
| `npm run test:release` | Đạt. Thử giấy phép, chuột, phím, cảm ứng giả lập, giảm chuyển động, PNG xám, phục hồi WebGL và trả về atlas khi thiếu mô-đun 3D |
| `audit-s0.js --check` | Đạt. 240 lượt đi và về, 72 lượt đổi sang lõi B, 120 trường hợp chặn đúng khi khóa cửa phòng |
| `capture-s0.js` | Xuất tám PNG qua trình xem khi ngắt mạng, nhóm thành bốn cặp cùng góc. Xem [phương pháp](BASELINE.md) |
| Phim I11 có sẵn | `node scripts/interior/verify.js` kiểm tra 33 khung mẫu. Kết quả trùng [decoded.json của I12](../interior/evidence/release/decoded.json). ffprobe đếm đủ 2.160 khung, 24 fps, 90 giây, 960 × 540 |

**Giới hạn.** Vite còn cảnh báo gói lớn hơn 500 kB. Phiên này không dựng lại phim, không xuất lại bộ Blender, không đo lại hiệu năng GPU hay thử máy sạch vật lý. Số đo của I12 là dữ liệu lịch sử. Chưa đủ bằng chứng về tải chi tiết, đường xuyên vỏ, độ an toàn, nguồn điện dân dụng và tự chủ dài hạn. Xem [các câu hỏi đang mở](BASELINE.md#ton-dong).

**Cách đối chiếu hoặc quay lại.** Muốn mở đúng Mk.III trước S0 mà vẫn giữ nhánh hiện tại, tạo thư mục riêng bằng `git worktree add --detach ../thuni-i12 e5c4028dcf4c36b8105474d1c6ab03fa9002bd0e`, cài phụ thuộc và chạy theo [hướng dẫn I12](../interior/RELEASE.md). Không cần ghi lại lịch sử nhánh.

## Mẫu ghi nhận cho lần sau

| Trường | Nội dung cần điền |
|---|---|
| Ngày, giai đoạn và Git | Nhánh, commit đầu vào, nội dung thay đổi, phạm vi chưa thực hiện |
| Tình huống | Người dùng, địa chỉ, điều kiện đầu, giờ tàu, bộ tham số và sự cố |
| Kiểm chứng | Lệnh, môi trường, yêu cầu dự kiến, số đo, chênh lệch và đường dẫn bằng chứng |
| Kết luận | Đạt, chưa đạt hoặc chưa đo theo từng tiêu chí. Nêu nguyên nhân và cách tái hiện |
| Vấn đề tồn | Mã, ảnh hưởng, cách xử lý tạm, phép kiểm để đóng, mốc chịu trách nhiệm |
| Bàn giao | Cách thử, thay đổi dữ liệu, đường lui, phạm vi được phép tiếp tục |

<a id="s12"></a>
## Nhật ký S1–S12 · 24/12/2026

Đầu vào [S0 · 84e5812](https://github.com/haiaquamarine/T-HUni_station/commit/84e5812ec21b03a13c188629bad8778f9fc37059). Cùng nhánh `feature/thuni-mkiv-space-city`. [Hướng dẫn thực hành](S12.md) · [Kiểm toán](evidence/s12.json) · [Đo trình duyệt](evidence/s12-browser.json) · [Ca kiểm thử](../../tests/city.test.js).

| Mốc | Đã kiểm tra trong nguyên mẫu | Vấn đề còn mở và cách đóng |
|---|---|---|
| S1 | [Hình học và tải](../../scripts/space-city/structure.js), 12 vị trí, 156 lát, năm trạng thái. Biên tối thiểu 957 m | Q01–02. Chưa chốt vành. Cần khối lượng, phản lực, ổ trục, điện, tuyến xuyên vỏ, gia tốc tàu và quy trình hãm trước khi cố định |
| S2 | 16 nhóm công năng/khu, ba đầu mối liên khu, ba quy mô. Thử dời trường của cả 12 khu | Bản đồ điểm đến là lát cắt. Xác minh diện tích căn thực, đối chiếu tuyến cuối đến từng cơ sở sau khi chốt trục |
| S3 | Sáu bộ màu và biểu tượng, [ảnh cố định](evidence/light.webp), [16 cửa che chữ](evidence/rooms.webp), màn hình hẹp | Chưa có người thử độc lập. Số lượt nhầm chưa biết. Đặc biệt khó phân biệt hai loại nhà từ cửa do vách riêng tư. Cần ghi lựa chọn và dấu hiệu nhận biết từng phòng |
| S4 | [Chuỗi ảnh](evidence/path.webp), ga → vườn → ga, chướng ngại, đi qua 14 cửa hai chiều, hai cửa hạn chế, mất WebGL, mười lượt đổi khu | Q08. Chưa đo VRAM, đỉnh tức thời hoặc GPU thật. Các nhân vật đại diện chưa tránh nhau. Vùng tải là cả đoạn phố |
| S5 | Hai loại căn, đổi hai ô đơn, 12.000 mã giường riêng, R04 sang lõi B hoặc kẹt khi khóa cửa duy nhất | Q04–05. Cần đường thoát thứ hai, thử xe hỗ trợ, hành lý, đổi hộ nhiều thế hệ, khoảng thao tác và sửa chữa. Chưa nối liền phòng R04 thực với phố |
| S6 | Bốn pha sáng, dự phòng, giảm chuyển động, đổi khu không đổi giờ. Bảng nhu cầu vườn trong [S12](S12.md) | Q09. Màn trời tổng hợp, cần công suất và dữ liệu tưới thực. Chưa thử giữ nước khi mất gia tốc |
| S7 | Chợ, sửa chữa, nhận hàng, bếp, nhà ăn, trả khay. Thử đóng, cấp một lần, cấp trùng, lô lỗi và đến chậm | Luồng nhân viên phía sau, mua hàng ở từng quầy và sản lượng thực còn thiếu. Chỉ giao dịch kg ở nhà ăn H3P |
| S8 | Đưa đón, hai ngày học, trùng lịch, lượt thứ năm phải chờ ở phòng khám, phân vai, chuyển H4M → H70 | Q05. H70 mất kết nối khi khóa K05. Cần tuyến phụ và đo quay cáng. Phòng tiếp nhận là mẫu tại khu, chưa có bệnh viện đầy đủ |
| S9 | Thư viện, sân và rạp. 125 yêu cầu, 5 chờ, kiểm tra rời sớm, thời gian đổi và đóng một cửa | Cần kiểm thử người cần trợ giúp và giao thiết bị đồng thời. Chưa dựng hậu đài, chưa có người nhận diện độc lập |
| S10 | [Mạng chặng](../../src/city/travel.js), 15 khách, 12 qua thang, 3 chờ. Thử lỗi A, cạnh A K04–K05, khóa đích, kẹt cửa, hủy và đi tiếp | Q03, Q07. Hành trình liên khu mẫu còn 13/13 đoạn lược. Vị trí toa theo tiến độ trên bảng, chưa dựng toa chạy. Cần ghép hình học và lập lịch nhiều đoàn. Sân 07 vẫn tách F01 |
| S11 | Đếm đủ mỗi giờ ở ba quy mô, ca đêm, kẹt cửa, hủy đi, cô lập, đổi trang, lưu/nạp và từ chối số dư sai | Q05, Q10. Vị trí tính lại từ lịch. Tách chuyến thử khỏi đám đông. Chưa ghép hàng đợi nhiều ngày, tính chỗ trú thực, ghi đồng thời hay mất thiết bị trong lúc lưu |
| S12 | 12 lệnh AG-01, 3 đoạn G, cân 100 kg, phát lại, giữ cách ly, thiếu kíp, chống giao trùng. Bảng cấp phát từng khu ngày thường và sự kiện | Q06. Chưa xác minh năng suất, dinh dưỡng hoặc tồn thực. Ngày thử là đợt phân bổ tổng, tách khỏi lô hàng, cần số liệu trước S13 |

### Chạy lại

Trước hết chạy các lệnh trong [quy trình hồi quy](#kiem-thu) với Node và Chromium. Tiếp theo chạy từ gốc repo

```sh
node --test tests/city.test.js
node scripts/space-city/audit-s12.js --check
node scripts/space-city/build.js --dist
node scripts/space-city/browser.js
node scripts/space-city/roundtrip.js
```

- Dùng `node scripts/space-city/audit-s12.js` để xem JSON mới trên stdout. Chế độ `--check` không ghi đè bằng chứng. Bài trình duyệt đọc chính HTML ngoại tuyến, lưu ảnh PNG và số đo trong `artifacts/space-city/s12/`. Chỉ chế độ `#inspect` cung cấp giao diện kiểm thử. [Kiểm tra qua lại](../../scripts/space-city/roundtrip.js) sao chép bốn tệp vào `artifacts/space-city/offline/` trước khi mở.
- Cùng môi trường Linux như S0, không cài mới registry. Trong bản sao sạch từ `git archive 84e5812` đã chạy đạt `audit:interior`, `check` (38 bài, 9 ảnh MAE 0, kiểm tra giao diện), `offline`, `test:offline`, `test:interior`, `test:walk`, `test:release`. Trên mã mới đã chạy lại `npm test` **50/50 đạt**, `audit:interior`, `build` và `offline`. Trước khi thêm trang city, `diff -qr` cho 12 tệp dist và `cmp` cho ba HTML cũ đều trùng bản sao. Các bài trình duyệt cũ chạy trên mốc đối chiếu. Không dựng lại phim hay đổi ảnh chuẩn.
- `audit-s0.js --check` đạt 240 lượt hai chiều, 72 đổi lõi, 120 chặn cửa. `capture-s0.js` xuất lại tám PNG. `audit-s12.js --check` trùng hồ sơ. HTML thành phố trong dist trùng bản độc lập. [Thử trình duyệt](../../scripts/space-city/browser.js) đạt ở 1.100 × 650 và 390 × 844 giả lập. Thử qua lại ba trang cũ trong điều kiện ngắt mạng, tiến một khung phim Mk.II, thoát, so trạng thái và nạp lại đều đạt.
- Đo một lần bằng Chromium/SwiftShader. Đọc sau tải trang 2.684 ms, 68 lệnh vẽ, 228.058 tam giác và 20 người đại diện lúc đầu. Heap JS ban đầu 13.650.304 byte, lớn nhất trong các mẫu 26.355.683, cuối 11.104.043. Mười lượt đổi khu đều 10 geometry và 18 texture tại góc quảng trường. Đây là mẫu theo lượt, chưa đo đỉnh liên tục. Không dùng làm ngưỡng hiệu năng thiết bị thật.
- Các lỗi phát hiện và sửa trong phiên gồm kính sai trục, quầy sửa cản ngưỡng, làm tròn tỷ lệ 14%, nạp lại cờ chặn lối đã tắt, và dựng thừa góc camera cũ khi đổi khu. Đã chạy lại bài liên quan. Cảnh báo dung lượng gói của Vite vẫn còn ở bản cũ.

**Quay lại.** Mở `/` hoặc một trong ba HTML kế thừa. Muốn dựng lại đúng mốc trước khi có thành phố, dùng `git worktree add --detach ../thuni-s0 84e5812ec21b03a13c188629bad8778f9fc37059`. Tại thời điểm khóa S12 chưa có S13–S16. Xem phần tiếp theo để biết trạng thái mới.

<a id="s16"></a>
## Nhật ký S13–S16 · 24/12/2026

Đầu vào [39abe60](https://github.com/haiaquamarine/T-HUni_station/commit/39abe609329ec7a9845e4876531609bac73a85a4), nhánh `feature/thuni-mkiv-space-city`. [Cách dùng, đơn vị, phép tính và lệnh kiểm thử](S16.md). Bốn mốc có sản phẩm thử nghiệm. Các điều kiện nghiệm thu còn thiếu được giữ mở.

### Kết quả theo tiêu chí

| Mốc | Bằng chứng đạt | Vấn đề còn mở, tác động và phép kiểm tiếp |
|---|---|---|
| S13 | [Tám sổ](../../src/city/mission.js), 12 khu, kho trung tâm, kiểm tính tay, biến thiên thu hồi, mất nguồn trồng, thiếu kíp và điện. Nước Mk.III đúng 24/48 m³ bù mỗi ngày | Q02, Q06. Chưa khép vật chất theo nguyên tố, khí thành phần, nước nông nghiệp, năng lượng sơ cấp, kho rác và năng suất. Cần bộ tham số kỹ thuật độc lập trước khi sử dụng để ước lượng tự chủ |
| S14 | [36/36 ô](evidence/s16/matrix.csv) chạy hết lịch. 28 ô có vi phạm mô phỏng, 8 ô chưa gặp thiếu. Hạt 42, thử 7, lưu/nạp, chia 6 giờ, lịch bảo trì và giao hàng. 13 cặp trước/sau biến cố | Q01, Q05–07. Thiếu dữ liệu dân số động, di chuyển nguồn giữa khu, tình trạng trú và tác động sau thiếu hụt. Độ nhạy thời gian gián đoạn tới 18 giờ ở mẫu 150 ngày. Chưa đủ căn cứ cho kết luận dài hạn |
| S15 | [6 cảnh](evidence/s16/film.webp), [thông số](evidence/s16/shots.json), [432 khung giải mã](evidence/s16/decode.json), 18 khung kiểm tra, [23 ảnh đối chiếu](evidence/s16/compare.json). Đóng phim trả lại camera, sổ cư dân và chặng tàu | Q08–09. Người, bước chân, phản quang và độ lặp còn đơn giản. Cần hội đồng xem che biển, kiểm tra ánh sáng và chuyển động trên máy yếu thật. Chưa nghiệm thu hình ảnh điện ảnh |
| S16 | Cài sạch bằng lockfile trong thư mục riêng. [Bài thử chức năng](evidence/s16/browser.json), dùng chuột, phím, chạm giả lập, thiếu WebGL, ép mất ngữ cảnh, chặn lưu, dữ liệu hỏng, thử quay về S12. Sáu lượt đo và gói ngoại tuyến | Q08, Q10. Chưa có GPU đích, cảm ứng thật, VRAM, máy vật lý thứ hai và kiểm thử ghi nhiều thẻ. Giữ bản thử nội bộ. Chưa gộp nhánh hay phát hành công khai |

- [x] Chạy `audit:interior`, `check` (50 bài Node tại mốc S12, chín góc C10 không sai khác, UI), `offline`, `test:offline`, `test:interior`, `test:walk` và `test:release` trên bản sao Git đầu vào. Chạy lại hai kiểm toán S0, S12 và toàn bộ bài trình duyệt, qua lại S12. Giữ nguyên mã và ngưỡng của hai đường máy Mk.II–III.
- [x] Trên bản cài `npm ci` riêng, **58/58 bài Node đạt** gồm [8 bài mới](../../tests/mission.test.js). Kiểm toán nội thất và dựng Vite đạt. So 12 tệp web cũ và ba HTML Mk.II–III trùng từng byte. Kiểm lại S0, S12 và S16. [Kiểm toán dài hạn](../../scripts/space-city/audit-s16.js) cho cùng JSON. HTML S16 dựng từ bản cài sạch giống tệp bàn giao.
- [x] Chạy [toàn bộ tuyến phố S12 trên S16](../../scripts/space-city/browser.js), [bài thử mới](../../scripts/space-city/acceptance.js) và quay về ba trang cũ. Thử vị trí đi bộ, đổi khu, mất nguồn, màn hình 390 px, giảm chuyển động, không thể ghi, sổ lỗi, chế độ 2D, khôi phục và tiến một khung Mk.II. Phim và phố không cần tải mô hình ngoài. Khi thiếu WebGL, bảng và sổ vẫn mở. Phim báo dùng MP4. Ba trang cũ cần có tệp bên cạnh.
- [x] Sửa tình huống mô phỏng cấm ghi còn tồn tại sang bài thử khôi phục. Đã thử lại sau khi trả quyền ghi. Phát hiện ô chọn thu hồi còn hiển thị 90% trong kịch bản cố định 80% và đã đồng bộ hiển thị. Thử lại cả hai cỡ màn hình.
- [ ] Nghiệm thu trên máy và cảm ứng thật, thông qua tiêu chí hình ảnh với người thử, xác nhận tham số kỹ thuật và cơ chế ghi đồng thời. Chưa đóng các vấn đề còn lại của S1–S12.

### Chi phí và giới hạn đo

Linux, Node 24.24.0, Three.js 0.183.2, Chromium 158, SwiftShader, 800 × 450, ngắt mạng. [Thử trước tối ưu](evidence/s16/pilot.json) với S12 đạt khoảng 0,94 FPS. Do chi phí đổ bóng, số điểm ảnh và chi phí cập nhật, S16 giữ nguyên cấu trúc phố, bỏ dựng lại nhóm cư dân khi danh sách, vị trí và cảnh không đổi. Chế độ nhẹ tắt khử răng cưa đa mẫu, giới hạn tỷ lệ pixel ở 0,72 và bản đồ bóng ở 768 thay cho 2.048. Không thay thông số tài nguyên hay mô hình người.

| Chế độ | Giây/lượt | FPS | p95 thời gian khung (ms) | Tải trang (ms) | Đổi khu trung bình (ms) |
|---|---|---|---|---|---|
| [Tiêu chuẩn](evidence/s16/standard.json) | 30,60 / 30,66 / 30,37 | 0,49 / 0,46 / 1,02 | 4.061 / 5.186 / 2.507 | 6.547 / 5.584 / 3.393 | 3.894 / 2.791 / 3.488 |
| [Nhẹ](evidence/s16/eco.json) | 30,52 / 30,17 / 30,21 | 1,11 / 0,96 / 0,89 | 1.894 / 3.596 / 1.857 | 4.475 / 4.460 / 3.746 | 2.853 / 2.302 / 2.964 |

Mỗi lượt gồm quảng trường, chuyển tới ga 07:00 và đo riêng 10 lần đổi khu. Cảnh đầu có 20 đại diện, 68 lệnh vẽ, 228.058 tam giác. Ga có 95 lệnh vẽ, 228.112 tam giác. Các lần đổi về quảng trường giữ 10 hình học và 18 texture. Heap lớn nhất trong các mẫu đổi khu 29,54 MB tiêu chuẩn và 25,84 MB nhẹ. JSON lưu chi phí vào quảng trường, ra ga, lưu, khôi phục và trạng thái cuối giống nhau ở sáu lượt. Sổ dài hạn dùng cùng mã độc lập với bộ dựng hình. [Thời gian tiến mô phỏng](evidence/s16/timing.json) trung bình khoảng 0,046 ms/ngày toàn tàu trong phép chạy Node.

**Không đạt độ mượt tương tác trên môi trường đo.** Các lượt có cạnh tranh CPU với quá trình xuất phim và kiểm thử khác nhau. Không dùng để tuyên bố mức tăng tốc hay dự báo FPS ở GPU đích. Chỉ số khung bao gồm chuyển tới ga, do vậy p95 có thể bị ảnh hưởng bởi lần chuyển cảnh. Chưa đo VRAM. Nên dùng MP4 khi xem phim trên máy yếu.

**Đường lui.** Dùng HTML S12 nguyên bản trong ZIP hoặc [khôi phục từ Git](S16.md#s16--tái-lập-và-bàn-giao). Phiên S12 cũ đã được thử trên bản sao sạch. Không cần sửa nhánh cũ hoặc ghi đè tệp của người dùng.
