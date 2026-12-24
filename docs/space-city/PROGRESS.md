# Checklist Mk.IV · Space City

[Trang đầu](README.md) · [Hiện trạng và rủi ro](BASELINE.md) · [Hướng dẫn triển khai](ROADMAP.md)

**24/12/2026 · Hoàn thành S0. S1–S16 chưa bắt đầu.** Điểm đầu là [e5c4028](https://github.com/haiaquamarine/T-HUni_station/commit/e5c4028dcf4c36b8105474d1c6ab03fa9002bd0e) trên `feature/thuni-mkiii-interior`. Nhánh làm việc là `feature/thuni-mkiv-space-city`. Số mốc hoàn thành đo tiến độ công việc, không dùng để ước tính khả năng sinh tồn hoặc độ chân thực.

## Trạng thái S0–S16

- [x] [S0 · Kiểm kê và khóa phạm vi](ROADMAP.md#s0) — giữ ứng dụng, lưu mốc kiểm thử và hướng dẫn.
- [ ] [S1 · Trọng lực và kết cấu](ROADMAP.md#s1) — chưa bắt đầu, chưa lựa chọn giải pháp.
- [ ] [S2 · Quy hoạch](ROADMAP.md#s2) — sơ đồ, địa chỉ, diện tích và công suất theo quy mô.
- [ ] [S3 · Kiến trúc](ROADMAP.md#s3) — bộ chi tiết, bản sắc và kiểm tra nhận diện.
- [ ] [S4 · Trung tâm đô thị](ROADMAP.md#s4) — tuyến qua quảng trường, mối nối và chi phí tải.
- [ ] [S5 · Nhà ở](ROADMAP.md#s5) — sinh hoạt cá nhân, gia đình, tiếp cận và chỗ dự phòng.
- [ ] [S6 · Thiên nhiên](ROADMAP.md#s6) — công viên, chu kỳ sáng và nhu cầu dịch vụ.
- [ ] [S7 · Thương mại](ROADMAP.md#s7) — giao dịch, phục vụ, tiếp tế và thu hồi.
- [ ] [S8 · Dịch vụ thiết yếu](ROADMAP.md#s8) — lịch học, y tế, hành chính và chuyển tuyến.
- [ ] [S9 · Văn hóa và vận động](ROADMAP.md#s9) — không gian riêng theo hoạt động và sự kiện.
- [ ] [S10 · Giao thông](ROADMAP.md#s10) — đo từ cửa tới cửa và công bố phần còn chuyển nhanh.
- [ ] [S11 · Cư dân](ROADMAP.md#s11) — hồ sơ, hộ, lịch 24 giờ, lưu và khôi phục.
- [ ] [S12 · Phân phối](ROADMAP.md#s12) — nghề, ca trực, sổ giao dịch và dòng vật tư.
- [ ] [S13 · Hệ sinh thái](ROADMAP.md#s13) — đầu vào, công suất, sai số và số dư từng mạng.
- [ ] [S14 · Hành trình nhiều năm](ROADMAP.md#s14) — ma trận dân số × thời gian, lỗi và phục hồi.
- [ ] [S15 · Hình ảnh](ROADMAP.md#s15) — vật liệu, hoạt cảnh, phim và nhận diện công năng.
- [ ] [S16 · Nghiệm thu](ROADMAP.md#s16) — thiết bị thật, tối ưu, đóng gói và quay lui.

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
