# S0 · Thành phố trên tàu đang ở đâu?

[Tổng quan](README.md) · [Cách triển khai](ROADMAP.md) · [Kết quả và checklist](PROGRESS.md)

**Điểm xuất phát ngày 24/12/2026** là [Mk.III I12 tại e5c4028](https://github.com/haiaquamarine/T-HUni_station/commit/e5c4028dcf4c36b8105474d1c6ab03fa9002bd0e). Nhánh kế thừa `feature/thuni-mkiv-space-city`. Toàn bộ mã xem, tài sản, dữ liệu vận hành, lệnh npm và các bài kiểm thử cũ được giữ nguyên.

## 1. Kết luận đánh giá

Người dùng có thể tìm phòng, đổi tầng, xem nội thất mẫu, theo tuyến giữa các ga và thử sự cố. Họ chưa thể sống một ngày liền mạch cùng một cư dân hay tìm được ngày cạn dự trữ của thành phố. Tên phòng, tuyến tìm được, hình học, hoạt động và công suất là năm thông tin riêng. Ghi bằng chứng cho từng thông tin khi mở rộng.

| Câu hỏi | Mức kiểm chứng ở S0 | Khoảng trống và mốc xử lý |
|---|---|---|
| Tàu có đủ địa chỉ để bắt đầu? | [Bảng vị trí](../interior/LOCATIONS.csv) có 66 khối. Bộ sinh tạo 403 tầng hoặc nhịp, 13.749 mã phòng và 17.000 cửa | Chưa xác định diện tích sử dụng thực sau khi bố trí kết cấu, dịch vụ, đường di chuyển. S1–S2 |
| Cư dân có chỗ ở? | 12 khu × 4 tầng ở × 25 cụm × 10 ô = 12.000 ô ngủ. H3P-L03-G13 có khoang chung, hai hướng tới lõi A/B và một cửa mỗi ô | Chưa xác minh căn hộ gia đình, vệ sinh, giặt, tiếp cận, riêng tư hoặc chuyển nhà. S3, S5, S10 |
| Có thể nhận ra một khu phố? | Có [ý tưởng riêng cho sáu cặp khu](../interior/HABITAT.md), biển chỉ dẫn, khung phòng và bàn ghế | Chưa có quảng trường, chuỗi cửa hàng và cảnh quan liên tục với bản sắc từng khu. S3–S9 |
| Đi được từ nhà tới dịch vụ? | Đồ thị có 13 ga, tuyến người A/B, tuyến hàng G, lối theo vai và chức năng chuyển nhanh | Cần chứng minh lối đi thật, đồng bộ thang, tàu, toa, thời gian chờ và khả năng tiếp cận. S4, S10 |
| Ai đang sống ở đó? | [Trạng thái hiện tại](../../src/interior/world.js) đếm người theo khu, ca 8 giờ và hàng chờ. Cảnh có hình người đại diện | Chưa có hồ sơ, quan hệ, nhật trình cá nhân, hoạt động xã hội hay trạng thái tồn tại qua lần tải lại. S11–S12 |
| Đủ nguồn lực cho nhiều năm? | Tám khối trồng, trạm A50, chế biến A51, một luồng lô thực phẩm và phép tính nước dịch vụ | Chưa có năng suất qua vụ, cân bằng khí, điện dân dụng, nhiệt, vật tư, bảo trì hoặc khả năng phục hồi dài hạn. S12–S14 |
| Đã sẵn sàng phát hành? | [Bản thử I12](../interior/RELEASE.md) có HTML, GLB, PNG, phim 90 giây và cơ chế trở về atlas | Chưa thử trên đủ thiết bị, chưa đo VRAM và độ ổn định cả phiên dài. S15–S16 |

### Dân số là biến đầu vào

| Người trong kịch bản Mk.III | Chỗ còn lại | Cách đọc kết quả |
|---:|---:|---|
| 9.600 | +2.400 | Còn ô trống. Chưa suy ra mọi dịch vụ đều dư công suất |
| 12.000 | 0 | Đủ theo phép đếm ô. Khách ở qua đêm hoặc mất phòng cần phương án khác |
| 15.000 | −3.000 | Mẫu quá tải để kiểm tra cảnh báo và chính sách phân bổ |

Ở mức 12.000 người, [mô hình nước hiện có](../interior/SYSTEMS.md) dùng giả định 20 lít/người/ngày, thu hồi 90%, cần bù 24 m³/ngày. Diện tích giá trồng danh nghĩa là 768.000 m². Các số này chưa đủ để suy ra sản lượng thực phẩm hoặc thời gian tự chủ. Trường `civilPower` và `roomMassKg` vẫn mang giá trị `null`. Tách riêng nguồn đẩy trong [hồ sơ kỹ thuật](../ENGINEERING.md). Giữ nguyên trạng thái chưa biết khi thiếu dữ liệu.

## 2. Phép thử bổ sung cho S0

[Chương trình kiểm tra](../../scripts/space-city/audit-s0.js) đọc các bộ sinh hiện tại và không ghi vào mô phỏng. [Số liệu gốc](evidence/s0.json) được lưu riêng với phép đo I12. Từ thư mục gốc chạy

```sh
node scripts/space-city/audit-s0.js --check
```

Bỏ `--check` để in JSON của phiên bản đang khảo sát. Khi thay đổi có chủ đích ở giai đoạn sau, so hai đầu ra và giải thích từng chênh lệch. Giữ nguyên bản S0 để lần sau còn đối chiếu. Không dùng số kiểu bố trí cũ làm giới hạn cho thiết kế mới.

### Thử A · Từ ô ngủ đến dịch vụ

Ở mỗi khu H1P/M tới H6P/M, chọn cùng vị trí `L03-G13-R04`, vai **Cư dân**, thời điểm ban đầu. Xác nhận mã hợp lệ ở bộ chọn vùng 3D. Tính đường bằng đồ thị của atlas.

| Đích cùng khu | Địa chỉ ghép với mã khu | Đích liên khu | Địa chỉ đầy đủ |
|---|---|---|---|
| Chợ | L01-R06 | Tiếp nhận bệnh viện | H70-L01-R01 |
| Lớp học | L06-R01 | Thư viện liên khu | H71-L05-R01 |
| Phòng ăn | L07-R02 | Màn sao | H73-L03-R01 |
| Thể thao | L07-R03 | Ô trồng | A1P-L01-R01 |
| Phòng khám | L08-R01 | | |
| Trú A | L09-R01 | | |

| Phép thử | Kết quả S0 | Giới hạn |
|---|---:|---|
| 12 điểm đầu × 10 đích × 2 chiều | 240/240 tìm được đường đúng đầu và cuối | Một vị trí mẫu mỗi khu. Chưa đo thời gian đi từ cửa tới cửa |
| Mất nguồn A, đi tới 6 đích nội khu | 72/72 dùng lõi B ở cả hai tầng | Chưa xác minh nguồn điện, đường khí hoặc kết cấu hai lõi độc lập |
| Đóng cửa duy nhất của ô ngủ, thử lại 10 đích | 120/120 lượt bị chặn đúng dự kiến | Hai lõi ngoài khoang chung không giải quyết được tình huống mắc kẹt trong ô |

Bài thử không vẽ WebGL, không đếm hành khách thực và chưa xác nhận dịch vụ có thể tiếp nhận người tới. Khả năng rời một ô khi cửa kẹt thuộc vấn đề Q04.

### Thử B · Có thể phân biệt các phòng nếu che biển?

Chọn toàn bộ 38 phòng dịch vụ của H3P trên bốn tầng L01, L06, L07, L08. Ghi thứ tự, tham số và màu các lệnh đặt đồ trong [furnish](../../src/interior/walk/details.js) với cùng trạng thái ban đầu. Bỏ qua biển, màn hình, vùng va chạm và vỏ phòng. Mỗi chuỗi lệnh giống hệt nhau tính là một nhóm.

| Tầng | Số phòng | Nhóm lệnh bố trí | Hạng mục cần phân biệt bằng đồ vật và hành động |
|---|---:|---:|---|
| L01 | 8 | 1 | Sảnh, quầy hỗ trợ, chợ và giao nhận |
| L06 | 12 | 1 | Lớp học, nhà trẻ, phòng thực hành và thư viện |
| L07 | 8 | 1 | Bếp, nhà ăn, chỗ trả khay và khu thể thao |
| L08 | 10 | 1 | Khám, theo dõi, cách ly và tư vấn |

**Bốn nhóm trong 38 địa chỉ** cho thấy mức dùng lại bố trí. Phép đo không chấm điểm thẩm mỹ, không so toàn bộ hình ảnh và không đại diện cho mọi phòng trên tàu. Với Mk.IV nên thử che mã phòng, quan sát thiết bị và theo dõi một hoạt động đặc trưng. Đổi màu ghế hoặc xê dịch bàn có thể thay đổi số nhóm mà vẫn không giúp người xem nhận ra chức năng.

### Thử C · Tám phòng nhìn từ cửa vào

Dùng [chương trình chụp ảnh](../../scripts/space-city/capture-s0.js) với bản HTML 3D ngoại tuyến gốc, vai Cư dân, ánh sáng Vận hành, cửa sổ 1.100 × 650, DPR 1. Tọa độ mắt cục bộ X = 0 m, Y = 1,62 m, Z = 9 m. Riêng L06 có Z = 2,88 m. So từng cặp ở cùng vị trí mặc định, cùng góc và cùng thời điểm.

![Bốn cặp ảnh xuất trực tiếp từ Mk.III tại H3P](evidence/h3p.webp)

| Tầng | Hai phòng | Pixel RGBA khác nhau trên 413.952 pixel | Tình huống cần thể hiện ở Mk.IV |
|---|---|---:|---|
| L01 | Chợ và thư tín | 280 | Chọn hàng, nhận bưu kiện. Theo dõi riêng hai hàng chờ |
| L06 | Lớp 1 và nhà trẻ A | 2.557 | Học tập, vui chơi và bàn giao trẻ đúng nơi |
| L07 | Bếp A và thể thao | 346 | Chuẩn bị bữa ăn và tập luyện với khoảng vận động phù hợp |
| L08 | Khám A và tư vấn | 0 | Phân biệt khu khám và nơi trao đổi riêng tư |

[Số liệu từng cặp](evidence/pairs.json) tính trực tiếp trên hai PNG 784 × 528, trước khi thu nhỏ và gắn tiêu đề. Đếm mỗi pixel khác ở bất kỳ kênh nào một lần. Không thay ngưỡng kiểm thử ảnh C10. Kết quả chỉ nói về khung vào phòng này trên Chromium thử nghiệm. Điểm khác biệt nhỏ có thể chỉ do biển tên. Mục tiêu sau S0 là nhận diện được công năng qua thao tác và bố trí, không đặt chỉ tiêu tăng số pixel khác nhau.

## 3. Phạm vi cần bảo toàn

| Thành phần | Hành vi cần giữ | Đối chiếu |
|---|---|---|
| Ngoại thất | Vỏ, tỷ lệ người, chín góc chuẩn, thao tác camera, mức chi tiết, ánh sáng, lực đẩy, hỏng cụm, sân 07, chụp ảnh và phim 230 giây, 5.520 khung | [Mk.II](../HUONG_DAN_SU_DUNG.md), [ảnh C10](../reference/c10/), [C11–C12](../PRODUCTION.md) |
| Atlas | Địa chỉ và tọa độ theo mét, mặt cắt, tìm kiếm, xuất JSON, cửa, vai, tuyến và 10 tình huống Mk.III | [Hướng dẫn 2D](../interior/IMPLEMENTATION.md), [dữ liệu kiểm tra](../interior/evidence/audit.json) |
| Nội thất 3D | WASD, Q/E, cảm ứng, định tâm, chuyển chặng, khóa A, mặt cắt, camera robot, trạng thái dùng chung, đèn, ảnh xám, PNG | [Thử 3D](../interior/WALK.md), [mã điều khiển](../../src/interior/walk/viewer.js) |
| Chuyển chế độ | Trả tiêu điểm bằng Esc, không cộng bù thời gian tạm dừng, giữ trạng thái máy và phim, kiểm soát quyền ghi, về atlas khi thiếu 3D hoặc mất WebGL | [Kiểm tra tích hợp](../../tests/integration/), [vấn đề Q10](../interior/REVIEW.md) |
| Tệp và kiểm thử | Trang chính, HTML 2D/3D riêng và tích hợp, tùy chọn `?interior=0`, phim I11 2.160 khung, sáu GLB, bản quyền và lệnh xuất độc lập | [Quy trình I12](../interior/RELEASE.md), [ngưỡng so ảnh](../../tests/visual/compare.js) |

S0 không thay đổi `src/`, `public/`, `tests/`, cấu hình phụ thuộc, các lệnh cũ, `docs/reference/` hoặc `docs/interior/`. Phiên bản sau nên tải phần thành phố khi người dùng chọn, giữ lối về phiên bản cũ nếu tải lỗi và tách đầu ra mới. Nếu thay đổi hợp đồng dữ liệu, ghi ánh xạ địa chỉ cũ, cách di chuyển dữ liệu và thử quay lui trước khi nâng cấp người dùng.

<a id="ton-dong"></a>
## 4. Việc còn mở

Các mã Q kế thừa [nhật ký Mk.III](../interior/REVIEW.md). Tiếp tục theo dõi [giới hạn Mk.II](../TECHNICAL_LIMITATIONS.md). S0 chưa đóng các câu hỏi kỹ thuật.

| Vấn đề | Điều đã biết | Mốc kiểm tra tiếp và bằng chứng cần có |
|---|---|---|
| Q01 · Quy mô, sinh hoạt, trọng lực | Vi trọng lực là giả định của hồ sơ cũ. Chưa có lựa chọn cho thành phố | S1 ghi quyết định hoặc lý do chưa thể chọn. S2, S8, S11 lập nhu cầu theo nhóm cư dân |
| Q02 · Chỗ và tải | Mẫu 315 lát cắt kiểm tra các hộp cũ. Khối lượng từng phòng còn thiếu | S1–S2 kiểm tra hình học và phần dự trữ theo phương án. S13 đối chiếu sổ khối lượng |
| Q03 · Sân ngoài → F01 | Chuyển cảnh, cửa chính vẫn kín | S10 chỉ công nhận đường liền sau khi đo khoảng hở, thử các khóa và đường về |
| Q04–Q05 · Cửa, trú ẩn, cứu hộ | Có trường hợp một cửa làm mất cả hai lối. Chưa kiểm tra mất cả tầng trú | S5, S8, S10, S14 ghi số người kẹt, công suất còn dùng và thời gian tiếp nhận |
| Q06 · Sinh tồn | Thiếu dữ liệu công suất, vòng vật chất và bảo trì | S12–S14 ghi nguồn tham số, cân bằng, tồn đầu/cuối, sự cố và khoảng chưa biết |
| Q07 · Giao thông | Có đồ thị, lượt tàu và số đếm theo ca | S10–S11 đo thời gian chờ, công suất, tuyến thay thế và người bị bỏ lại |
| Q08 · Hiệu năng và độ chính xác | [Đo I11](../interior/evidence/release/performance.json) bằng SwiftShader, chưa có GPU đích | S4 theo dõi tải khu. S15–S16 thử chuyển vùng, rung, heap, VRAM và thiết bị thật |
| Q09 · Cửa sổ | Màn quan sát đang dùng ảnh cảm biến mô phỏng | S3, S6, S15 phân biệt cảnh tổng hợp với đường nhìn thật. Đối chiếu vỏ trước khi gọi là cửa sổ |
| Q10 · Quyền ghi | Đã thử chuyển chế độ và mất ngữ cảnh đồ họa riêng rẽ | S11, S14, S16 thử lưu, tải, mất thiết bị và tiếp tục đúng lượt khi phim đang mở |

**Quyết định S0.** Giữ nguyên bộ dữ liệu Mk.III làm mốc. Chưa cố định trọng lực, cấu trúc thành phố, mô hình kinh tế, tuổi thọ nhiệm vụ hay cấu hình thiết bị. Chưa xác nhận con tàu có thể chở người ngoài thực tế.
