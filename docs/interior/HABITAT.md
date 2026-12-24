# 02 · Nhà ở và đời sống trong vi trọng lực

[Hồ sơ I0](README.md) · [Địa điểm](LOCATIONS.csv) · [Tuyến dịch vụ](SYSTEMS.md)

## 1. Một khu phố phục vụ 1.000 người

Chọn **H3P** làm khu tham chiếu. Khu này gần ga K04, trung tâm học tập H71 và trục tới bệnh viện H70. Hai mạn dùng chung lưới phòng nhưng khác mốc định hướng, lịch sinh hoạt và nhóm nghề nghiệp. Mỗi cư dân có một chỗ ngủ riêng, kể cả người làm việc theo ca.

| Cặp khu | Ga | Đặc trưng không gian chung, không hạn chế quyền cư trú |
|---|---|---|
| H1P và H1M | K02 | Đổi ca chỉ huy, phòng yên tĩnh, phòng liên lạc gia đình |
| H2P và H2M | K03 | Xưởng học nghề, thư viện công cụ, sửa đồ gia dụng |
| H3P và H3M | K04 | Trường học, sân tập, nơi gặp mặt và nhà hát nhỏ |
| H4P và H4M | K05 | Hỗ trợ phục hồi, nơi nghỉ của người chăm sóc và dịch vụ y tế |
| H5P và H5M | K06 | Khu bếp, lớp học thực phẩm, trạm nhận hàng từ vườn |
| H6P và H6M | K07 | Điều phối hậu cần, kho dùng chung và trung tâm điều chuyển ca |

### Tầng và cao độ của H3P

Hộp nhà ở dài 120 m, rộng 100 m, cao 60 m. Từ tâm (−3.500, 650, +1.200) m, mặt dưới ở Y = 620 m. Mỗi tầng có bước cao 6 m, dự trù 4,2 m cho không gian sử dụng và 1,8 m cho kết cấu, đường ống và khoang tiếp cận. Tên gọi sàn, trần và trên dưới biểu thị hướng quy ước.

| Tầng | Y đáy, m | Công năng và số lượng dự kiến | Tổ chức chính |
|---|---:|---|---|
| L00 | 620 | 2 trạm dịch vụ tách nhau, 1 kho sạch, 1 kho trả, 2 phòng kỹ thuật | Đầu nhận kiện riêng, thiết bị có thể đổi từ phía kỹ thuật |
| L01 | 626 | 2 sảnh A/B, 1 quầy hỗ trợ, 1 điểm thư tín, 1 chợ nhỏ, 2 phòng họp cư dân | Người đổi tuyến không đi qua tầng ngủ |
| L02 | 632 | 25 cụm ở, 250 chỗ | Ưu tiên đường ngắn tới dịch vụ và phòng dễ tiếp cận |
| L03 | 638 | 25 cụm ở, 250 chỗ | Tầng mẫu, cụm G13 là điểm đến đầu tiên của tuyến tham quan |
| L04 | 644 | 25 cụm ở, 250 chỗ | Hộ gia đình có thể dùng hai phòng kề nhau qua vách nối có kiểm soát |
| L05 | 650 | 25 cụm ở, 250 chỗ | Dải yên tĩnh cho người nghỉ trái ca, có buồng đệm âm |
| L06 | 656 | 6 lớp × 24 chỗ, 2 nhà trẻ × 16, 1 thư viện, 2 phòng thực hành | Tách đường giao nhận vật liệu học khỏi lối đón trẻ |
| L07 | 662 | 2 phòng ăn × 125 ghế, 2 bếp, 1 khu thể thao, 2 phòng đa năng | Ăn theo bốn lượt nếu đủ 1.000 người. Tách bếp nóng khỏi khu vận động |
| L08 | 668 | 2 phòng khám, 4 chỗ theo dõi, 1 phòng cách ly, 1 phòng tư vấn, 1 điểm chuyển cáng | Nối cả hai lõi, ưu tiên lộ trình trực tiếp tới H70 |
| L09 | 674 | 2 khu trú tạm A/B, 2 kho dự phòng, 2 phòng điều phối, lối kỹ thuật trên cùng | Mỗi khu giữ riêng liên lạc, điện và dịch vụ thiết yếu |

Diện tích danh nghĩa 12.000 m²/tầng, 120.000 m²/khu, 1.440.000 m² cho 12 khu đã gồm hành lang, thiết bị, dịch vụ và diện tích chưa chia phòng. Không coi 120 m²/người là diện tích phòng riêng. Nếu chỉ có 9.600 người, sử dụng 80% số chỗ và giữ 2.400 chỗ dự phòng. Nếu tăng lên 15.000 người, thiếu 3.000 chỗ và phải tính lại toàn bộ dịch vụ, tuyến, tải và vị trí trước khi thêm nhà.

## 2. Mặt bằng mẫu và quy tắc đánh số

![Mặt bằng H3P tầng 03 và chi tiết cụm G13 có 10 phòng, hai cửa vào khoang chung](DECK.svg)

- Tọa độ cục bộ `u` dọc +X, `v` dọc +Z, tính từ góc có X và Z nhỏ nhất. Trên sơ đồ, +X sang phải, +Z xuống dưới. Không đảo số phòng khi đổi mạn.
- Vành ngoài 10 m bao quanh hình chữ nhật 100 × 80 m. Lõi A ở góc (0…10, 0…10), lõi B ở (110…120, 90…100) m. Dành phần còn lại cho đường vòng, tủ đồ chung, vệ sinh, giặt, phòng trực và khoang máy. Giữ lối vòng khi đóng tủ phục vụ.
- Lưới 5 cột × 5 hàng, bước 20 × 16 m. Với cột c và hàng r đánh từ 0, số cụm là `1 + 5r + c`. Góc đầu cụm ở `(12 + 20c, 12 + 16r)` m. Hộp cụm 16 × 12 m, chừa 4 m giữa các cụm. Hai đầu khoang chung dẫn ra hai lối khác nhau.
- Trong cụm, năm phòng R01–05 ở phía −Z và năm phòng R06–10 phía +Z. Đọc mỗi hàng theo +X. Mỗi ô 3,2 × 4 m theo lưới trục. Khoang chung 16 × 4 m nằm giữa. Mỗi ô có một cửa vào khoang chung, nên hai tuyến độc lập bắt đầu **từ khoang chung**, vẫn còn điểm đơn tại cửa ô ngủ.
- Một tầng có 3.200 m² ô riêng, 1.600 m² sinh hoạt cụm, 3.200 m² khe lưu thông trong lưới và 4.000 m² vành ngoài. Tổng 12.000 m². Kiểm tra lại thông thủy sau khi đặt vách.

**Ví dụ tìm đúng phòng.** G13 có c = 2, r = 2. Góc đầu ở (52, 44) m. R04 chiếm u = 61,6…64,8 và v = 44…48 m. Trên H3P, tâm mặt sàn R04 ở (−3.496,8, 638, 1.196) m. Đây là mốc kiểm tra hướng và tỷ lệ, chưa có tọa độ mắt camera.

## 3. Thiết kế phòng trong vi trọng lực

| Không gian | Bố cục và đồ dùng | Chi tiết cần nhìn thấy khi dựng sau này |
|---|---|---|
| Ô ngủ | Túi ngủ neo về một bên, bàn gập, hốc đồ cá nhân, tấm riêng tư, đầu cấp và hồi khí tách nhau | Tay bám hai độ cao, đèn đọc cục bộ, nút gọi, số phòng. Không đặt đồ tự do chắn cửa |
| Cụm gia đình | Hai ô kề có thể ghép chức năng, giữ cả hai cửa. Bàn sinh hoạt có điểm neo, hốc cất vật dụng kín | Bảng giờ riêng, tranh gắn chìm, rèm thay bằng cánh trượt. Không giảm số lối tiếp cận |
| Vệ sinh và giặt | Bố trí 10 cụm dịch vụ ở vành mỗi tầng ở, mỗi cụm phục vụ 25 người, có ô riêng tư và ô hỗ trợ | Thiết bị thu gom kín, chỗ giữ cơ thể, khoang khô sạch độc lập, tín hiệu đang dùng |
| Ăn uống | Khay gài, chỗ nối túi đồ uống, ghế có đai, đường trả khay tách quầy phát | Đồ vật có vị trí khóa. Mùi và tiếng từ bếp không tràn về khu ngủ |
| Giáo dục | Lớp mẫu 12 × 9 m, 24 điểm neo linh hoạt, vùng trình diễn phía trước, hai cửa bên | Vách viết có gờ, tủ đồ khóa, chỗ chờ hỗ trợ. Nhóm trẻ có tuyến về sảnh không qua xưởng |
| Vận động | Vùng tập dây cản, thiết bị neo khung, khoảng đệm chuyển động, phòng yên tĩnh ở phía đối diện | Nhìn rõ vùng vật thể chuyển động. Không treo vật sắc ở đường trôi |
| Thương mại và sinh hoạt | Quầy hàng hốc sâu có lưới giữ, nơi đổi đồ, thư viện dụng cụ, ô liên lạc riêng, phòng lễ và tưởng niệm | Mốc địa phương làm điểm hẹn. Trưng bày mẫu gắn cố định, có vị trí trả hàng |
| Trú tạm | Hai miền ở L09, mỗi miền dành 4.800 m² danh nghĩa cho tối đa 600 vị trí trong bài thử. Phần còn lại dành cho dịch vụ | Điểm bám, số ô, liên lạc cục bộ, vật tư riêng. Chưa chốt thời lượng, tải chắn hoặc thời gian tập kết |

**Tình huống khó.** Hai nơi trú trong một khu có tổng 1.200 vị trí, nhưng mất một nơi chỉ còn 600. Với 1.000 người, cần chuyển 400 người. Có thể thử phân 200 người tới mỗi khu trong hai khu còn nguyên khác nếu cả hai còn đủ 200 vị trí trống và có tuyến sử dụng được. Không tự đánh dấu thành công khi thiếu đường đi hoặc chỉ biết tổng số chỗ toàn tàu. Mất cả tầng L09 là một tình huống khác phải tính riêng.

## 4. Dịch vụ liên khu

- **Y tế H70.** L01 chia khu tiếp nhận thường và luồng cần cách ly. Dành 4 phòng đánh giá, 8 vị trí theo dõi, hai cụm can thiệp độc lập ở L03 và 2 tầng × 24 chỗ lưu bệnh. Giường có neo nhiều phía. Thang cáng tiếp cận cả hai lõi. Đường đồ đã dùng quay về khu xử lý riêng. Số lượng là đầu bài bố trí, chưa có mô hình nhu cầu y tế.
- **Học tập và văn hóa H71.** Sảnh công cộng tiếp cận từ hai mạn. Hai phòng trình diễn có vách ghép, không gian đọc riêng và phòng làm việc chung bao quanh một vùng sáng trung tâm. Mô phỏng ngày đêm bằng trần phát sáng ghi rõ giờ tàu. Khu yên tĩnh không nằm trên tuyến phân phối.
- **H72 và H73.** H72 chia phòng học với thiết bị thực hành bằng vách quan sát. H73 có một trục nhìn kéo dài từ sảnh tối tới màn sao, ô dữ liệu ghi nguồn OBS-2 và thời điểm thu. Người tham quan có thể trở ra bằng lối thứ hai. Chỉ dùng cửa nhìn thật sau khi đối chiếu vỏ.
- **Hoạt động theo ca.** Dùng ba nhóm làm việc lệch nhau tám giờ trong kịch bản thử, không áp đặt mọi cư dân cùng giờ. Chạy thử giờ vào lớp trùng đổi ca, giờ giao thực phẩm, và giai đoạn giảm tải đêm. Ưu tiên giữ ánh sáng định hướng ngoài phòng ngủ.

## 5. Vườn và chuỗi thực phẩm

Một khối FARM dài 240 m, rộng 160 m. L00 nhận nước và vật tư, L01–04 là bốn tầng trồng, L05 kiểm tra đèn, thu hồi ẩm và điều khiển. Từng tầng trồng chia bốn ô 100 × 60 m, dải còn lại cho thao tác, kỹ thuật và đường vòng. Giá kín giữ vùng rễ, nước và vật tư. Mỗi ô có mã và điểm quan sát ngoài vách.

| Bước | Nơi làm việc | Luồng cần tách |
|---|---|---|
| Phân phối | A50 → L00 từng khối | Nước đã xác nhận tách khỏi nước hồi |
| Theo dõi vườn | Bốn ô mỗi tầng, hai nhánh kỹ thuật | Lối khách và đường xe thay giá riêng |
| Thu hoạch | Đệm chuyển hàng → A51 | Kiện đạt yêu cầu đi kho sạch, kiện chờ kiểm tra vào ô giữ |
| Phục vụ | A51 → đầu hàng tại ga → L00 khu ở → L07 | Tải sạch tách khay trả và vật dụng hỏng |
| Thu hồi | L00 → F05 hoặc A50 tùy loại | Vật rắn, nước và linh kiện có đường về riêng |

Tám khối × bốn tầng × bốn ô × 6.000 m² = **768.000 m² mặt bằng ô trồng**, tức 64 m²/người ở kịch bản cơ sở. Chưa tính số lớp giá, năng suất, khẩu phần, chiếu sáng, dự trữ hay suy giảm theo thời gian. Nếu cô lập một khối, còn 672.000 m². Khả năng tự cung cấp vẫn là câu hỏi mở.

## 6. Ba hành trình để kiểm tra bản thiết kế

1. **Học sinh tại H3P.** Từ R04 ra khoang G13, đến lõi A lên L06, trở lại qua lõi B. Khi một đoạn hành lang đóng, biển dẫn đường phải thay đổi, không đẩy trẻ qua xưởng hoặc vào kho hàng.
2. **Người cần hỗ trợ.** Từ L08 của H4M đi tuyến cáng tới K05 rồi H70. Kiểm tra đủ khoảng xoay ở hai đầu, điểm chờ kín và khả năng trở lại nếu sảnh tiếp nhận đóng.
3. **Người trực đêm.** Đi từ H1P-L05 tới C01 qua K02 và K01. Khu ngủ giữ đèn dịu trong khi sảnh đổi ca sáng hơn. Khách cùng tàu dừng ở sảnh kiểm soát, không vào phòng chỉ huy.
