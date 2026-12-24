# 03 · Giao thông, khóa khí và vận hành

[Hồ sơ I0](README.md) · [Phòng và tầng](ATLAS.md) · [Tình huống đời sống](HABITAT.md)

Tài liệu này mô tả hành vi cần thể hiện trong mô phỏng tương lai. Các kích thước và công suất bên dưới là giả định bố trí. Quy trình khóa khí, sơ tán và quản lý sự cố cần thẩm định chuyên ngành trước mọi ứng dụng thực tế.

## 1. Đi vào từ Sân 07

Điểm vào ngoài tàu có ba hệ tọa độ khác nhau. Đối chiếu [dockFrame](../../src/hull.js), [sàn bảo trì](../../src/maintenance.js) và [cơ cấu con thoi](../../src/operations/port.js). Với tọa độ cục bộ theo mét, xoay theo quaternion của khoang, cộng vị trí gốc đã đổi sang mét. Khi lấy điểm trên sàn người, cộng độ lệch sàn đúng một lần.

| Mốc | Trong hệ khoang, m | Trong hệ thân X / Y / Z, m | Trạng thái |
|---|---|---|---|
| Gốc khoang +Z | 0 / 0 / 0 | 3490,0 / −751,6 / 6408,5 | Mk.II |
| Gốc sàn bảo trì | 0 / −291 / 961 | 3320,4 / −1042,6 / 7354,5 | Mk.II |
| Tâm cụm bệ con thoi | 160 / −290,7 / 780 | 3509,8 / −1042,3 / 7204,5 | Mk.II |
| Gốc cụm cửa phụ di động | 160 / −290,7 / 741 | 3516,7 / −1042,3 / 7166,2 | Vị trí ban đầu của nhóm trước cập nhật chiều cao cửa |
| Tâm khối F01 | Theo bảng địa điểm | 3500 / −900 / 5400 | I0 đề xuất |

**Khoảng còn thiếu.** Từ bệ đến tâm F01 chênh khoảng 1,80 km theo Z và 142 m theo Y. Không thể coi vừa bước qua cửa ở bệ là đã vào sảnh. Dự trù cầu kín có phân đoạn cho người, băng trung chuyển kín cho hàng và lối robot phía ngoài. Khoảng cách theo trục không phải chiều dài đường đã đi được. Chưa chọn chỗ xuyên vỏ. Nếu không có đường hợp lệ, giữ hai cảnh riêng với thao tác chuyển cảnh có nhãn.

**Giao diện với Mk.II.** Cửa lớn luôn đóng. Ngoại thất chỉ biểu diễn ghép nối, mở cửa phụ và chuyển hàng. Giây 32 là mốc tốt để quan sát. Tín hiệu `Chuyển hàng` hoặc hình ảnh đèn xanh không xác nhận có áp suất an toàn. Ở phim C10, khung web 2736 là giây 114 của phim, tương ứng giây 32 của sân. Phim chỉ phát theo kịch bản, không phát lệnh mở cửa thật trong mô phỏng nội thất.

### Luồng đi dự kiến

```mermaid
flowchart TD
  Pad["Sân 07 · chân không"] --> P["Cầu khách dự kiến"]
  Pad --> G["Điểm giao kiện riêng"]
  P --> A["F01 · khóa người A hoặc B"]
  G --> B["F01 · khóa hàng"]
  A --> S["Sảnh L02 và kiểm tra L03"]
  S --> T["K10 · tuyến người"]
  S --> M["Nhánh hỗ trợ y tế"]
  B --> W["F03 · kho chờ"]
  W --> H["K10 · tầng hàng"]
  W --> R["F05 · hàng trả"]
  T --> K["K04 · đổi tuyến"]
  K --> Home["H3P · sảnh L01"]
  M --> Med["H70 · tiếp nhận riêng"]
```

## 2. Ga, đường người và tuyến hàng

Hai ống hành khách **A** và **B** đều chạy được hai chiều, tại Y = −500 m, Z = +180 m và −180 m. Cùng ký hiệu ga, khác vỏ áp lực, nguồn nhánh và cửa. Tuyến hàng **G** ở Y = −650 m, Z = 0. Hai tuyến kỹ thuật ngoài vùng khách chạy dọc sống tàu, tránh dùng cùng một giếng với cả A và B. Các trục đứng theo Y và cầu ngang theo Z có ga chuyển. Chưa xác nhận khả năng bố trí chéo ở toàn bộ nút.

| Ga | X (m) | Nhánh đích trực tiếp hoặc tuyến dịch vụ |
|---|---:|---|
| K00 | −7600 | C04, C03. N02 và N01 chỉ tiếp cận qua robot của C04 |
| K01 | −6150 | C01, đổi ca chỉ huy |
| K02 | −5500 | H1P/M, C02 |
| K03 | −4500 | H2P/M |
| K04 | −3500 | H3P/M, H71 |
| K05 | −2500 | H4P/M, H70, H72 |
| K06 | −1500 | H5P/M, A1P/M |
| K07 | −500 | H6P/M, H73, A2P/M, A50 |
| K08 | 500 | A3P/M, A51 |
| K09 | 1500 | A4P/M, F05 qua đệm hàng |
| K10 | 3500 | F01, F02, F03, F04, F06 |
| K11 | 4900 | P30, giám sát P1P/M và P2P/M từ xa |
| K12 | 6100 | T30. T1P/M, T2P/M và D30 nối bằng tuyến máy, D30 điều phối D1P/M và D2P/M |

**Quy tắc nối.** Với từng tuyến A, B và G, nối hai chiều giữa các số ga liên tiếp từ 00 đến 12. Không nối đầu với cuối. Địa điểm có người mở hai cửa đi hai nhánh riêng của ga, trừ buồng máy hoặc ngăn kiểm soát phía ngoài. G chỉ nhận kiện ở đầu chuyển hàng, không dùng cho người đi lại thường ngày. Giữ luồng hỗ trợ tách khỏi hàng trả.

- Khu H1…H6 có thêm cầu ngang liên khu theo chiều X, nối cùng mạn giữa hai khu liền kề tại L01 và vòng dự phòng tại L08. Mỗi cầu có vách hai đầu. Ví dụ khi mất cả K04, H3P có thể đi H2P hoặc H4P, sau đó chuyển sang K03 hoặc K05. Cần mô phỏng năng lực tiếp nhận trước khi xác nhận.
- Khi chỉ mất A tại K04, dùng lõi B và B tại K04. Nếu cả A/B và các cầu liên khu không dùng được, hiển thị **Mất kết nối**, giữ điểm trú tại chỗ nếu còn dùng được. Không dịch chuyển tức thời qua vách.
- P30, T30, C01 và C02 là không gian hạn chế. Quyền đi tàu nội bộ không đồng nghĩa quyền mở cửa. Các nhánh NAV, két và đẩy chỉ hiển thị qua camera robot hoặc sơ đồ hệ thống.

### Kích thước và nhịp khai thác thử

| Hạng mục | Dự trù ban đầu | Cách thử |
|---|---|---|
| Cửa ô ở, cửa chung, cửa hàng | Rộng lần lượt 1,2 / 2,4 / 4,8 m theo thiết kế | Đo thông thủy sau vách, cơ cấu và tay bám. Không đặt hộp dụng cụ trong quỹ đạo mở |
| Hành lang cụm và ga | 4 m giữa cụm, 8 m trục sảnh, hốc chờ ngoài làn đi | Hai người có đồ và một nhóm hỗ trợ thử đi ngược chiều |
| Khoang nâng | Khách 4 × 4 m, cáng 4 × 6 m, hàng 6 × 8 m | Thử tải giả 2,4 × 0,9 m qua cửa, góc cua và điểm bàn giao |
| Đoàn khách | 4 toa × 40 chỗ neo, cách chuyến 120 giây mỗi hướng trên một tuyến | Trần lý thuyết 4.800 lượt/giờ/hướng/tuyến, chưa trừ quay đầu, bảo trì và chờ lên xuống |
| Giờ đổi ca | Giả định 1.200 lượt cùng hướng trong 15 phút trên đoạn bận nhất | Tương đương 4.800 lượt/giờ. Một tuyến còn lại không có dự phòng theo trung bình. Thử xếp hàng và giãn ca |

**Ví dụ thời gian đi tàu.** K10 → K04 dài 7 km và có năm ga giữa. Ở 20 m/s giả định, riêng thời gian chạy đều là 350 giây. Cộng 5 lần dừng × 20 giây được 450 giây. Chưa cộng tăng giảm tốc, chờ đoàn, cầu 07 và trục nâng. Chế độ tham quan nhanh cần hiện rõ đoạn thời gian được lược bỏ.

## 3. Cửa, khóa và trạng thái

Mỗi khóa B có hai phía **ngoài** và **trong**, một buồng trung gian và trạng thái riêng cho từng cánh. Chọn chiều đi để xác định bên nguồn và bên đích. Phòng kiểm soát quan sát từ phía kín. Đèn luôn đi kèm chữ và hình.

| Trạng thái mô phỏng | Hiển thị và điều kiện chuyển |
|---|---|
| Nghỉ | Hai cửa đóng, không có lượt. Nhận yêu cầu hợp lệ, kiểm tra quyền và đích |
| Chờ nguồn | Kiểm tra trạng thái buồng và bên nguồn. Chỉ cho phép cửa nguồn mở khi cửa đích xác nhận đóng và tương thích môi trường |
| Đón | Chờ người hoặc kiện vào, không chuyển bước khi còn vật cản. Xác nhận cửa nguồn đã đóng |
| Cách ly | Hai cửa đóng. Mô phỏng chuyển trạng thái buồng, chờ xác nhận phù hợp bên đích |
| Bàn giao | Mở phía đích khi các điều kiện hợp lệ. Chờ rời buồng và xác nhận đóng trước lượt mới |
| Chưa xác định hoặc sự cố | Ngừng lệnh chuyển bước, báo vị trí, số người và nguyên nhân. Không coi thiếu dữ liệu là cửa đã đóng. Chuyển sang hỗ trợ nếu có người mắc kẹt |

Các điều kiện không được bỏ qua khi tua phim, đổi góc, tải lại vùng hay chuyển tuyến. Hủy yêu cầu trước khi vào buồng khác với gián đoạn giữa lượt. Chưa ấn định chênh áp, thời gian cân bằng hay hành động cứu hộ thực tế.

## 4. Các mạng phải bố trí đồng thời

| Mạng | Từ đâu đến đâu | Điểm cô lập và dấu hiệu trên sơ đồ |
|---|---|---|
| Khí | Từng cụm kín → nhánh lọc cục bộ → kiểm tra → hồi lưu. A50 phối hợp giám sát | Theo phân đoạn, không dùng một đường hồi chung nối thông mọi vùng. Mũi tên và nhãn miền |
| Nước | Nước hồi HAB và ẩm AGR → các ngăn thu hồi A50 → kho kiểm tra → nhánh cấp từng nơi | Nước cấp, nước kỹ thuật và nước chờ xử lý có đầu nối phân biệt. Nhánh chưa xác nhận không cấp sang khu ở |
| Lương thực | Vườn → A51 → G → L00, bếp và quầy dịch vụ | Giữ nguồn lô, điểm đến và lượng hàng đang chờ. Vườn đóng không được ghi sản lượng mới |
| Vật tư và chất thải | F03 → đầu cấp khu. Hàng trả → F05 → F04 hoặc kho cách ly | Tách thời gian và khoang vận chuyển nếu dùng chung hạ tầng G. Không trộn với kiện sạch |
| Điện | Hai nhánh P1 → phân phối ở sống tàu → các trạm cục bộ | Ưu tiên theo dõi môi trường, liên lạc và dự phòng trước dịch vụ giải trí. Tải dân dụng chưa có công suất đã chốt |
| Nhiệt | HAB, y tế, vườn → các vòng lạnh độc lập. Cụm đẩy → vòng nóng và dãy tản nhiệt | Không gán toàn bộ 28 dãy hiện có cho cả hai mạng. Cần bảng cân bằng theo tải đồng thời |
| Dữ liệu | C03 ↔ C01/C02 ↔ ga và phòng trực | Hai đường truyền tách vị trí. Khi mất tín hiệu phải hiện thời điểm cuối và trạng thái cũ |
| Kết cấu | Cụm đẩy → vành → sống tàu. Hộp kín gắn qua các điểm đỡ có khoảng bảo trì | Không đặt giếng xuyên gối chịu lực hoặc lối người qua vùng tháo thiết bị |
| Bảo vệ và cứu sinh | Vỏ ngoài → khoảng đệm → hộp kín → nơi trú, điểm chuyển cứu sinh | Dự kiến lớp nước quanh vùng trú. Chưa có thiết kế khối chắn, số phương tiện hoặc năng lực rời tàu |

### Bài tính để lộ phần còn thiếu

Dùng đơn vị thử tùy chọn **20 lít/người/ngày** cho một vòng nước dịch vụ trong kịch bản, thu hồi giả định **90%**. Với 12.000 người, dòng cấp là 240 m³/ngày, phần thu lại 216 m³/ngày và cần bù 24 m³/ngày. Nếu thu hồi còn 80%, nhu cầu bù thành 48 m³/ngày. Con số này không bao gồm tưới, công nghiệp, rò rỉ hoặc dự trữ. Đây là bài thử dữ liệu, chưa phải định mức sinh tồn.

Theo [C2](../ENGINEERING.md), 2,5 TW là nguồn khả dụng riêng cho đẩy. Không tự lấy chênh giữa 2,5 và 2,4 TW làm điện khu ở. Trước khi mô phỏng, mỗi mạng cần giá trị bình thường, đỉnh, dự phòng, thời gian duy trì và nguồn cấp tương ứng. Nếu chưa biết, hiển thị **Chưa xác định** thay vì ghi 0.

## 5. Tình huống nghiệm thu trong tương lai

| Mã | Sự kiện | Kết quả cần quan sát |
|---|---|---|
| S01 | Con thoi ở giây 5 và tuyến bận | Không mở đường đi từ bệ. Vẫn quan sát được Mk.II và đưa đồng hồ sân về đầu |
| S02 | Có kiện chắn cửa nguồn | Không mở phía đích. Đổi vùng và quay lại vẫn thấy đúng lượt |
| S03 | Mất tuyến A giữa K04 và K05 | Hiện phương án B, cập nhật thời gian, tránh đoạn hỏng và vách đóng |
| S04 | Phát hiện khói hoặc mất áp tại một khoang | Đánh dấu miền liên quan, loại đường qua miền đó, hiển thị người còn lại. Không suy diễn cả tàu đã mất áp |
| S05 | Mất một nơi trú của H3P | Hiện thiếu 400 vị trí khi đủ dân. Không đếm trùng chỗ tại H2P và H4P |
| S06 | Cô lập A2M và một nhánh thu hồi nước | Tách lô, giảm diện tích khả dụng và báo thiếu dữ liệu nếu không đủ để dự báo dự trữ |
| S07 | Đổi chế độ điện ảnh khi đang vận chuyển | Tạm ngưng trạng thái nội thất, không cho phim C10 thay đổi khóa, tồn kho hoặc phân bổ chỗ |
| S08 | Mất điện, mất liên lạc hoặc cảm biến mâu thuẫn khi có người trong khóa | Báo chưa xác định và giữ thông tin người trong buồng. Không tự hoàn tất lượt sau khôi phục |
| S09 | Khách yêu cầu tới C01 hoặc D2P | Dừng tại giới hạn quyền hoặc mở chế độ xem gián tiếp có nhãn. Không xuyên vách |
| S10 | Chọn tuyến hàng trả khi G chở đồ ăn | Chờ khoang, lượt vận chuyển và xác nhận phân tách. Giữ nguyên số kiện ở hai đầu cho tới bàn giao |
