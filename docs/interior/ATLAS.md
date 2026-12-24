# 01 · Bản đồ và chương trình không gian

[Hồ sơ I0](README.md) · [Sơ đồ dọc](SPINE.svg) · [Bảng vị trí](LOCATIONS.csv) · [Bài kiểm tra](REVIEW.md)

## 1. Cách định vị một phòng

Hệ tay phải Mk.II có **+X hướng đuôi**, **+Y hướng lưng**, **+Z hướng mạn có sàn bảo trì**. Gốc thân giữ nguyên. Từ mũi nhìn về đuôi, luôn đọc dấu trục trên bản đồ trước khi chọn mạn. Dùng chữ P cho mạn +Z và M cho mạn −Z khi chúng là hậu tố của một cặp địa điểm.

[LOCATIONS.csv](LOCATIONS.csv) là bảng đề xuất có thể lọc trong GitHub hoặc bảng tính. Mỗi dòng chứa mã duy nhất `id`, vùng C2 `zone`, loại chức năng `type`, tọa độ tâm `x_m, y_m, z_m` và chiều dài toàn phần theo từng trục `dx_m, dy_m, dz_m` tính bằng mét. Khoảng theo X là x ± dx/2, tương tự Y và Z. Đổi sang km bằng cách chia 1.000 đúng một lần. Trong Blender, trục tương ứng theo mét là (X, −Z, Y). Không đặt phòng theo khoảng cách camera tới tâm ngắm.

| Mã pressure | Ý nghĩa trong bảng | Hệ quả khi bố trí |
|---|---|---|
| P | Khu kín có người | Hành lang kín tới lõi A và B, vách chia đoạn. Phòng máy có thể có ngăn độc lập |
| B | Ranh giới giữa khu kín và chân không | Hai phía có cửa riêng và khoang trung gian. Chỉ phần phía trong được tính vào mạng người |
| V | Vùng chân không hoặc không dành cho người | Robot và dụng cụ chuyên dụng. Bình áp lực trong khu V vẫn có biên riêng. Không dẫn khách đi qua |

**Ví dụ địa chỉ** `H3P-L03-G13-R04` là khu thứ ba mạn +Z, tầng 03, cụm giữa, phòng 04. Ở nơi không chia cụm, dùng `C01-L05-R01`. Mã tầng tăng theo +Y, bắt đầu từ L00 của từng khối. Hai tầng cùng số ở hai địa điểm có thể khác cao độ. Mã khoang, mã cửa, mã lối thoát và mã công trình trên vỏ thuộc bốn danh sách riêng.

**Phạm vi.** Mọi kích thước dưới đây là khoảng dành chỗ theo trục. Sàn danh nghĩa, vách chịu áp, khoảng kỹ thuật và lớp chắn cần tách khi kiểm tra kích thước thông thủy. Phần đặc không dùng cấu trúc tầng được chia theo khoang thiết bị. Khoảng X lấy từ C2, tọa độ tâm khối lượng C2 vẫn là giả định cơ học độc lập với tâm hộp trong CSV.

## 2. Mặt cắt dọc

| Vùng | X theo C2 (km) | Điểm trong bảng | Tổ chức theo chiều sâu |
|---|---:|---|---|
| NAV | −12,49…−8 | N01–N02 | Mũi thuôn đặt thiết bị nhẹ và robot. Không kéo tuyến công cộng tới đầu mũi |
| CMD | −8…−4 | C01–C04 | Chỉ huy trên trục giữa, dự phòng lệch mạn, dữ liệu và giao tiếp mũi ở thấp hơn |
| HAB | −6…0 | H1P/M–H6P/M, H70–H73 | Hai hàng nhà Y = 650 m, Z = ±1.200 m. Dịch vụ liên khu trên trục giữa |
| AGR | −2…2 | A1P/M–A4P/M, A50–A51 | Vườn Y = 250 m, Z = ±2.200 m, cách tầng ở theo cả Y và Z |
| FRT | 1…6 | F01–F06 | Hai bến dưới vành thân. Kho trung chuyển, xưởng và xử lý hoàn trả tách nhau |
| PWR | 3…7 | P1P/M, P2P/M, P30 | Hai nhánh nguồn và trao đổi nhiệt. Điều độ ở vùng kín |
| TANK | 5…9 | T1P/M, T2P/M, T30 | Két đặt lệch trục, ngăn giám sát có người ở đầu trước |
| DRV | 8…12,49 | D1P/M, D2P/M, D30 | Vành chịu lực và tuyến cấp ở phía trong các hốc, không đưa người ra sau vòi |
| KEEL | −11…11 | K00–K12 | Sống chịu lực, ga, ống hàng, đường người, kỹ thuật. Hai đầu ngoài ga cuối là tuyến máy |

Ví dụ tại X = −1.500 m, nhìn từ lưng xuống, hai khu H5P/M ở Y = +650 m, hai vườn A1P/M ở +250 m và ga K06 ở −550 m. Điểm chiếu trên sơ đồ dọc trùng nhau nhưng có chênh cao 400 m rồi 800 m. Cần phương tiện chuyển tầng, không thể nối bằng một cửa phẳng. Tránh vẽ sàn chạy liên tục từ mũi đến đuôi qua các khoang chân không.

## 3. Danh mục khối, tầng và phòng

Các khoảng tầng ở đây bao gồm cả hai đầu. Ký hiệu `6 × 6 m` ở cột chia tầng nghĩa là sáu tầng với bước cao 6 m. Mỗi nhóm phòng có sảnh kiểm soát, ngăn kỹ thuật và vị trí chờ bảo trì trong chính giới hạn được cấp. Bảng mới định hình phòng chức năng. Cần chốt số cửa và vách từng phòng trong I2.

### NAV và CMD · Từ cảm biến đến quyền điều khiển

| Khối | Phân chia | Bố trí và quan hệ |
|---|---|---|
| N01 · SEN | 4 khoang sâu 80 m theo X | Đầu dò thay được, lớp che, giá căn chỉnh và chỗ lùi robot. Đầu ngoài của cảm biến chỉ là giao diện với vỏ hiện có |
| N02 · ROB | 4 khoang sâu 80 m | Bến robot, giá mô-đun, bàn thử từ xa và nhánh dữ liệu dự phòng. Trả thiết bị hỏng về C04 qua ngăn tiếp nhận |
| C04 · EVA | 6 × 6 m | L00–01 khóa kỹ thuật và kho đồ ngoài tàu, L02–03 điều khiển robot, L04–05 trực ca và liên lạc K00. Phân vùng chân không ngay tại khóa |
| C03 · COM | 9 × 6 m | L00–02 nguồn dự phòng và làm mát, L03–05 hai phòng dữ liệu tách nhau, L06–08 truyền tin, đồng bộ giờ, lưu trữ. Nối C01 và C02 bằng hai ngả |
| C01 · BRG | 12 × 6 m | L00–02 tiếp nhận, kiểm soát và phân phối, L03–04 điều hướng, L05 phòng chỉ huy, L06 chiến lược, L07–08 thông tin và trực kỹ thuật, L09–10 nghỉ ca và y tế, L11 đầu nối quan sát |
| C02 · OPS | 8 × 6 m | L00–01 trạm độc lập nối K02, L02–03 bản sao dữ liệu, L04 điều hành dự phòng, L05–06 điều phối cứu trợ và tiếp tế, L07 kỹ thuật. Không dùng chung một sảnh vào với C01 |

**Phòng chính C01-L05-R01.** Dành ô 36 × 24 m, hai cửa đối diện vào hai hành lang riêng. Ba dãy gồm 4 vị trí điều hướng, 4 vị trí giám sát và 2 vị trí điều phối. Lõi giữa có bàn bản đồ 6 × 3 m với tay bám bốn cạnh. Ghế có điểm neo. Vách trước hiển thị ảnh cảm biến có ký hiệu nguồn và thời điểm. Một phòng họp kín 12 × 8 m ở bên, hai ngăn chờ thay ca và tủ thiết bị ở phía sau. Không giả định phòng này nằm sát kính của vòm BRG-1 cách gần một kilômét theo Y.

### HAB và AGR · Ở, học tập, chăm sóc và thực phẩm

| Khối | Phân chia | Bố trí và quan hệ |
|---|---|---|
| H1P/M…H6P/M · RES | 12 khối, mỗi khối 10 × 6 m | Tầng ở L02–05. Mỗi khu có trường, trạm y tế, điểm phân phối, kho, xưởng nhỏ và nơi trú. Xem [lưới từng phòng](HABITAT.md) |
| H70 · MED | 8 × 6 m | L00 tiếp nhận, L01 cấp cứu, L02 chẩn đoán, L03 can thiệp, L04–05 lưu bệnh, L06 phục hồi và sức khỏe tinh thần, L07 kỹ thuật |
| H71 · CIV | 10 × 6 m | L00–01 sảnh giao dịch và hội đồng, L02–04 lớp liên khu, L05–06 thư viện và nghệ thuật, L07–08 vận động, L09 bảo trì |
| H72 · LAB | 8 × 6 m | L00 nhận thiết bị, L01–03 bàn đo, quang học và vật liệu, L04–05 phân tích, L06 giảng đường, L07 kỹ thuật. Mẫu trả về F05 bằng tuyến hàng |
| H73 · OBS | 6 × 6 m | L00 hội nhập, L01–02 thư viện dữ liệu, L03 phòng chiếu bầu trời, L04 quan sát có hướng dẫn, L05 đầu nối dữ liệu. Khách không vào vùng kính kỹ thuật |
| A1P/M…A4P/M · FARM | 8 khối, mỗi khối 6 × 8 m | Trạm nước cục bộ, bốn tầng giá trồng và một tầng kiểm tra đèn, thu hồi ẩm. Đường vật tư cắt khỏi hành lang tham quan bằng vách |
| A50 · WAT | 8 × 6 m | L00–02 thu hồi nước, L03–04 phân phối sạch, L05–06 kiểm tra khí và độ ẩm, L07 trực. Tách không gian đường hồi và đường cấp |
| A51 · FOOD | 8 × 6 m | L00 đầu nhận, L01–02 kiểm tra và kho đệm, L03–04 chế biến, L05 đóng gói, L06 xuất hàng sạch, L07 kỹ thuật |

### FRT · Tiếp nhận và công nghiệp

| Khối | Phân chia | Bố trí và quan hệ |
|---|---|---|
| F01, F02 · IN | Mỗi khối 6 × 8 m | L00 chuyển hàng, L01 kiểm tra, L02 tiếp nhận người, L03 y tế và đăng ký, L04 chuyển tuyến, L05 kỹ thuật. F02 là phương án dự phòng phía −Z, chưa có chu kỳ con thoi thứ hai |
| F03 · DEP | 6 × 12 m | L00 ray nhập, L01–02 giá hàng ràng buộc, L03 kho kiểm soát nhiệt, L04 phân tuyến, L05 cần trục và thay thiết bị. Duy trì lối lấy hàng dài xuyên suốt |
| F04 · FAB | 6 × 12 m | L00 nhận thô, L01 kho linh kiện, L02 buồng gia công kín, L03 lắp ráp, L04 đo kiểm, L05 trực và thiết bị nâng. Hàng đạt yêu cầu đi F03, hàng chờ loại đi F05 |
| F05 · RET | 6 × 10 m | L00–01 cách ly đầu vào, L02 phân loại, L03 tháo tách, L04 thu hồi, L05 kiểm tra xuất. Không cho hàng trả về đi thẳng sang tuyến thực phẩm |
| F06 · EVA | 6 × 6 m | L00 đầu nối ngoài, L01–02 đổi trang bị và kiểm kê, L03 dụng cụ, L04 điều hành sàn, L05 nghỉ ca. Phòng này ở trong thân, tách khỏi sàn cũ |

**Sảnh tiếp nhận F01-L02.** Lưới 180 × 140 m, lấy gốc tại góc X nhỏ nhất và Z nhỏ nhất. Từ mạn +Z đi vào, dải Z cục bộ 110–140 m là mép tiếp nhận, 80–110 m là vùng khóa và chờ, 30–80 m là sảnh kín, 0–30 m là hành lang nối ga. Đặt nhánh A tại X cục bộ 20–60 m và B tại 120–160 m, mỗi nhánh có khoang trung gian 10 × 8 m trong dải khóa. Khoảng giữa làm vách ngăn, quan sát và thiết bị riêng từng bên. Đường chuyển người cần hỗ trợ qua lối kín đi L03. Hàng ở tầng L00 có khóa riêng. Dải này minh họa phân phòng tại F01, đoạn nối thực tế ra vỏ chưa khảo sát.

### PWR, TANK và DRV · Vận hành không người ở vùng máy

| Khối | Phân chia | Bố trí và quan hệ |
|---|---|---|
| P1P/M · GEN | 3 nhịp dài 120 m mỗi mạn | Khoang nguồn giả định, bộ biến đổi và nhánh phân phối. Chừa không gian tháo mô-đun ra ray, điều khiển tại P30. Công nghệ phát điện chưa chọn |
| P2P/M · HT | 4 nhịp dài 65 m | Cụm trao đổi nhiệt, các đầu góp, trạm theo dõi, bãi dự phòng. Giao tiếp dãy tản nhiệt ngoài theo vùng. Tách vòng nóng khỏi nơi ở |
| P30 · CTRL | 6 × 6 m | L00 chuyển tuyến, L01–02 giám sát, L03 điều độ, L04 ca trực, L05 dịch vụ. Dữ liệu về C01 và C02 |
| T1P/M, T2P/M · TK | 4 nhịp dọc mỗi khối, 200 m hoặc 170 m mỗi nhịp | Két giữ trong giá, khoảng trống giữa các nhịp, hành lang robot và khoang theo dõi. Số bình thực tùy công nghệ, không quy đổi hộp thành dung tích chất lỏng |
| T30 · CTRL | 6 × 6 m | L00–01 ga cuối và kiểm tra quyền, L02 đo lường két, L03 điều khiển robot, L04–05 trực và hỗ trợ. Không mở lối dân sự vào T1/T2 |
| D1P/M · THR | 2 nhịp dài 130 m | Phân phối tới hai cặp đẩy trên và dưới mỗi mạn. Chừa rãnh kết cấu riêng, không đồng nhất tâm hộp với tâm vòi |
| D2P/M · RING | 3 nhịp dài 140 m | Vành truyền tải, giá đo biến dạng, các nhánh dịch vụ và chỗ đỗ robot. Mép sau dành cho truyền tải về sống tàu |
| D30 · ROB | 4 nhịp dài 40 m | Điểm trung chuyển robot trước vùng đẩy. Các tuyến cấp và thu hồi đều từ phía mũi, không vòng sau vòi |

### KEEL · Hạ tầng xuyên tàu

Mỗi ga STA có khoảng 180 × 300 × 500 m theo X, Y, Z. Khoảng cao từ Y = −700 đến −400 m bao gồm kết cấu. Tầng hàng ở −650 m, sàn kỹ thuật ở −590 m, hai tuyến người ở −500 m và sảnh chuyển tầng ở −440 m. Trục nâng ở hai đầu khác nhau, có điểm treo và ray chuyển hướng. Giữ các lối kỹ thuật ngoài vùng mở cửa tàu. Xem [bảng ga, luồng và ranh giới](SYSTEMS.md).

## 4. Đối chiếu 25 công trình trên vỏ

[Mk.II ghi 25 điểm](../reference/c10/flight.json) thuộc [12 họ kiến trúc](../../src/architecture/districts.js). Chúng là đầu mối hình ảnh và dịch vụ. Bảng nối theo chức năng dưới đây chưa ngụ ý đã có đường thông vật lý hay lỗ trên giáp.

| Mã ngoài vỏ | Điểm phục vụ bên trong | Hình thức liên hệ đề xuất |
|---|---|---|
| BRG-1 | C01 | Cảm biến và tuyến quan sát có kiểm soát |
| OPS-3, OPS-1 | C01, C02 | Điều hành và dữ liệu dự phòng |
| COM-1, COM-2, COM-3 | C03 | Dữ liệu dọc thân và hai mạn |
| RES-1, RES-2 | H3P, H3M | Mốc thị giác phía trên khu dân cư |
| MED-3, MED-1 | H70 và trạm y tế địa phương | Liên lạc và tiếp nhận y tế |
| LAB-1, LAB-2 | H72, N02 | Dữ liệu đo và robot bảo trì |
| AGR-3, AGR-2, AGR-1 | A50 và mạng vườn | Cảm biến môi trường, tách khỏi thể tích vườn |
| OBS-2 | H73 | Cấp ảnh quang học và dữ liệu thời gian |
| FRT-1, FRT-2 | F03 | Điều độ hàng, khác hai khoang vào F01/F02 |
| FAB-2, FAB-3 | F04 | Thiết bị, robot và nhu cầu sửa chữa |
| GEN-3, GEN-1, GEN-2 | P30, P1P/M | Dữ liệu nguồn và bảo trì |
| THR-1, THR-3 | D1P/M, D30 | Giám sát cụm đẩy từ phía trước |

**Quy tắc xung đột.** Nếu hướng nối gần nhất xuyên qua két, hốc đẩy hay chân vòm, đổi tuyến hoặc dùng kết nối dữ liệu từ xa. Giữ vị trí công trình Mk.II. Các công trình xa vùng C2 cùng tên như AGR-3 là ví dụ cần kiểm tra trước khi vẽ đường ống.
