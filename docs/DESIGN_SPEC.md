# T-HUni Mk.II · Đặc tả nền C0

**Trạng thái ngày 23/12/2026** · Mốc kỹ thuật của [bản nguồn 88a5eae](https://github.com/haiaquamarine/T-HUni_station/commit/88a5eae76fa5d774488e177d09a0ba9d2a03f70f). C0 chỉ tổ chức lại mã, đo đạc và bổ sung kiểm thử. Các hình và thông số ở đây mô tả bản C0. Thông số mới nằm trong [hồ sơ C1–C10](MKII.md). Mọi đề xuất chỉnh dáng nằm trong [lộ trình](CINEMATIC_ROADMAP.md).

## Mốc hình ảnh

Bảng dưới liên kết tới 9 ảnh PNG do nút lưu ảnh của bản nguồn xuất ra. Mỗi ảnh 960 × 540 pixel, mật độ điểm ảnh 1, lực đẩy 42%, camera dừng, giảm chuyển động bật, đã tải xong mẫu khuôn mặt. Màu nền của PNG là `#0b0c10`. Dùng ảnh này để kiểm tra hồi quy. Ảnh ý tưởng bốn góc người dùng cung cấp là tham chiếu mỹ thuật riêng, không có trong bộ PNG.

| Toàn cảnh | Nhìn từ trên | Nhìn ngang |
|---|---|---|
| [![Toàn cảnh](reference/c0/overview.png)](reference/c0/overview.png) | [![Nhìn từ trên](reference/c0/top.png)](reference/c0/top.png) | [![Nhìn ngang](reference/c0/side.png)](reference/c0/side.png) |
| **Mũi và chỉ huy** | **Đuôi và động cơ** | **Nhìn từ dưới** |
| [![Mũi](reference/c0/bow.png)](reference/c0/bow.png) | [![Đuôi](reference/c0/stern.png)](reference/c0/stern.png) | [![Bụng](reference/c0/underside.png)](reference/c0/underside.png) |
| **Khoang tiếp nhận** | **Sàn bảo trì** | **Cận khuôn mặt** |
| [![Khoang](reference/c0/flank.png)](reference/c0/flank.png) | [![Sàn](reference/c0/deck.png)](reference/c0/deck.png) | [![Mặt](reference/c0/face.png)](reference/c0/face.png) |

## Hệ tọa độ và kích thước

- Dùng hệ tay phải. Trục +X hướng về đuôi, +Y hướng lên lưng, +Z về phía khoang có sàn bảo trì. Góc tiết diện bằng 0 tại +Z, π/2 tại đỉnh lưng và −π/2 ở đáy. Góc trong hàm hình học dùng radian.
- Một đơn vị ngoại thất ứng với 1 km. Sàn có tọa độ cục bộ theo mét với hệ số 0,001. Quy đổi một lần ở gốc nhóm sàn. Lực, khối lượng và thời gian trong mô phỏng dùng N, kg, s.
- Kích thước danh nghĩa theo dài × rộng × cao là 25 × 15 × 7,5 km. Hộp bao trục thế giới đo theo thứ tự X, Y, Z là 25,068 × 7,478128 × 15,041898 km. Hộp bao lưới có thể rộng hơn đường bao nhìn thấy.
- Điểm neo sàn lấy từ `dockFrame()` và độ lệch cục bộ (0, −0,291, 0,961) km. Mắt tham chiếu ở (−3,4, 1,69, 4,86) m trong hệ sàn. Người cao khoảng 1,8 m. Khoảng cách hiển thị là khoảng cách tới tâm quan sát.

## Ranh giới mã nguồn sau C0

| Mô-đun | Trách nhiệm và cách giữ tương thích |
|---|---|
| [main.js](../src/main.js) | Khởi tạo, điều khiển, chọn góc, hoạt ảnh, tải khuôn mặt, lưu PNG và vòng vẽ theo thay đổi. Không gắn công cụ đo vào ứng dụng. |
| [core/random.js](../src/core/random.js) | Bộ sinh số giả ngẫu nhiên xác định. `hull.js` vẫn xuất lại hàm cũ. Thay thứ tự gọi sẽ làm đổi phân bố chi tiết. |
| [hull.js](../src/hull.js) | Tiết diện, `hullPoint`, `hullFrame`, giáp, đường ống, vòi phụt, điểm neo, lắp ráp và `setDrive`. Dữ liệu tiết diện giữ nguyên. |
| [shipyards.js](../src/shipyards.js) | Vòm, tản nhiệt, khoang và sân tiếp nhận. Kết cấu lặp dùng chung bộ lắp ráp của thân. |
| [materials/steel.js](../src/materials/steel.js) | Màu, độ nhám, độ nổi và bảng vật liệu. Bản đồ thân 4096 × 2048, nhám 2048 × 1024, thiết bị 512 × 512. |
| [lighting/exterior.js](../src/lighting/exterior.js) | Renderer, ánh sáng và sao. Thay đổi thông số tại đây sẽ ảnh hưởng cả 9 góc. |
| [cinematic/presets.js](../src/cinematic/presets.js) | Vị trí, đích, FOV và giới hạn camera. Dùng chung đối tượng `faceTarget` cho mốc, sàn và mặt để điều khiển nhận diện chế độ zoom. |
| [maintenance.js](../src/maintenance.js) | `createDeckLayout()` tính điểm neo độc lập với tải tài sản. `createMaintenancePlatform()` lắp sàn, đèn và người. Giữ giấy phép mẫu quét. |
| [propulsion.js](../src/propulsion.js) | Mô phỏng tăng vận tốc dọc trục. 8 cụm, 24 vòi, góc nghiêng arctan(0,08), khối lượng 10¹⁴ kg, 10 MN/vòi ở 100%. Đây là giả định minh họa. |

## Camera, ánh sáng và màu

[Cấu hình từng góc](reference/c0/cameras.json) lưu vị trí đặt trước, đích theo km, FOV dọc, tiêu cự tương đương theo quy ước filmGauge 35 mm của Three.js và giới hạn zoom ở tỷ lệ 16:9. Giới hạn zoom khác với mặt phẳng cắt. Góc mốc người kế thừa vị trí và FOV hiện hành nên không có ảnh cố định thứ mười. Các góc xa điều chỉnh khoảng cách theo tỷ lệ màn hình.

| Thông số | Giá trị C0 |
|---|---|
| Kết xuất | WebGL 2, khử răng cưa, nền alpha, chiều sâu logarithmic, DPR tối đa 1,7 |
| Màu | ACES Filmic, exposure 1,01 |
| Phản xạ | RoomEnvironment qua PMREM, sigma 0,034, cường độ 0,215, xoay Y 0,83 rad |
| Đèn chính | #ffeadc, 4,35, tại (−33, 21, −9), hướng tới x = 0, y = 1,7, z = 0 |
| Đèn bù và viền | #d8def1, 0,77, tại (13, 14, 19) và #dbeaff, 0,97, tại (18, 7, −26) |
| Đèn bán cầu | #b3bdc9 và #989298, cường độ 0,64 |
| Bóng | PCF 2048², vùng 34 × 28 km, near/far 12/70 km, bias −0,00016, normalBias 0,018, radius 2,5. Cập nhật khi khởi tạo hoặc phục hồi WebGL. |
| Hạt giống | Giáp 3910, thiết bị 224, lắp ráp 150719, sao 341. Nền có 2.250 điểm sao. |
| Sàn và người | Hiện nhóm sàn khi cách sàn dưới 1,6 km. Bật đèn cục bộ dưới 0,11 km. |

## Kiểm kê ngoại thất

[Dữ liệu gốc](reference/c0/station.json) được tạo từ `createStation()` của bản nguồn. Phép đo duyệt lưới trước khi loại các phần khuất. Không gồm sao, sàn riêng và người. Không cộng các lần vẽ bóng vào số tam giác.

| Đại lượng | Số đo |
|---|---:|
| Tam giác sau nhân bản | 679.594 |
| Bản thể hình học, tính cả lưới đơn | 21.972 |
| Đối tượng lưới trong nhóm | 49 |
| Hình học riêng biệt | 19 |
| Vật liệu riêng biệt, kể cả sprite | 60 |
| Sprite ánh sáng | 43 |
| Texture riêng biệt | 8 |
| Tổng pixel texture ở cấp gốc | 21.774.336 |
| Bộ đệm hình học đã đếm | 5.488.820 byte |

Phép đo bộ đệm cộng các ArrayBuffer khác nhau của vị trí, pháp tuyến, UV, chỉ số và ma trận bản thể. Nếu quy mọi ảnh về RGBA8, cấp gốc tương ứng khoảng 83,1 MiB. Đây là ước tính dung lượng dữ liệu ảnh, chưa tính mipmap, bóng, môi trường, khung hình, bản sao CPU hoặc bộ nhớ trình điều khiển. Xem [giới hạn phép đo](TECHNICAL_LIMITATIONS.md).

## Các chức năng cần giữ

1. Tải trang ở góc toàn cảnh, xem đủ 9 góc, dùng kéo, cuộn, chụm, nút ± và bàn phím. Tự điều chỉnh khi đổi kích thước hoặc toàn màn hình.
2. Bay quanh tàu, dừng khi thao tác thủ công. Hành trình tự động đi qua mặt → sàn → khoang → toàn cảnh. Ở chế độ giảm chuyển động, nút chuyển giữa sàn và toàn cảnh.
3. Bật hoặc tắt mốc người, thu phóng liên tục tới sàn và khuôn mặt. Chỉ bật nút cận mặt khi tải xong. Nếu tải lỗi, giữ phần ngoại thất và cho phép bắt đầu hành trình từ sàn.
4. Thanh lực đẩy 0–100%, mặc định 42%. Δv sau 1 giờ lần lượt 0,00 / 3,62 / 8,61 mm/s tại 0 / 42 / 100%. Màu lõi và quầng sáng thay đổi theo công suất.
5. Lưu đúng góc ra PNG nền đặc, không có giao diện. Giữ thông báo lỗi khi thiếu WebGL hoặc mất ngữ cảnh. Dừng vẽ lại cảnh khi đứng yên.
