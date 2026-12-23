# C2 · Mặt cắt và cân bằng sơ bộ

Mô hình ý tưởng, không phải kết quả thẩm định kết cấu. X dương hướng về đuôi. Đơn vị dựng ngoài là km. Một mét trên sàn bằng 0,001 km. Bảng dưới là mặt cắt dọc quy ước, các vùng có thể chồng nhau theo chiều X nhưng khác tầng. Z của tâm khối mỗi vùng bằng 0 theo giả định hai mạn đối xứng.

| Mã và vùng | Khoảng X km | Tâm (X / Y) km | Khối lượng 10¹² kg | Áp suất, tải chính, tiếp cận và cô lập |
|---|---|---|---:|---|
| NAV dẫn đường | −12,49…−8 | −10 / 0,15 | 4 | Chân không, cảm biến và chắn va đập, robot từ CMD, ngắt bus trước |
| CMD chỉ huy | −8…−4 | −6 / 1 | 8 | Kín, dữ liệu và chỉ huy, hai thang trục kín, khóa đệm |
| HAB dân cư | −6…0 | −3 / 0,65 | 20 | Kín, sinh hoạt, hai tuyến thoát riêng, vách phân đoạn |
| AGR nông nghiệp | −2…2 | 0 / 0,6 | 9 | Kín, nước và khí, van chặn hai đầu, cầu nối HAB |
| FRT hậu cần | 1…6 | 3,5 / −0,55 | 14 | Sân chân không, cửa kín tách kho, ray bảo trì hai mạn |
| PWR năng lượng | 3…7 | 5 / 0 | 13 | Ngăn máy không người, điện và nhiệt, tay máy và cầu dao độc lập |
| TANK két | 5…9 | 7 / −0,3 | 17 | Bình áp lực trong khoang hở, nhánh van kép, giếng kiểm tra |
| DRV lực đẩy | 8…12,49 | 10 / 0,1 | 6 | Chân không, tải lực và nhiệt, tiếp cận từ phía trước khi khóa nguồn |
| KEEL sống tàu | −11…11 | 0 / −0,65 | 9 | Dầm dọc, ống vận chuyển kín bên trong, vách chặn từng phân đoạn |

```mermaid
flowchart TD
  NAV["NAV · mũi"] --> CMD["CMD · chỉ huy"]
  CMD --> HAB["HAB · dân cư"]
  AGR["AGR · nước và khí"] <--> HAB
  HAB --> KEEL["KEEL · trục kín và khung"]
  FRT["FRT · sân ngoài"] --> LOCK["Khóa khí"] --> KEEL
  PWR["PWR · nguồn"] --> BUS["Hai tuyến phân phối"]
  BUS --> KEEL
  BUS --> DRV["DRV · 8 cụm đẩy"]
  TANK["TANK · két"] --> DRV
  DRV --> FRAME["Vành truyền lực"] --> KEEL
  DRV --> LOOP["Vòng nhiệt nóng"] --> RAD["28 dãy tản nhiệt"]
  HAB --> COOL["Vòng lạnh độc lập"]
```

- Trọng tâm giả định (1450, 89,5, 0) m theo thứ tự X, Y, Z. Dầm dọc và vành ngang truyền lực từ chân đẩy. Mỗi đường phụt đi theo +X, nghiêng ra ngoài arctan(0,08). Tránh giao thông phía sau các cửa xả. Cần kiểm tra thêm góc mở luồng thực và bù mô-men bằng động cơ tư thế.
- Chọn vi trọng lực. Người ngoài tàu dùng giày từ và dây an toàn, xe bám ray, hàng dùng chốt. Nước tái chế từ HAB sang AGR, khí hồi lưu qua lọc và cô lập theo khoang. Giả định lớp nước quanh nơi trú bức xạ, giáp cách lớp đón vi thiên thạch và hai tuyến thoát tới khoang cứu sinh. Đây là sơ đồ, chưa dựng nội thất.
- Giả định nguồn điện khả dụng riêng cho đẩy 2,5 TW, hiệu suất 75%, tốc độ dòng ra 15 km/s. 24 × 10 MN cho lưu lượng 16.000 kg/s, công suất dòng 1,8 TW và nhiệt thải 0,6 TW. Giữ 1 giờ tiêu hao 57,6 triệu kg, nhỏ so với 10¹⁴ kg nên phép dự báo Δv cũ vẫn dùng khối lượng không đổi.
- Tính bức xạ một mặt bằng εσA(T⁴−3⁴), ε = 0,88. Tạm dùng 36% diện tích dài × rộng của 28 dãy ngoài, được 14,085 km². Ở 1.200 K cần 5,799 km², ở 800 K cần khoảng 29,36 km² nên thiếu. Bỏ qua tự che, tải lạnh, tổn thất nguồn và giới hạn vật liệu. Phải khảo sát nhiệt độ và góc nhìn bầu trời trước khi dùng làm cơ sở thiết kế.
- Kiểm tra bằng `node --test tests/budget.test.js`. Thay khối lượng ở `src/engineering/budget.js` và kích thước ở `layout.js` để khảo sát độ nhạy. Bố trí vật thể phụ là trang trí trong ngân sách khối lượng từng khu, chưa có dữ liệu khối lượng từng linh kiện.

### Kết quả vận hành C8–C10

| Trường hợp | Công suất đẩy | Lưu lượng | Diễn giải |
|---|---:|---:|---|
| Tắt | 0 TW | 0 kg/s | Vận tốc tích lũy giữ nguyên khi trôi |
| 42%, 8 cụm | 1,008 TW | 6.720 kg/s | Dự báo Δv một giờ 3,62 mm/s |
| 42%, 7 cụm | 0,882 TW | 5.880 kg/s | Có lực ngang và mô-men lệch |
| 42%, 7 cụm, nguồn 0,6 TW | 0,600 TW | 4.000 kg/s | Tối đa 28,57% mỗi cụm còn hoạt động |
| 100%, 8 cụm | 2,400 TW | 16.000 kg/s | Mô-men Z +8,413 GN·m chưa bù |

`node scripts/audit-flight.js` dò năm tia trên mỗi miệng vòi, dọc trục nghiêng của chính cụm đó, từ mặt ngoài vỏ bảo vệ tới 6 km. Tâm và bốn điểm cách tâm 0,14 lần tỷ lệ cụm đều thông thoáng trên hình học tĩnh. Phép thử chưa tính độ mở dòng, nhiệt xâm nhập, trường điện từ, xoay khớp hoặc vật thể di động. Tổng khối lượng và trọng tâm ở C4–C10 vẫn là giả định theo vùng của C2.
