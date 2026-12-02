# T-HUni Station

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
