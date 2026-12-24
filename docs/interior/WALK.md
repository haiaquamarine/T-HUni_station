# 08 · Thử nội thất 3D I4–I10

[Atlas 2D](IMPLEMENTATION.md) · [Tiến độ](ROADMAP.md) · [Vấn đề mở](REVIEW.md) · [Số đo trình duyệt](evidence/walk/metrics.json)

Ngày 24/12/2026, nhánh `feature/thuni-mkiii-interior`, đầu vào [ac88659](https://github.com/haiaquamarine/T-HUni_station/commit/ac886590fd8cce87f42481463db846f1a1749c4c). Phiên bản này dùng các cảnh 3D theo mô-đun để thử bố trí, di chuyển và luồng vận hành. Xem [bản bàn giao I11–I12](RELEASE.md) để dùng ánh sáng, ảnh xám, PNG và phim thử.

![Điểm tiếp nhận F01](evidence/walk/F01.jpg)

## Chọn cách mở

- **Trong Mk.II**, bấm **Nội thất 3D** ở đầu bảng bên phải để đến cửa 07. Esc đóng nội thất và trả lại trình xem. **← Atlas 2D** đưa bạn về mặt bằng đang xem. Bấm **← Ngoại thất** để quay ra. URL có `?interior=0` sẽ ẩn cả hai lối vào nội thất.
- **Từ bản đồ tích hợp**, tìm một phòng hoặc mở **Tuyến đường**, chọn vai và bấm **Khám phá 3D**. Khi ở thẻ Tuyến đường, ứng dụng dùng hai đầu tuyến hiện tại. Ở các thẻ khác, ứng dụng dùng phòng hoặc tầng đang chọn.
- **Tệp riêng**, chạy `npm ci` rồi `npm run interior`. Mở `artifacts/interior/THUni-Interior-3D.html` để dùng atlas và 3D mà không cần tải ngoại thất. Bản này không có thông số động cơ trực tiếp. Tệp `THUni-Interior-2D.html` giữ nguyên tùy chọn chỉ dùng bản đồ, kể cả máy thiếu WebGL 2.
- **Bản web**, chạy `npm run dev` hoặc chạy `npm run build` rồi `npm run preview`. Bản dựng có trang chính, `/interior.html` và `/interior-3d.html`. `npm run offline` tạo lại tệp tích hợp ở `artifacts/c12/THUni-Offline.html`.

## Điều khiển

| Thao tác | Tác dụng |
|---|---|
| Bấm khung nhìn, kéo chuột hoặc vuốt | Nhìn quanh. Phím mũi tên xoay theo hướng tương ứng |
| W / S, A / D | Tiến / lùi, dịch trái / phải so với hướng đang nhìn |
| Q / E | Hạ / nâng tầm mắt trong giới hạn khoang, +Y hướng lên. Đây là điều khiển vị trí trong vi trọng lực |
| Các nút góc dưới trái | Giữ để di chuyển trên màn hình cảm ứng. Dấu trừ và cộng đổi độ cao |
| **Định tâm** và **Dừng** | Căn hướng, không đổi vị trí. Dừng hủy phím giữ và thao tác kéo |
| **Mặt cắt** | Nhìn từ trên, cắt ở 2,1 m so với sàn cục bộ. Vị trí và cửa giữ nguyên, khóa thao tác vận hành. Bấm **Tầm mắt** để quay lại |
| **Điểm xem độc lập** | Chọn cảnh trực tiếp, không tính hành trình hoặc tự hoàn tất lượt. Quyền, khoang cô lập và lối vào bị chặn vẫn được kiểm tra |
| **Chuyển nhanh theo tuyến** | Nhập đích, chọn **Đi →**. Dùng **Chặng sau** và **Trước**. Xem số mét theo trục và giây tàu được lược. Đồng hồ vận hành không tự chạy theo lần đổi cảnh |
| **Vai truy cập** | Chọn rõ vai trước khi khảo sát. Đổi vai đặt lại điểm xem tại ga K10 hoặc trạm robot C04. Vai là điều kiện mô phỏng, không phải tài khoản đăng nhập |

Trên điện thoại, cuộn qua khung nhìn để tới bảng lệnh. Các lần xem không tự xoay camera. **Đổi khu** nạp cảnh mới. **Đổi lớp** giữ nguyên cảnh và chỉ thay cách nhìn. Muốn thiết lập sự cố, quay về atlas và chọn **Sự cố**. Mỗi mã sẽ bắt đầu một lượt mới như mô tả trong [hướng dẫn 2D](IMPLEMENTATION.md).

## Hành trình 1 · Từ cửa 07 tới phòng R04

1. Vào **Nội thất 3D**, vai **Cư dân**. Tại `F01-L02-R01`, thử tiến sát cửa. Khi cửa đóng, camera dừng lại. Bấm **Yêu cầu vào khóa**, rồi **Mở cửa nguồn**.
2. Bấm **Qua cửa nguồn** khi đứng giữa làn, hoặc dùng W để vào buồng. Tại `R02`, chọn **Xác nhận cách ly**. Hai cánh đều đóng. Nếu máy báo giữ khóa, kiểm tra vị trí và lỗi ở thẻ Vận hành. Không thể xác nhận khi đang đứng trên ngưỡng.
3. Chọn **Mở cửa đích**, **Qua cửa đích**, **Xác nhận ra sảnh**. Đọc nhãn `F01-L02-R03`. Bấm **Chuyển nhanh → K10**. Ở ga, bấm **Trước** để trở về sảnh. Đoạn trong thân giữa sảnh và ga được rút gọn. Mô hình không mở vỏ ngoài hay tự đưa khách từ bệ vào tàu.
4. Chọn điểm **K10 · Ga chuyển tuyến**, nhập `K04-L02` vào ô chuyển nhanh. Sáu đoạn kề có tổng chiều dài 7 km và thời gian tàu ước tính 450 giây. Điểm mẫu K10 có vạch chờ cáng, biển hướng ±X và nhánh A/B. Đổi góc sân ga, bấm **Đoàn mẫu · + 5 s** để xem vị trí theo bước. Vị trí đoàn tại ga là minh họa cục bộ. Vị trí dọc sống tàu nằm trong atlas.
5. Chọn `H3P-L03-G13-R04`. Đi qua cửa hoặc bấm **Nhìn về hai lõi**. Lõi A ở đầu −X, B ở đầu +X. Trong cụm 16 × 12 m, chỉ ô đang chọn được mở để xem bên trong. Thử `H3M-L03-G13-R09` ở mạn đối diện. Trở về atlas để thử chặn cửa ô ngủ.
6. Từ R04 nhập `H3P-L06-R01` để đến lớp, rồi quay lại bằng **Trước**. Có thể chọn **Về nhà** trên thẻ Tuyến đường của atlas để thử toàn tuyến sau khóa. Lập lại tuyến khi đổi điều kiện lỗi.

| Khóa A ở bước cách ly | Sảnh sau khóa |
|---|---|
| ![Buồng đệm](evidence/walk/lock.jpg) | ![Sảnh R03](evidence/walk/lobby.jpg) |
| Ga K10 | Phòng R04 |
| ![Biển chuyển tuyến](evidence/walk/K10.jpg) | ![Góc nhìn trong R04](evidence/walk/R04.jpg) |

## Hành trình 2 · Dịch vụ và hàng G

- **Y tế** chọn tuyến **Chuyển cáng** trên atlas rồi vào 3D. Điểm đầu `H4M-L08-R09`, đổi tại K05 rồi tới `H70-L01-R01`. Kiểm thử hình học cáng chỉ áp dụng cho lối thử F01. Khả năng quay qua toàn bộ tuyến bệnh viện còn mở.
- **Kíp trực** có thể nhập `H71-L02`, `H72-L04` và `H73-L04` để xem lớp, phòng nghiên cứu và màn quan sát. Thử `A2M-L01`, `A50-L03` và `A51-L05` để xem giá trồng, hệ nước và khâu đóng gói.
- **Hàng G** bắt đầu ở K10-L00. Dùng **Chuyển lô AG-01** để xác nhận từng lần bàn giao. Camera không tự chạy theo lô. Chọn đúng vị trí hiển thị trong bảng để xem nơi nhận. Việc tách khoang và gửi RT-01 thực hiện tại **Vận hành** trong atlas. Khi thử S06, A2M bị cô lập, lô không thể rời vườn. S10 đặt lô tại K08 và giữ hàng trả ở F03.

## Hành trình 3 · Chỉ huy và máy

1. Chọn **Kíp trực**, nhập `C01-L05-R01`. Quan sát ba dãy ghế, bàn bản đồ, màn BRG. Màn này hiển thị ảnh mô phỏng. Trong atlas bật mất dữ liệu chính, tăng thời gian, trở lại để so thời điểm nhận cuối. Đổi sang C02 tại bảng điều hành rồi thử `C02-L04`. Đổi ca tới hai khối dùng K01 và K02 riêng. C03 là trạm COM.
2. Chọn **Robot**. Từ C04-L03 đặt đích `N01-S00`, xem chặng N02 trước khi đi tới đầu dò. Tại T30-L03 thử `D2P-S00` qua D30. Dấu trễ 0,2 giây là giả định trên nhãn, chưa mô phỏng độ trễ đường truyền. Vai khách không vào được C01 và D2P.
3. Thử `P1P-S00`, `P2P-S01`, `T1M-S01` để xem tủ nguồn, đường cấp/hồi và két. Vào `D1P-S00` hoặc `D1M-S00` để đọc các chỉ báo 4 cụm × 3 vòi mỗi mạn. Trong bản tích hợp, tắt cụm 5 ở Mk.II rồi mở lại để thấy D5 cô lập. Màn hình đọc ảnh chụp trạng thái lúc mở. Không đặt camera người phía sau vòi đẩy.

## Giới hạn của mô hình

- Các địa chỉ bám [bảng I0](LOCATIONS.csv), [mặt bằng](../../src/interior/layout.js) và [đồ thị](../../src/interior/network.js). Bản dựng tạo một khu vực quan sát tại một thời điểm với tọa độ cục bộ theo mét. F01 gồm đoạn đón, buồng 10 × 8 m và một phần sảnh. K10 chỉ có một đoạn sân ga. Các phòng lớn khác cắt lấy khu vực mẫu tối đa 22 × 32 m, trừ phòng chỉ huy có thể rộng 36 m. Mép khu vực quan sát giới hạn camera.
- Dùng chung mẫu theo công năng. Có 12.000 địa chỉ ô ngủ, không có 12.000 bộ nội thất thiết kế riêng. Sàn, vách, tay bám, ghế, biển, thiết bị và cây được tạo bằng mã trong [walk](../../src/interior/walk/). Chưa sao chép hay thêm tài sản bên ngoài. Thư viện Three.js có giấy phép trong bản ngoại tuyến.
- Camera được giới hạn độ cao và dùng tiết diện va chạm rộng 0,68 m. Thử từng bước tối đa 0,12 m theo mỗi trục. Hình hộp cản tại cửa, vách và cụm đồ chính chưa mô tả mọi chi tiết nhỏ. Cáng thử dùng hình chữ nhật 2,4 × 0,9 m và bao quay theo góc. Chưa kiểm tra thao tác thực của người vận chuyển.
- Người và đoàn tàu xuất hiện gần camera là đại diện. Đồng hồ, hàng chờ, dân số, hàng hóa, nơi trú và sự cố thuộc cùng lượt [vận hành](../../src/interior/world.js). Đổi góc không phát sinh lượt. Không mô phỏng đoàn tàu thật chạy qua toàn bộ đường ống, dòng chất lỏng, tải điện, động lực học người hoặc khả năng sống còn. Xem [vấn đề chưa giải quyết](REVIEW.md).

## Tái kiểm thử

```sh
npm ci
npm run audit:interior
npm run check
npm run offline
npm run test:offline
npm run test:interior
npm run test:walk
```

Cài Chromium phù hợp và đặt `CHROMIUM_PATH` khi cần. [Kiểm tra vị trí và va chạm](../../tests/walk.test.js) nằm trong `npm test`. [Kiểm tra trình duyệt](../../tests/integration/walk.js) dùng tệp đã dựng, ngắt mạng và lưu ảnh cùng số đo mới dưới `artifacts/interior/walk/`. Tệp trong `evidence/walk/` là mẫu lưu để đối chiếu, không tự ghi đè khi chạy thử.
