# T-HUni Mk.III · Thiết kế nội thất tàu định cư

**Hồ sơ I0, atlas I1–I10, 3D I4–I10 và bản thử I11–I12 · 24/12/2026**

Nhánh `feature/thuni-mkiii-interior` kế thừa [Mk.II tại fdf1365](https://github.com/haiaquamarine/T-HUni_station/commit/fdf1365dabff1d0c019504b3fe42549f02813351). I0 chỉ gồm tài liệu, bảng tọa độ và sơ đồ phẳng. Từ mốc I1–I10, mở **Nội thất 2D** trong [trình xem Mk.II](../HUONG_DAN_SU_DUNG.md) hoặc tạo bản riêng bằng `npm run interior`. Đọc [hướng dẫn thực hành](IMPLEMENTATION.md) để phân biệt chức năng đã chạy với đề xuất thiết kế.

**Bản dựng 3D** mở từ **Nội thất 3D** trong Mk.II hoặc **Khám phá 3D** trong atlas tích hợp. Xem [cách thử tuyến 07 → K10 → K04 → R04](WALK.md), [số đo](evidence/walk/metrics.json) và [giới hạn](REVIEW.md).

**[Hướng dẫn I11–I12](RELEASE.md)** có cách chọn tệp, so đèn và chụp PNG, xem 90 giây phim, nhập GLB, chạy lại kiểm thử và quay về phiên bản trước.

## Bức tranh tổng thể

Một người vừa xuống con thoi tại Sân 07 sẽ thấy cửa khoang chính vẫn đóng. Trên bản thiết kế, người đó đi theo lối hành khách riêng đến trạm tiếp nhận F01, đổi tuyến ở ga K10, xuống K04 rồi đi theo trục nâng đến khu H3P. Từ sảnh L01 có thể đi lên nhà ở L03, đến lớp học L06 hoặc sang khu y tế H70. Trong khi đó, hàng từ cùng chuyến tàu đi qua khóa hàng, tới kho F03 rồi mới vào tuyến vận chuyển kín. Hai hành trình chỉ gặp nhau ở điểm giao nhận được kiểm soát.

Đây là cách tổ chức một thành phố nhỏ bên trong thân tàu rất lớn. **Phần có người ở được chia thành các cụm kín độc lập**, nối bằng hành lang và tàu nội bộ. Phần còn lại dành cho kết cấu, khoang chân không, cụm máy, ghép nối, vùng đệm và khoảng chưa phân bổ. Mỗi khoảng tối sau một cửa sổ trên vỏ chưa mặc nhiên là một phòng ở.

![Chín vùng dọc thân theo vị trí X và 13 ga đề xuất](SPINE.svg)

## Đọc theo nhu cầu

| Bạn muốn biết | Nơi tra cứu |
|---|---|
| Vùng nào nằm ở đâu, ở tầng nào, có những phòng nào? | [01 · Bản đồ và chương trình không gian](ATLAS.md) · [Bảng 66 vị trí](LOCATIONS.csv) |
| Bên trong một khu phố, căn ở, bệnh viện, trường học và vườn trồng trông ra sao? | [02 · Nhà ở và đời sống](HABITAT.md) · [Mặt bằng tầng ở](DECK.svg) |
| Từ Sân 07 đi vào thế nào? Người, hàng và robot dùng tuyến nào? | [03 · Giao thông, khóa khí và vận hành](SYSTEMS.md) |
| Hình ảnh, ánh sáng, biển chỉ dẫn và cách khám phá nội thất sẽ ra sao? | [04 · Mỹ thuật và trải nghiệm](EXPERIENCE.md) |
| Làm phần nào trước, kiểm tra thế nào, lúc nào được chuyển giai đoạn? | [05 · Lộ trình I0–I12](ROADMAP.md) |
| Đã kiểm tra gì, giả định nào còn mở? | [06 · Quyết định, số đo và việc còn mở](REVIEW.md) |

## Ba mức độ chắc chắn

| Mức | Dữ liệu và cách dùng |
|---|---|
| **Kế thừa** | Trục, tỷ lệ, hình dáng, vị trí Sân 07, các cụm đẩy, 9 vùng C2, cơ chế vi trọng lực, cách điều khiển và đầu ra Mk.II. Mọi thay đổi phải có lý do riêng |
| **Đề xuất I0** | Toàn bộ số phòng, người, kích thước nội thất, tuyến, công năng, nhịp vận chuyển, màu sắc và hành vi mới. Các số này dùng để thiết kế và đặt bài kiểm thử |
| **Cần xác nhận** | Khả năng sinh sống dài hạn, cấp điện dân dụng, tải nhiệt, kết cấu chịu áp, thoát hiểm, tiếp cận người khuyết tật, tính khả thi của các tuyến xuyên vỏ. Không dùng hồ sơ này để chế tạo hoặc vận hành phương tiện thực |

### Các con số giúp đọc đúng tỷ lệ

- **25 × 15 × 7,5 km** là kích thước danh nghĩa toàn tàu có cả phần nhô ra. Vỏ thay đổi tiết diện, thu hẹp ở mũi và có hốc ở đuôi. Không lấy tích ba kích thước làm thể tích ở.
- **12.000 người** là tình huống thiết kế ban đầu, tính cả kíp vận hành trong số cư dân. Chọn 12 khu phố để phân bổ đều hai mạn và thử được tình huống khóa một khu. Không suy dân số từ số đèn cửa sổ. Khách qua đêm phải có chỗ trống trong tổng này.
- **12 khu × 4 tầng ở × 25 cụm × 10 chỗ** tạo ra 12.000 chỗ ngủ. Tầng dịch vụ, giường bệnh và chỗ trú tạm không cộng thêm dân số.
- **13 ga** từ X = −7,60 đến +6,10 km, với hai tuyến người và tuyến hàng riêng. Sống tàu tiếp tục về hai đầu cho kết cấu và thiết bị. Chưa chọn động cơ vận tải nội bộ.
- **66 hộp giới hạn bố trí**, 9 vùng, 25 loại chức năng trong bảng. Một hộp có thể chứa hàng trăm phòng. Các tuyến dài, cầu nối, lớp chắn và hệ thống phụ là hạng mục riêng. Chưa chia kín toàn bộ thể tích thành từng ô.

### Ranh giới với Mk.II

Giữ [phân vùng, khối lượng và tải C2](../ENGINEERING.md), [mốc hình học C0](../DESIGN_SPEC.md), [hệ thống C1–C10](../MKII.md), [LOD và quy trình C11–C12](../PRODUCTION.md). Bản 2D giữ trọng tâm, nguồn cấp cho động cơ, vỏ, màu đèn, đường máy, các bài kiểm thử cũ và ảnh chuẩn. Mã tích hợp chỉ mở bản đồ, đọc thông số, tạm dừng và tiếp tục trình xem.

**Phạm vi tiếp theo** còn phụ thuộc [các vấn đề mở](REVIEW.md). I4–I10 đã có mẫu 3D theo từng khu vực. [I11–I12](RELEASE.md) đã có bản thử, còn chờ nghiệm thu trên phần cứng đích.
