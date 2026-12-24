# 09 · T-HUni Mk.III — Hình ảnh và bàn giao I11–I12

[Khám phá 3D](WALK.md) · [Atlas 2D](IMPLEMENTATION.md) · [Vận hành Mk.II](../HUONG_DAN_SU_DUNG.md) · [Checklist](ROADMAP.md) · [Kết quả thử](REVIEW.md)

**Bản thử ngày 24/12/2026** trên `feature/thuni-mkiii-interior`. Mô hình dùng các khoang đại diện có tọa độ cục bộ. Một lần đổi ga hoặc đổi tầng có thể tải cả cảnh mới. Phim thử có các điểm cắt đúng chỗ đổi không gian. Bản phát hành cho phép khảo sát bố trí, ánh sáng và thao tác. Vẫn cần đo trên thiết bị đích trước khi đánh giá khả năng chạy thời gian thực.

## Chọn tệp

Giải nén `THUni-MkIII-I12.zip`. Dùng Chrome hoặc Edge hỗ trợ WebGL 2. Tệp HTML đã chứa mã và dữ liệu để mở trực tiếp. Nếu trình nhắn tin chỉ hiện mã, tải về rồi mở bằng trình duyệt.

| Tệp trong gói | Dùng khi | Bắt đầu |
|---|---|---|
| `THUni-MkIII-I12.html` | Muốn xem cả tàu, sân 07, phim Mk.II và nội thất | Bấm **Nội thất 3D**. Nhấn Esc để trở về ngoại thất |
| `THUni-Interior-3D.html` | Chỉ cần khảo sát khoang, tránh tải vỏ tàu | Mở tại F01. Chọn **← Atlas 2D** để xem đường, chọn **Khám phá 3D** để trở lại |
| `THUni-Interior-2D.html` | Thiếu WebGL hoặc máy chậm | Dùng bản đồ, ô tìm địa chỉ, thẻ tuyến và tình huống thử |
| `THUni-Interior-90s.mp4` | Xem trọn hành trình mà không cần dựng hình trực tiếp | Phát bằng trình đọc video. Tua tới giây 38 để xem khu ở, 55 để xem vườn |
| `assets/` | Xem mẫu vật liệu hoặc nhập mô hình vào công cụ khác | Chọn một GLB và bốn ảnh cùng mã. Đọc `manifest.json` để đặt lại máy quay |
| `checks/` và `licenses/` | Đối chiếu bản dựng và nguồn tài sản | So thông số, giấy phép và `SHA256SUMS.txt` trước khi chia sẻ |

## Ba bài thực hành

### 1. So đèn tại cùng một vị trí

1. Mở nội thất 3D tại `F01-L02-R01`. Bảng **Hình ảnh** ở dưới phần tuyến. Trên điện thoại cuộn xuống dưới khung nhìn.
2. Giữ nguyên camera, chọn **Vận hành**, bấm **Lưu PNG**. Đổi sang **Điện ảnh** rồi **Ca đêm** và lưu tiếp. Vận hành giữ bộ đèn ban đầu. Điện ảnh hạ ánh sáng nền và thêm sáng ấm từ bên phải. Ca đêm giảm sáng chung trong khi chữ, đèn báo và vạch dẫn vẫn sáng.
3. Bật **Ảnh xám**. Đọc chữ DỪNG, mã TH/07 rồi thử chu trình khóa trong [bài thứ nhất](WALK.md#hành-trình-1--từ-cửa-07-tới-phòng-r04). Quan sát chữ MỞ khi chuyển trạng thái. Bấm **Ảnh xám** lần nữa để trở về màu.
4. Tệp PNG lấy khung hình thực của canvas, bỏ bảng điều khiển và dấu ngắm. Tên chứa mã khu, chế độ sáng và đuôi `-gray` nếu có. Độ phân giải tùy màn hình. Chức năng chụp 4K của Mk.II vẫn riêng. Việc thay đèn, chụp hoặc cắt lớp không tiến thời gian hay đổi trạng thái cửa.

Thiết lập hình ảnh theo người xem khi đổi khu trong cùng phiên 3D. Rời 3D rồi mở lại sẽ trở về ánh sáng vận hành. Chọn **Định tâm** để chỉnh hướng. Khi bật giảm chuyển động trong hệ điều hành, tốc độ đi và độ nhạy xoay trong 3D còn 55%. Dùng **Dừng** để ngắt di chuyển.

### 2. Kiểm tra hướng ga và lối về

Chọn vai **Cư dân**, đến `K10-L02`. Tìm ký hiệu tam giác A. Đọc ga kế cận theo −X về mũi. Nhập `K04-L02` vào ô tuyến, nhấn **Đi →**, đi sáu chặng. Lập tuyến ngược về `K10-L02` theo +X. Đổi vai **Hàng G** để đối chiếu biểu tượng vuông ở tầng L00. Vai truy cập làm thay đổi các điểm có thể tới.

Chọn `H3P-L03-G13-R04`. Thử **Nhìn về hai lõi**, kéo để xoay, quan sát cả A và B. Dùng **Mặt cắt** để thấy bàn và khoảng trống giữa các cửa. Bấm **Tầm mắt** để đi tiếp. Nhìn thấy hai biển chỉ hướng chưa xác nhận cả hai lối đều an toàn trong sự cố.

### 3. So sánh vườn và phòng chỉ huy

Chọn **A1P · Vách quan sát**. Bên phải lối đi có một vách kính dọc giá cây, tay bám và vạch chỉ thị. Tiến gần rồi thử đi ngang qua. Camera sẽ dừng trước kính. Chọn **Kíp trực** rồi nhập `C01-L05-R01`. Hai hình người bên bàn biểu thị kíp vận hành. Lệnh **+ 15 phút** tiến thời gian mô phỏng. Sau 32 lần từ mốc 0, ca chuyển từ 01 sang 02. Màn hình phía trước là dữ liệu mô phỏng hoặc ảnh lưu khi mất tín hiệu. Thử vai **Khách** để kiểm tra giới hạn vào C01.

## Ảnh so và đường máy

Mỗi hàng lần lượt là F01, K10, K04, R04, A1P và C01. Các cột từ trái qua phải là vận hành, điện ảnh, ca đêm và điện ảnh chuyển xám. [Bảng thông số](evidence/release/manifest.json) lưu tọa độ mắt và đích theo mét, +Y hướng lên, FOV dọc theo độ, thời gian tàu và chỉ số khung bắt đầu từ 0. Lấy chỉ số chia 24 để có giây trong phim. Các đèn ở [stage.js](../../src/interior/walk/stage.js). Cảnh phim dùng lưới gọn, tắt bóng động và khử răng cưa đa mẫu, có tối góc nhẹ. Chụp trong viewer có thể khác do tỷ lệ khung và chất lượng thiết bị.

![Sáu điểm, ba kiểu sáng và ảnh xám](evidence/release/lighting.webp)

| Giây | Nội dung thực tế | Dấu hiệu để kiểm tra |
|---|---|---|
| 0–12 | Con thoi gốc Mk.II, bảng TH/07, sân cục bộ | Con thoi dài 60 m, cọc cao 1,75 m, hướng đèn chính quy đổi từ Mk.II. Cửa khoang lớn giữ kín |
| 12–25 | Cắt tới F01, qua khóa A | Cửa ngoài, cách ly, cửa trong. Hai cửa không mở cùng lúc |
| 25–38 | K10, sơ đồ, K04 | Hành khách đi về −X, tuyến G tách riêng. Sơ đồ biểu diễn thứ tự ga |
| 38–55 | H3P, tầng 03, G13 và R04 | Giảm tốc ở ngưỡng, vào ô ngủ rồi nhìn sang đai giữ |
| 55–68 | Cắt theo mã K06 sang A1P | Vách kỹ thuật, nhãn 02 và hàng cây sau kính |
| 68–82 | C01 do kíp trực quan sát | Cắt từ giây tàu 28.799 sang 28.800. Hình người đổi màu đại diện, không có hoạt cảnh bàn giao chi tiết |
| 82–90 | Sơ đồ toàn tuyến và toàn cảnh | Mũi ở trái. Năm giây cuối giữ [ảnh chuẩn Mk.II](../reference/c10/overview.png) |

![Khung đầu và cuối từng đoạn](evidence/release/cuts.webp)

Phim là tệp riêng, 960 × 540, 24 khung/giây, 2.160 khung, không âm thanh. [Đường máy nội thất](../../src/interior/film/track.js) không ghi vào chín cảnh hay 5.520 khung của phim Mk.II. Điểm thời gian trong bảng là thời lượng dựng. Không dùng để suy ra tốc độ tàu hay thời gian đi bộ.

## Dựng lại từ mã nguồn

Từ gốc kho mã, dùng Node 20.19+ hoặc 22.12+, Chromium hỗ trợ WebGL 2, FFmpeg với libx264 và ffprobe, Python 3. Nếu đã cài Chromium phù hợp, đặt `CHROMIUM_PATH` theo [hướng dẫn kiểm thử](../TESTING.md) và bỏ bước tải trình duyệt.

```sh
npm ci
npx playwright-core install chromium
npm run audit:interior
npm run check
npm run offline
npm run test:offline
npm run test:interior
npm run test:walk
npm run test:release
npm run benchmark:interior
npm run interior:proof
npm run interior:assets
npm run interior:film
node scripts/interior/verify.js
python3 scripts/interior/package.py
```

- `npm run build` tạo trang Mk.II, `/interior.html` và `/interior-3d.html`. `npm run preview` phục vụ bản dựng. `npm run interior` chỉ tạo hai HTML nội thất.
- `interior:proof` ghi ba ảnh cho mỗi đoạn trong `artifacts/interior/i11/proofs/`. Kiểm tra trước khi dựng dài. `interior:assets` ghi sáu GLB kèm 24 JPEG vào `i11/assets/`, thử nhập lại bằng Three.js. Các mô hình dùng `EXT_mesh_gpu_instancing` và `_COLOR_0`. Trình nhập thiếu hỗ trợ có thể mất màu hoặc mất các chi tiết lặp. Dùng ảnh so để kiểm tra. Mô hình tĩnh không kèm bộ điều khiển, trạng thái hay bộ đèn.
- `interior:film` ghi từng khung trong `i11/frames/`, ghép MP4, kiểm tra số khung giải mã rồi ghi `video.json`. Dự trù vài trăm MB cho khung trung gian. Có thể dựng lại một khu bằng `npm run interior:film -- --shot=C01-L05-R01` rồi chạy `npm run interior:film -- --encode` khi đủ khung. Khi thay đổi thời lượng hoặc thứ tự cảnh, dựng lại toàn bộ.
- Lệnh đóng gói lấy đúng các tệp mới sinh và giấy phép, kiểm tra GLB rồi đọc lại ZIP. Đầu ra nằm trong `artifacts/interior/i12/`. Tệp xuất lớn được giữ ngoài Git. Quy trình [C12](../PRODUCTION.md) vẫn độc lập. Không chuyển ngầm GLB nội thất thành cảnh Blender hoặc EXR của Mk.II.

## Khi gặp sự cố

| Hiện tượng | Cách xử lý |
|---|---|
| 3D chậm, đặc biệt ở khu cây | Mở HTML 3D riêng, thu nhỏ cửa sổ hoặc chọn mức tiết kiệm tại Mk.II trước khi mở 3D. Với máy thiếu WebGL 2, mở HTML 2D |
| Thiếu vùng hoặc không có quyền | Kiểm tra mã, vai và trạng thái cô lập. Gõ sai địa chỉ vẫn giữ cảnh hiện tại |
| Mất WebGL | Bản đồ được mở lại. Chọn **Khám phá 3D** khi thiết bị sẵn sàng. Nếu lỗi lặp lại, đóng các thẻ 3D khác, tải lại hoặc dùng bản 2D |
| Thiếu mô-đun 3D trên web | Tiếp tục với atlas. Triển khai lại cả thư mục `dist` cùng phiên bản rồi tải lại. Nếu thiếu cả atlas, dùng nút trở về Mk.II |
| Không bấm được lệnh vận hành | Thoát mặt cắt, kiểm tra trạng thái tạm ngưng và phim Mk.II. Hoàn tất hoặc thoát phim trước khi thay đổi lượt |
| Cần quay về phiên bản trước | Mở trang chính với `?interior=0` để ẩn nút nội thất. Muốn dùng đúng mã trước I11, chạy lệnh bên dưới từ kho đã có commit này |

```sh
git worktree add --detach ../thuni-i10 3487430a5070c59661fddf42cd0cf2891aa8efa0
cd ../thuni-i10
npm ci
npm run build
npm run preview
```

Thư mục mới không đổi lịch sử nhánh đang làm việc. Tải lại trang sẽ mất lượt mô phỏng trong bộ nhớ. Xem [nhật ký nghiệm thu](REVIEW.md) để biết phần còn chờ xác minh.
