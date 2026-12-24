# T-HUni Station · Mk.IV Space City

**[Tải trọn nhánh ZIP](https://github.com/haiaquamarine/T-HUni_station/archive/refs/heads/feature/thuni-mkiv-space-city.zip)** · [Bản ngoại tuyến và cách mở](offline/README.md)

Giải nén rồi mở `offline/THUni-MkIV-S16.html` bằng Chrome hoặc Edge. Không cần cài Node.js để xem bản này.

**[Hướng dẫn sử dụng Mk.IV](docs/space-city/HUONG_DAN_SU_DUNG.md)** · **[Hướng dẫn S0–S16](docs/space-city/ROADMAP.md)** · [Phạm vi và bài thử 5 phút](docs/space-city/README.md) · [Đánh giá Mk.III](docs/space-city/BASELINE.md) · [Checklist và kiểm thử](docs/space-city/PROGRESS.md)

Nhánh `feature/thuni-mkiv-space-city` bắt đầu từ [Mk.III I12](https://github.com/haiaquamarine/T-HUni_station/commit/e5c4028dcf4c36b8105474d1c6ab03fa9002bd0e). **Đã có nguyên mẫu S1–S16.** Chạy `npm run dev` rồi mở `/voyage.html` để đi trong thành phố, thử hành trình 1–30 năm và xem phim 18 giây. [Hướng dẫn S16](docs/space-city/S16.md) · [Kết quả và giới hạn](docs/space-city/PROGRESS.md#s16). Trang `/city.html` vẫn mở phố S12 và trang chính giữ Mk.II–III. Chưa xác nhận tự chủ hoặc hiệu năng trên thiết bị thật.

![Thiên Hà · Quảng trường H3P](docs/space-city/evidence/city.webp)

## Mk.II · Cinematic

**[Hướng dẫn sử dụng T-HUni Mk.II Cinematic](docs/HUONG_DAN_SU_DUNG.md)** · 13 bài thực hành từ điều khiển tàu, vận hành sân đỗ và thử sự cố động cơ đến chụp ảnh 4K và xuất phim bằng Blender.

**Đã triển khai C0–C12, còn chờ nghiệm thu hiệu năng trên thiết bị thật.** Xem [cách dùng Mk.II](docs/MKII.md) để thử tám chế độ sáng, mô phỏng động cơ, sân đỗ và chín cảnh phim. [Các giới hạn nghiệm thu](docs/TECHNICAL_LIMITATIONS.md) được theo dõi riêng. [Hướng dẫn C11–C12](docs/PRODUCTION.md) giải thích bốn lựa chọn chi tiết, cách tạo HTML chạy ngoại tuyến, xuất GLB, mở Blender và dựng ảnh hoặc phim. Xem [ảnh Cycles UHD](docs/reference/c12/THUni-4K.webp) và [phim thử 3 giây](docs/reference/c12/preview.mp4).

[Hướng dẫn C0–C12](docs/CINEMATIC_ROADMAP.md) · [Checklist và kết quả](docs/PROGRESS.md) · [9 góc Mk.II](docs/reference/c10) · [Mốc gốc C0](docs/DESIGN_SPEC.md) · [Chạy kiểm thử](docs/TESTING.md) · [Giới hạn](docs/TECHNICAL_LIMITATIONS.md)

Tàu định cư liên sao 3D tương tác, dựng bằng Three.js. Bốn khung bên dưới được xuất từ cùng một mô hình WebGL bằng các góc **Nhìn từ trên**, **Nhìn ngang**, **Toàn cảnh** và **Nhìn từ dưới**.

![T-HUni với mũi thuôn, vòm chỉ huy phía trước, khoang hàng bên hông và các động cơ ở đuôi](docs/reference/c10/views.webp)

## Mk.III · Khám phá nội thất 3D và atlas 2D

**[Đọc hồ sơ nội thất I0](docs/interior/README.md)** · [Mặt bằng khu ở](docs/interior/DECK.svg) · [Bảng vị trí](docs/interior/LOCATIONS.csv) · [Lộ trình I0–I12](docs/interior/ROADMAP.md) · [Các vấn đề cần xác nhận](docs/interior/REVIEW.md)

Chọn **Nội thất 2D** trong Mk.II để mở 66 địa điểm, xem mặt bằng, tìm đường và thử 10 sự cố. [Hướng dẫn thực hành I1–I10](docs/interior/IMPLEMENTATION.md) có ví dụ tìm phòng `H3P-L03-G13-R04`. Dùng `npm run interior` để tạo bản độc lập `artifacts/interior/THUni-Interior-2D.html` không cần WebGL. Bấm **Nội thất 3D** để bắt đầu tại khóa A của F01. [Thử nghiệm 3D I4–I10](docs/interior/WALK.md) mô tả tuyến mẫu, cách điều khiển và giới hạn của từng cảnh. Lệnh trên cũng tạo `artifacts/interior/THUni-Interior-3D.html` để dùng 3D cùng atlas mà không tải ngoại thất.

**[I11–I12 · Hình ảnh, phim thử và bản ngoại tuyến](docs/interior/RELEASE.md)**. So ba kiểu sáng, bật ảnh xám, xuất PNG hoặc tạo sáu mô hình GLB. Phim nội thất dài 90 giây có đường máy riêng. Xem [ảnh so](docs/interior/evidence/release/lighting.webp) và [biên bản kiểm thử](docs/interior/REVIEW.md) trước khi đánh giá hiệu năng.

![Khoang tiếp nhận F01](docs/interior/evidence/walk/F01.jpg)

## Chạy trên máy

Cần Node.js 20.19+ hoặc 22.12+ và trình duyệt hỗ trợ WebGL 2. Để chạy bản này trong một thư mục mới, dùng các lệnh sau.

```sh
git clone --branch feature/thuni-mkiv-space-city https://github.com/haiaquamarine/T-HUni_station.git
cd T-HUni_station
npm ci
npm run dev
```

Mở địa chỉ Vite in trong terminal. Mặc định là [localhost:5173](http://localhost:5173). Nếu môi trường giới hạn việc liệt kê giao diện mạng, dùng `npm run dev -- --host 127.0.0.1`.

Chạy `npm run offline` để tạo `artifacts/c12/THUni-Offline.html`. Mở trực tiếp tệp này bằng trình duyệt WebGL 2. Trong **Chi tiết mô hình**, chọn **Tự động** khi khám phá hoặc **Đầy đủ · C10** khi cần hình học gốc.

## Khám phá mô hình

1. Chọn **Bay quanh tàu** để camera tự xoay từ góc toàn cảnh. Kéo để điều khiển thủ công. Cuộn, chụm hai ngón hoặc bấm **+** và **−** để đổi khoảng cách. Khi khung 3D có tiêu điểm, có thể dùng phím mũi tên và phím cộng, trừ.
2. Chọn **Mũi & chỉ huy** để xem các tầng quan sát và dàn ăng-ten. Chọn **Nhìn từ trên** để thấy cách bố trí vòm, dãy tản nhiệt và khoang hàng. Góc này hơi nghiêng để thấy cả chiều sâu.
3. Chọn **Đuôi & động cơ**, kéo **Lực đẩy** từ 0% tới 100%. So sánh ánh sáng ở 24 vòi phụt và độ tăng vận tốc dự kiến sau một giờ. Góc **Nhìn từ dưới** cho thấy cả cửa ghép nối ở trục đuôi.
4. Chọn **Khoang tiếp nhận** để thấy hai cánh cửa kín ở cuối sân đỗ, đường dẫn hướng và các kiện hàng. Chọn **Hiện mốc người trên tàu**, bấm mốc rồi cuộn vào gần. **Tầm người** và **Cận khuôn mặt** đưa camera thẳng tới sàn bảo trì.
5. Bấm **Từ tầm người ra toàn tàu** để đi từ phi hành gia qua sàn bảo trì và khoang tiếp nhận ra toàn cảnh. Khi hệ điều hành bật giảm chuyển động, nút này chuyển trực tiếp giữa sàn và toàn cảnh.
6. Biểu tượng máy ảnh lưu góc hiện tại thành PNG, không kèm giao diện. Kích thước ảnh phụ thuộc vào khung hiển thị và mật độ điểm ảnh. Mở toàn màn hình trước khi lưu để chụp khung lớn hơn.

## Tỷ lệ và kết cấu

Kích thước bao ngoài xấp xỉ **25 × 15 × 7,5 km** theo thứ tự dài, rộng, cao. Bản này giữ chiều dài và chiều rộng danh nghĩa của thiết kế đầu. Phần lưng và cột ăng-ten đã hạ thấp so với chiều cao 10 km ban đầu để phù hợp đường nét ảnh tham chiếu. Người trên sàn bảo trì cao khoảng 1,8 m. Con số ở góc dưới là khoảng cách từ camera tới tâm quan sát.

- Mũi thuôn, vai đuôi nở rộng và đáy nông. Các dải giáp ôm theo tiết diện, ngăn cách bằng rãnh kỹ thuật. Mỗi điểm sáng nhỏ đại diện cho một nhóm cửa sổ hoặc đèn dẫn hướng.
- Vòm quan sát có đế chịu lực, tầng kính, vành che và gân mái. Các dãy tản nhiệt đặt dọc hai vai. Sân tiếp nhận lộ thiên nằm ngoài cửa kín của khoang hàng.
- Tám cụm động cơ bố trí đối xứng, mỗi cụm ba vòi. Ánh sáng biểu diễn trạng thái hoạt động. Camera theo hệ quy chiếu của tàu.

## Giới hạn mô phỏng

Mô hình ý tưởng này minh họa ngoại thất và lực đẩy dọc trục. Chưa kiểm chứng khả năng chế tạo, độ bền kết cấu, cân bằng mô-men, công suất nguồn, tản nhiệt hay khả năng duy trì sự sống.

Phép tính giả định khối lượng không đổi **10¹⁴ kg**, lực đẩy tối đa **10 MN mỗi vòi**, các cụm nghiêng sang hai phía một góc **arctan(0,08) ≈ 4,57°**. Các thành phần ngang triệt tiêu theo từng cặp. Khi giữ tỷ lệ lực đẩy `p` trong khoảng 0 đến 1 suốt thời gian `t` giây, bỏ qua lực ngoài, độ tăng vận tốc là

```text
Δv = 24 × 10⁷ × p × cos(4,57°) × t / 10¹⁴  (m/s)
```

Ở 100% trong một giờ, Δv xấp xỉ **8,61 mm/s**. Ở 0%, tàu trôi theo quán tính. Thanh trượt không đặt vận tốc của tàu về 0. Khối lượng và lực đẩy là giả định minh họa, không suy ra được từ ảnh.

## Phát triển và kiểm thử

- `npm test` kiểm tra đối xứng, hướng pháp tuyến, hướng tiếp cận sân đỗ, kích thước bao, các biến đổi hình học, 24 nguồn sáng động cơ và phép tính lực đẩy. Bài kiểm thử Node.js bỏ qua thao tác vẽ texture trên canvas.
- `npm run build` tạo bản tĩnh trong `dist/`. Dùng `npm run preview` để xem thử. Sau khi cài Chromium theo [hướng dẫn](docs/TESTING.md), dùng `npm run check` để kiểm tra cả build, hình ảnh và thao tác. Khi kiểm tra hình ảnh, đối chiếu bốn góc đầu trang, thử xuất PNG và kiểm tra hành trình camera ở cả màn hình dọc và ngang.
- `src/hull.js` tạo thân, giáp, bóng tiếp xúc và cụm động cơ theo đơn vị km. Trục X dương hướng về đuôi. Các bộ phận lặp được gom bằng InstancedMesh.
- `src/shipyards.js` dựng vòm, bộ tản nhiệt, khoang hàng và sân tiếp nhận. `src/propulsion.js` chứa các giả định động lực học theo hệ SI.
- `src/main.js` điều phối trình xem và xuất ảnh. C0 tách ánh sáng sang `src/lighting/exterior.js`, camera sang `src/cinematic/presets.js`, vật liệu sang `src/materials/steel.js` và bộ sinh số sang `src/core/random.js`. Khi khung nhìn đứng yên, ứng dụng ngừng vẽ lại cảnh 3D. GPU yếu có thể mất thêm thời gian dựng vật liệu và bóng ở lần đầu.
- `src/maintenance.js` dựng sàn theo mét. Bản quét khuôn mặt của **Lee Perry-Smith / Infinite Realities** được thu nhỏ và lắp vào mũ vũ trụ. Mẫu và bản đồ đi kèm lấy từ [Three.js examples](https://github.com/mrdoob/three.js/tree/dev/examples/models/gltf/LeePerrySmith), theo giấy phép [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Xem [ghi chú giấy phép gốc](public/assets/LeePerrySmith-LICENSE.txt).

## Chọn phiên bản T-HUni

Mỗi nhánh giữ mô hình riêng. Giải nén ZIP của phiên bản muốn xem, rồi vào thư mục **offline**. Bản có cả ngoại thất, nội thất và thành phố là **Mk.IV**.

| Nhánh | Trải nghiệm | Mở trên GitHub |
|---|---|---|
| [Mk.IV · Space City](https://github.com/haiaquamarine/T-HUni_station/tree/feature/thuni-mkiv-space-city) | S0–S16 · Thành phố, cư dân và hành trình 1–30 năm | [Tài liệu](https://github.com/haiaquamarine/T-HUni_station/blob/feature/thuni-mkiv-space-city/docs/space-city/HUONG_DAN_SU_DUNG.md) · [Tải ZIP](https://github.com/haiaquamarine/T-HUni_station/archive/refs/heads/feature/thuni-mkiv-space-city.zip) |
| [Mk.III · Interior](https://github.com/haiaquamarine/T-HUni_station/tree/feature/thuni-mkiii-interior) | I0–I12 · Atlas, hành lang, phòng và hệ thống tàu | [Tài liệu](https://github.com/haiaquamarine/T-HUni_station/blob/feature/thuni-mkiii-interior/docs/interior/RELEASE.md) · [Tải ZIP](https://github.com/haiaquamarine/T-HUni_station/archive/refs/heads/feature/thuni-mkiii-interior.zip) |
| [Mk.II · Cinematic](https://github.com/haiaquamarine/T-HUni_station/tree/feature/thuni-mkii-cinematic) | C0–C12 · Sân đỗ, ánh sáng, động cơ và phim | [Tài liệu](https://github.com/haiaquamarine/T-HUni_station/blob/feature/thuni-mkii-cinematic/docs/HUONG_DAN_SU_DUNG.md) · [Tải ZIP](https://github.com/haiaquamarine/T-HUni_station/archive/refs/heads/feature/thuni-mkii-cinematic.zip) |
| [Cinematic](https://github.com/haiaquamarine/T-HUni_station/tree/feature/thuni-cinematic) | Ngoại thất điện ảnh, khoang tiếp nhận và lực đẩy | [Tài liệu](https://github.com/haiaquamarine/T-HUni_station/blob/feature/thuni-cinematic/README.md) · [Tải ZIP](https://github.com/haiaquamarine/T-HUni_station/archive/refs/heads/feature/thuni-cinematic.zip) |
| [Station gốc](https://github.com/haiaquamarine/T-HUni_station/tree/main) | Ngoại thất, sàn bảo trì và tỷ lệ người | [Tài liệu](https://github.com/haiaquamarine/T-HUni_station/blob/main/README.md) · [Tải ZIP](https://github.com/haiaquamarine/T-HUni_station/archive/refs/heads/main.zip) |
