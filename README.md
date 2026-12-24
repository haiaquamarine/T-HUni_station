# T-HUni Station

**[Tải trọn nhánh ZIP](https://github.com/haiaquamarine/T-HUni_station/archive/refs/heads/main.zip)** · [Bản ngoại tuyến và cách mở](offline/README.md)

Giải nén rồi mở `offline/THUni-Station.html` bằng Chrome hoặc Edge. Không cần cài Node.js để xem bản này. [Đến thành phố Mk.IV](https://github.com/haiaquamarine/T-HUni_station/tree/feature/thuni-mkiv-space-city/offline).

Mô hình web 3D tương tác của tàu định cư T-HUni Station. Phiên bản đầu tập trung vào ngoại thất, cụm động cơ và một sàn bảo trì có người làm mốc tỷ lệ. Kích thước thiết kế của thân tàu là 25 × 15 × 10 km.

## Chạy trên máy

Cần Node.js 20.19+ hoặc 22.12+ và trình duyệt hỗ trợ WebGL 2.

```sh
npm ci
npm run dev
```

Bản tĩnh dùng để triển khai được tạo bằng `npm run build` trong thư mục `dist/`.

## Điều khiển

- Kéo để xoay, cuộn hoặc chụm hai ngón để thu phóng.
- Chọn một góc đặt sẵn để xem phần mũi, đuôi, mặt dưới hoặc sàn bảo trì.
- Chọn **Người làm mốc** trên thân tàu, rồi cuộn, tách hai ngón hoặc bấm **+** để tiến dần đến người.
- Chọn **Cận khuôn mặt** để vào thẳng góc xem gần. Chọn **Từ tầm người ra toàn tàu** để theo dõi một hành trình camera.
- Khi khung 3D được lấy nét bằng phím Tab, dùng phím mũi tên để xoay và phím cộng/trừ để thu phóng.

## Mô hình và tài sản

- `src/hull.js` tạo vỏ tàu, lớp giáp và công trình theo mặt cong. Đơn vị của cảnh chính là kilômét và trục X dương chỉ về đuôi.
- `src/maintenance.js` tạo sàn bảo trì theo đơn vị mét. Bản quét khuôn mặt của **Lee Perry-Smith / Infinite Realities** được thu nhỏ và lắp vào mũ vũ trụ. Mẫu và bản đồ đi kèm lấy từ [Three.js examples](https://github.com/mrdoob/three.js/tree/dev/examples/models/gltf/LeePerrySmith), theo giấy phép [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Xem [ghi chú giấy phép gốc](public/assets/LeePerrySmith-LICENSE.txt).
- `src/main.js` điều khiển camera, các góc xem, ánh sáng và hiệu ứng ngoại thất.

## Chọn phiên bản T-HUni

Mỗi nhánh giữ mô hình riêng. Giải nén ZIP của phiên bản muốn xem, rồi vào thư mục **offline**. Bản có cả ngoại thất, nội thất và thành phố là **Mk.IV**.

| Nhánh | Trải nghiệm | Mở trên GitHub |
|---|---|---|
| [Mk.IV · Space City](https://github.com/haiaquamarine/T-HUni_station/tree/feature/thuni-mkiv-space-city) | S0–S16 · Thành phố, cư dân và hành trình 1–30 năm | [Tài liệu](https://github.com/haiaquamarine/T-HUni_station/blob/feature/thuni-mkiv-space-city/docs/space-city/HUONG_DAN_SU_DUNG.md) · [Tải ZIP](https://github.com/haiaquamarine/T-HUni_station/archive/refs/heads/feature/thuni-mkiv-space-city.zip) |
| [Mk.III · Interior](https://github.com/haiaquamarine/T-HUni_station/tree/feature/thuni-mkiii-interior) | I0–I12 · Atlas, hành lang, phòng và hệ thống tàu | [Tài liệu](https://github.com/haiaquamarine/T-HUni_station/blob/feature/thuni-mkiii-interior/docs/interior/RELEASE.md) · [Tải ZIP](https://github.com/haiaquamarine/T-HUni_station/archive/refs/heads/feature/thuni-mkiii-interior.zip) |
| [Mk.II · Cinematic](https://github.com/haiaquamarine/T-HUni_station/tree/feature/thuni-mkii-cinematic) | C0–C12 · Sân đỗ, ánh sáng, động cơ và phim | [Tài liệu](https://github.com/haiaquamarine/T-HUni_station/blob/feature/thuni-mkii-cinematic/docs/HUONG_DAN_SU_DUNG.md) · [Tải ZIP](https://github.com/haiaquamarine/T-HUni_station/archive/refs/heads/feature/thuni-mkii-cinematic.zip) |
| [Cinematic](https://github.com/haiaquamarine/T-HUni_station/tree/feature/thuni-cinematic) | Ngoại thất điện ảnh, khoang tiếp nhận và lực đẩy | [Tài liệu](https://github.com/haiaquamarine/T-HUni_station/blob/feature/thuni-cinematic/README.md) · [Tải ZIP](https://github.com/haiaquamarine/T-HUni_station/archive/refs/heads/feature/thuni-cinematic.zip) |
| [Station gốc](https://github.com/haiaquamarine/T-HUni_station/tree/main) | Ngoại thất, sàn bảo trì và tỷ lệ người | [Tài liệu](https://github.com/haiaquamarine/T-HUni_station/blob/main/README.md) · [Tải ZIP](https://github.com/haiaquamarine/T-HUni_station/archive/refs/heads/main.zip) |
