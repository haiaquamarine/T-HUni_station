# 06 · Quyết định, kiểm tra và vấn đề mở

[Hồ sơ I0](README.md) · [Lộ trình](ROADMAP.md) · [Giới hạn kế thừa](../TECHNICAL_LIMITATIONS.md)

## Nhật ký I0 · 24/12/2026

- Nhánh nguồn `feature/thuni-mkii-cinematic` tại [fdf1365](https://github.com/haiaquamarine/T-HUni_station/commit/fdf1365dabff1d0c019504b3fe42549f02813351). Nhánh làm việc `feature/thuni-mkiii-interior`.
- Phạm vi gồm thư mục `docs/interior/` và liên kết từ README. Các tệp CSV, SVG là tài liệu quy hoạch. Trình xem không đọc chúng. Không thay đổi mã chạy, phụ thuộc, dữ liệu gốc, tài sản, kịch bản phim và các bài kiểm thử. Chưa tạo cảnh 3D nội thất.
- Thiết kế mô tả toàn tàu ở cấp công năng và quan hệ. Có mặt bằng mẫu chi tiết cho nhà ở, bố cục sảnh và phòng chỉ huy. Bản vẽ thi công, từng đường ống, vách và cửa của mọi phòng chưa có. Phần đó cần dữ liệu I1 và I2.

## 1. Các quyết định có thể sửa

| Quyết định | Cơ sở chọn | Khi thay đổi cần kiểm tra lại |
|---|---|---|
| Giữ vi trọng lực của C2 | Phù hợp hệ tọa độ, sàn bảo trì và ngoại thất hiện tại | Nếu thêm trọng lực nhân tạo, phải khảo sát kết cấu, giao thông, vùng quay, khớp nối và phương án thoát. Chưa có vành quay |
| Mốc 12.000 cư dân, chia đều hai mạn | Tính được số chỗ, số khu, giờ cao điểm và một sự cố khu phố với số nguyên | Kích thước dân số, nhóm tuổi, lượt khách, số nhân viên, thời gian hành trình và nhu cầu riêng chưa được chủ dự án chốt |
| Khối kín phân bố theo cụm | Hạn chế số phòng phải hiển thị và tách được sự cố từng miền trong kịch bản | Phải tính lại vách, cửa, nhiệt và lối ra nếu ghép các cụm thành một thể tích chung |
| Đặt F01 lùi vào trong thân | Tránh đồng nhất bệ con thoi ngoài chân không với sảnh kín sâu trong tàu | Phải kiểm tra vị trí van, đường chuyển tiếp, gân vỏ và ray. Cho phép dùng chuyển cảnh nếu chưa xác định lối hợp lệ |
| Mô tả 25 đầu mối kiến trúc bằng liên hệ chức năng | Các công trình C4 không nhất thiết nằm ngay trên vùng C2 cùng tên | Không lấy tọa độ đỉnh vòm làm tâm phòng và không dịch vòm để khớp phòng |
| Vùng máy chủ yếu có robot, khu có người dừng tại T30 | Bảo toàn vùng đẩy và điểm tiếp cận từ phía trước theo C2 | Nếu cần ca trực tại máy, thiết kế lại vùng kín, lối vào và năng lực cứu hộ |

## 2. Kiểm tra sơ bộ đã thực hiện

| Phép kiểm | Kết quả I0 | Giới hạn kết luận |
|---|---|---|
| Bảng tọa độ | 66 ID duy nhất, 9 vùng, 25 loại chức năng. 46 P, 5 B và 15 V | Phân loại theo hộp, chưa gán áp suất từng buồng |
| Hộp theo trục | 2.145 cặp xét chồng lấn, 0 cặp chồng thể tích. Tổng thể tích hộp 906.116.800 m³ | Bao gồm ga, khoảng kết cấu, thiết bị và chân không. Chưa bao gồm cầu nối. Không dùng làm thể tích không khí hoặc diện tích ở |
| Đối chiếu tiết diện | 66 × 3 × 9 = 1.782 điểm trong đường bao lấy mẫu. Khoảng cách phẳng nhỏ nhất xấp xỉ 321,5 m tại F01/F02 | Chỉ là khoảng cách tới đa giác Y–Z ở cùng X. Chưa chứng minh khoảng hở nhỏ nhất trong không gian hay phù hợp với lớp vỏ thật |
| Sức chứa | 12 × 4 × 25 × 10 = 12.000 chỗ. Cụm ngủ, khoang chung, khe lưu thông và vành ngoài cộng đúng 12.000 m²/tầng | Chưa trừ vách, ống và diện tích bắt buộc cho thiết bị |
| Bản đồ ga | 13 ga liên tiếp, 12 khoảng, chênh X hai đầu 13.700 m. K10 đến K04 là 7.000 m | Chưa có mạng vận chuyển thực thi hoặc kiểm chứng năng lực thoát |
| Hai sơ đồ | Kiểm tra cú pháp, hiển thị và khung chữ trong Chromium | Bản đồ dọc phân hàng theo chức năng. Mặt bằng H3P là tầng mẫu |
| `npm run check` | 20/20 kiểm thử Node đạt, build đạt, 9/9 ảnh C10 trùng RGB. Kiểm tra giao diện máy tính, toàn màn hình, vận hành, phim và cảm ứng giả lập đạt | Linux, Node 24.24.0, Chromium 158.0.8127.0. Vite vẫn cảnh báo gói JS trên 500 kB. Chưa kiểm tra GPU đích hay chạy lại toàn bộ quy trình C12 |

### Cách tái lập phép kiểm mặt cắt

1. Đọc [bảng CSV](LOCATIONS.csv) theo mét. Tạo khoảng mỗi trục bằng tâm cộng trừ nửa kích thước. Với từng cặp, nếu khoảng cách tâm trên cả ba trục nhỏ hơn tổng hai nửa kích thước tương ứng, ghi chồng thể tích. Hộp chạm biên cần xét thêm dung sai ở I1.
2. Với mỗi hộp, xét X nhỏ nhất, tâm, X lớn nhất. Ở mỗi X, gọi `hullPoint(X / 1000, 2πi / 720)` trong [hull.js](../../src/hull.js) với i từ 0 đến 719, giữ tùy chọn hốc mặc định. Đổi Y, Z về mét và nối kín đa giác. Chỉ tính số trên đường biên có sẵn.
3. Dùng tích Descartes của ba giá trị nhỏ nhất, tâm, lớn nhất ở Y và Z để được chín điểm. Kiểm tra trong/ngoài bằng số lần tia cắt biên, đo khoảng cách ngắn nhất đến từng đoạn trong mặt phẳng. Điểm gần biên nhất đã quan sát là `(3410, −924, ±5470)` m.
4. Ghi lại các điểm xấu nhất theo tên hộp. Lặp lại sau mỗi lần dịch vị trí. Trước khi duyệt bố trí thật, tăng mật độ cắt ở chỗ cong, cộng vùng cấm và kiểm tra tuyến nằm giữa các hộp.

## 3. Việc còn mở và điều kiện dừng

| Mã | Vấn đề | Cần kết quả ở mốc |
|---|---|---|
| Q01 | Chốt dân số, thời gian hoạt động, khách, mức dự phòng, nhu cầu y tế và giáo dục. Xác nhận có tiếp tục dùng vi trọng lực | I1 trước khi cố định công suất dịch vụ |
| Q02 | Độ dày vỏ, cột, vành và đường ống chưa được trừ. Tâm khối lượng vùng C2 không phải tâm hình học phòng | I1 trước khi khóa chỗ và tải |
| Q03 | Từ bệ ngoài tới F01 thiếu tuyến thực. Chưa biết có thể đi xuyên thân ở đâu, chưa có cửa tương ứng của F02 | I2 trước khi mô tả hành trình liền mạch. Nếu thiếu, giữ hai cảnh riêng |
| Q04 | Hai lối từ cụm ở có thể dùng chung sảnh, vách, điện hoặc đường hồi. Mỗi ô riêng chỉ có một cửa | I2 trước khi gọi lối ra độc lập trong mọi tình huống |
| Q05 | Chưa xác minh số chỗ trú khi mất cả tầng, số phương tiện cứu sinh, khả năng tiếp cận khi thiếu điện, tải bức xạ và thời gian tập kết | I2 lập sơ đồ dự phòng, I10 thử các điểm hỏng đồng thời |
| Q06 | Chưa có dự báo sinh tồn, khẩu phần, phân bổ nguồn dân dụng, tải lạnh, nhiệt và dự trữ. Chưa bù mô-men C2 | I1 tách ngân sách, I7–I9 kiểm tra trước tích hợp |
| Q07 | Ga K10 tập trung nhiều luồng, có thể quá tải khi đóng một nhánh. Chưa tính thời gian vào ga, gia tốc và chuyển tầng | I5 đo xếp hàng và tuyến thay thế |
| Q08 | Chưa biết chi phí bộ nhớ của cảnh nội thất, độ trễ chuyển vùng, độ chính xác tầm tay và thiết bị mục tiêu | I4 đo mẫu, I11 đo lại. Không xóa giới hạn C11 |
| Q09 | Không bảo đảm khớp tầm nhìn cửa sổ với các mái ngoài. Cần ảnh đối chiếu và quyền sử dụng cho bất kỳ tài sản bổ sung | I8 và I11 trước khi đưa vào phim |
| Q10 | Các lệnh mô phỏng trong phim và người dùng có thể cùng điều khiển một hệ thống | I3 chốt quyền ghi trạng thái, I10 thử chuyển chế độ, I12 thử khôi phục |

**Ghi tiến độ lần sau.** Với mỗi vấn đề, bổ sung ngày, mã giai đoạn, commit vào, bằng chứng, kết luận, rủi ro còn lại và tiêu chí mở lại. Một số đo hình học đạt không tự đóng một vấn đề về vận hành.
