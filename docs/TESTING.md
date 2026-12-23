# Kiểm thử Mk.II và tái tạo mốc C0

[Ảnh và đặc tả](DESIGN_SPEC.md) · [Kết quả](PROGRESS.md) · [Giới hạn](TECHNICAL_LIMITATIONS.md)

## Chạy từ bản sao sạch

Dùng Node 20.19+ hoặc 22.12+, npm và trình duyệt Chromium hỗ trợ WebGL 2. Các công cụ kiểm thử nằm trong devDependencies. Từ thư mục gốc chạy

```sh
npm ci
npx playwright-core install chromium
npm run check
npm run benchmark
```

Nếu đã có trình duyệt, có thể bỏ bước tải Chromium và đặt `CHROMIUM_PATH` trỏ đến tệp thực thi tương ứng. Ví dụ với PowerShell trên Windows

```powershell
$env:CHROMIUM_PATH = "C:\Program Files\Google\Chrome\Application\chrome.exe"
npm run check
npm run benchmark
```

Trên Linux hoặc macOS, dùng `export CHROMIUM_PATH=/duong/dan/toi/chromium`. Biến chỉ áp dụng cho tiến trình thử nghiệm. Playwright chạy không giao diện với tùy chọn cho phép SwiftShader nếu thiếu GPU. Chỉ dùng cấu hình này với bản build tin cậy. Ứng dụng thông thường vẫn chạy bằng `npm run dev`.

## Lệnh riêng và kết quả

| Lệnh | Nội dung | Đầu ra |
|---|---|---|
| `npm test` | 20 phép thử gồm hình học, thư viện, động cơ, quy trình bến, đường camera và mức chi tiết. Chạy được khi không có trình duyệt. | Kết quả Node trên terminal |
| `npm run build` | Đóng gói bằng Vite | `dist/` |
| `npm run test:visual` | Xuất lại 9 ảnh, so với mốc C10 bằng pngjs, báo lỗi nếu có góc trượt | `artifacts/visual/*.png`, `results.json` |
| `npm run test:ui` | Trình xem 1200 × 800 và màn hình cảm ứng giả lập 390 × 844 | Kết quả trên terminal |
| `npm run check` | Chạy liên tiếp 4 lệnh trên, dừng ở lỗi đầu tiên | Kiểm tra bản hiện tại |
| `npm run benchmark` | Đo khi bật Bay quanh tàu ở 2 kích thước canvas | `artifacts/benchmark.json` |
| `npm run capture` | Chụp 9 ảnh mới riêng, không so và không cập nhật bộ chuẩn | `artifacts/candidate/` |

Các lệnh trình duyệt chạy bản tĩnh đã build gần nhất. Khi chạy riêng, build lại trước. Công cụ tự mở Vite preview trên 127.0.0.1, mặc định cổng 4183, rồi đóng máy chủ khi xong. Nếu không nạp được khuôn mặt, kiểm tra các tệp dưới `public/assets`, trạng thái WebGL 2 và console trước khi so ảnh. Không đưa thư mục `artifacts/` vào Git.

## C11–C12

Sau `npm run check`, chạy thêm các lệnh dưới đây ở thư mục gốc. Biến môi trường trong ví dụ dùng cú pháp shell Linux. Xem [quy trình dựng, thông số và giấy phép](PRODUCTION.md) trước khi xuất GLB và dùng Blender.

```sh
QUALITY=auto RENDER_DIR=artifacts/c11/visual npm run test:visual
node tests/visual/reverse.js
npm run offline
npm run test:offline
npm run film:export
npm run film:render
```

- Bộ mặc định so ảnh ở **Đầy đủ · C10**, còn kiểm thử UI dùng chế độ tự động mặc định. Lệnh đầu so thêm tự động trên cùng 9 PNG và cùng ngưỡng. Lệnh thứ hai tua cảnh 8 tại 10 mốc theo hai chiều, so nhãn LOD và ảnh cùng khung. Xem `artifacts/c11/reverse/results.json`. So với mốc C10, tỷ lệ pixel lệch trên 12 mức màu phải dưới hoặc bằng 0,5% và MAE tối đa 0,5. So hai chiều trên cùng máy yêu cầu RGB trùng tuyệt đối.
- Mở HTML bằng đường dẫn tệp khi Chromium ngoại tuyến. Kiểm tra bốn chế độ chi tiết, góc mặt và hành trình về toàn cảnh, lỗi trang và mọi yêu cầu HTTP. Xem kết quả riêng của [bộ kiểm tra bản nhập](reference/c12/verified.json) và [định dạng đầu ra](reference/c12/media.json).
- Nếu chỉ thay đổi khâu dựng, có thể chạy lại `npm run film:render -- check` hoặc `npm run film:render -- verify` sau khi tạo đủ đầu vào. Cần toàn bộ thư mục sinh bởi quy trình, gồm ảnh kiểm tra và nhật ký.

### Đo C11 trên cùng máy

Tạo hai bản build từ [C10](https://github.com/haiaquamarine/T-HUni_station/commit/836eaa7c224f0b5f19bb83fa07bdde33d3b7f741) và [C11](https://github.com/haiaquamarine/T-HUni_station/commit/2dd5fb19d5702ac5f09c7f2b190c16c36b3e34a8) ở hai thư mục riêng bằng `npm ci` và `npm run build` trong mỗi bản. Giữ cố định Chromium, chế độ nguồn, độ phân giải, ánh sáng và nhiệt độ. Tắt các tải khác. Dùng cùng bộ đo ở nhánh hiện tại với đường dẫn thực tế đến từng dist.

```sh
VIEWER_DIST=../c10/dist PROFILE=artifacts/c11/before.json npm run profile
VIEWER_DIST=../c11/dist PROFILE=artifacts/c11/after.json npm run profile
```

Mỗi cấu hình mở ba trang mới lần lượt ở 640 × 360, DPR 1. Mỗi trang đo khi đứng yên, bay vòng và phát từ giây 155, mỗi trạng thái bỏ hai nhịp đầu và đo ít nhất 30 giây. Sau trang thứ ba, chạy 10 vòng sàn ↔ toàn cảnh. Dữ liệu có thời gian đến khi nút mặt sẵn sàng, JS heap, số texture WebGL còn cấp phát, số lệnh vẽ, tam giác, thời gian callback, GPU khi có bộ đếm, FPS và p95. Khi đứng yên không có lệnh vẽ thì p95 để trống. Không suy ra VRAM từ JS heap. Xem [số đo và sai số](PROGRESS.md).

## C1–C10

- `node scripts/audit-flight.js` tạo `artifacts/flight.json`. So với [báo cáo đã lưu](reference/c10/flight.json). Dò giao của đoạn nối hai vị trí liên tiếp với tam giác hai mặt của ngoại thất tĩnh. Bỏ qua điểm cắt giữa cảnh và kiểm tra riêng khoảng cách tâm con thoi. Script báo lỗi nếu cắt lưới hoặc cách tâm dưới 35 m, hoặc khi một trong 120 tia song song ngay ngoài miệng vòi gặp ngoại thất trong 6 km. Không tính bề rộng camera, đồ rời, người và sàn cận cảnh.
- Sau build, `node tests/visual/film.js` xuất 27 PNG 640 × 360 ở đầu, giữa và khung cuối trước lần cắt của mỗi cảnh. Xem `artifacts/storyboard` theo tên tăng dần. Có thể đặt `SCENES=5,6,8` để chụp lại riêng các cảnh sát sân. Kiểm tra lại sàn và mặt, đường chân trời, trục nhìn, khoảng cắt và màu. `node tests/visual/rigs.js` lưu 8 đèn, bản xám, bản nhẹ, ảnh nét, ảnh tích lũy và ảnh phục hồi trong `artifacts/lighting`.
- `npm run test:visual -- --c0` so với mốc lịch sử và sẽ trả mã lỗi trên ngoại thất mới. [Chênh lệch C0 → C10](reference/c10/change-from-c0.json) ghi các trường pass theo ngưỡng cũ. Tất cả góc thay đổi ánh sáng. Top và side thay đường bao, overview và bow đổi kiến trúc, stern đổi hốc và vật liệu vòi, underside đổi dải giáp, flank thêm hoạt động, deck và face đổi nền, đèn và vị trí theo tâm khoang. Bộ C0 được giữ nguyên.
- `npm run test:ui` kiểm tra thêm cô lập cụm, thiếu điện, ngắt nhiệt, chọn trạng thái sân, chế độ máy yếu và vỏ xám, bước từng khung, tỷ lệ 2,39, ẩn/hiện, dừng và ngắt phim. Thử thủ công cả 21:9 và màn hình dọc, giữ thanh công suất ở 42% khi kiểm tra mốc. Trên máy dựng bằng CPU nên chạy từng lệnh riêng để tránh tranh chấp tài nguyên.

## Tái tạo ảnh từ đúng bản nguồn

Để không lấy nhầm bản sau khi sửa làm chuẩn, có thể dựng commit gốc trong một worktree riêng. Các lệnh sau giả định đường dẫn mới chưa tồn tại và terminal đang ở thư mục gốc dự án C0 đã cài devDependencies.

```sh
git worktree add --detach ../thuni-source-88a5eae 88a5eae76fa5d774488e177d09a0ba9d2a03f70f
npm --prefix ../thuni-source-88a5eae ci
npm --prefix ../thuni-source-88a5eae run build
VIEWER_DIST=../thuni-source-88a5eae/dist npm run capture
```

Trong PowerShell, thay dòng cuối bằng `$env:VIEWER_DIST = "../thuni-source-88a5eae/dist"`, chạy `npm run capture`, rồi `Remove-Item Env:VIEWER_DIST`. Bỏ biến này trước khi đo bản hiện tại. Dùng `git diff --no-index` cho từng ảnh nếu cần kiểm tra khớp tệp. Hai ảnh nén khác nhau vẫn có thể chứa các giá trị pixel giống nhau.

## Tiêu chí so sánh

- Ảnh được lấy bằng nút PNG sau khi chọn đúng góc và đợi hai nhịp khung hình. Chế độ giảm chuyển động loại bỏ sai lệch do nội suy. Kích thước cố định 960 × 540 và lực đẩy mặc định 42%. Mỗi góc dùng cùng tỷ lệ khung, thứ tự và điểm đích của [cameras.json](reference/c1/cameras.json).
- Trên từng pixel, tính chênh lệch tuyệt đối lớn nhất trong ba kênh RGB. Đếm pixel nếu chênh lệch lớn hơn 12 trên thang 255. Đạt khi tỷ lệ này không quá 0,5% **và** sai số tuyệt đối trung bình của tất cả kênh RGB không quá 0,5 trên thang 255. Không so alpha vì trình xem xuất nền đặc. Đây là ngưỡng do dự án chọn cho C0.
- Các ảnh trượt vẫn được giữ để xem bằng mắt. Trước khi kết luận, kiểm tra trình duyệt, GPU, DPR, độ phân giải, trạng thái tải, lực đẩy và nguồn build. Không tự nới ngưỡng để cho qua. Một thay đổi nhỏ có thể khuất trong tỷ lệ toàn ảnh nên vẫn kiểm tra riêng khu vực vừa sửa.
- Bài kiểm thử hình học dùng SHA-256 làm dấu kiểm tra các mảng đỉnh, pháp tuyến, UV, chỉ số và ma trận bản thể theo thứ tự duyệt. Nó nhạy với cách sắp xếp bộ đệm. Nếu khác, đối chiếu hộp bao, kiểm tra API và mảng đã đổi. Không suy ra lỗi mỹ thuật chỉ từ dấu kiểm tra.
- Ở giai đoạn thay đổi có chủ đích như C1, chạy kiểm tra trên mốc cũ trước, ghi các khác biệt có lý do theo góc. Tách phép thử bảo toàn mốc cũ khỏi ngưỡng nghiệm thu mới, lưu ảnh và số liệu mới dưới thư mục giai đoạn riêng. Vẫn giữ kiểm tra hình học hợp lệ, zoom, đối xứng phần thân và các chức năng cũ. Không ghi đè dữ liệu C0.

## Đo hiệu năng

Chạy riêng sau khi đóng tải khác. Đặt `SAMPLES` là số nguyên từ 10 trở lên, mặc định 20. Cùng một trang chạy lần lượt ở 960 × 540 và 390 × 844, ép canvas đầy khung và DPR 1, bật bay vòng, bỏ 5 nhịp khởi động rồi đo khoảng giữa các callback requestAnimationFrame. FPS bằng số khoảng chia thời gian thực tính bằng giây. P95 lấy mẫu thứ ceil(0,95 × N) trong dãy đã sắp xếp. Bộ nhớ JS là giá trị tức thời nếu trình duyệt cung cấp. Kết quả phụ thuộc thiết bị, nhiệt độ, trình duyệt và cách lập lịch. Phép đo đứng yên không đại diện cho lúc bay vì viewer chỉ vẽ lại khi cần.

## Kiểm tra thủ công bổ sung

| Tình huống | Thao tác | Dấu hiệu đạt |
|---|---|---|
| Liên tục về tỷ lệ | Từ toàn cảnh chọn mốc, cuộn chậm vào sàn rồi ra xa | Không nhảy điểm nhìn, đổi đơn vị m/km đúng |
| Cảm ứng trên máy thật | Xoay, chụm, đổi hướng màn hình, chọn góc đuôi | Không tràn khung, vẫn bấm được nút |
| Thiếu tài sản | Chặn riêng bản quét khuôn mặt trong môi trường thử | Ngoại thất còn dùng được, nút mặt tắt, hành trình bắt đầu tại sàn |
| Mất ngữ cảnh đồ họa | Dùng môi trường thử hỗ trợ mô phỏng mất và phục hồi WebGL | Trạng thái chờ hiện đúng, bóng và khung nhìn trở lại |
| Chụp sau thay đổi | Đổi góc, lực đẩy, phóng to rồi lưu | PNG đúng trạng thái, không có nút giao diện |
