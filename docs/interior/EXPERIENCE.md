# 04 · Mỹ thuật, giao diện và cách khám phá

[Hồ sơ I0](README.md) · [Các phòng](ATLAS.md) · [Tình huống thử](SYSTEMS.md) · [Lộ trình](ROADMAP.md)

**Phạm vi đề xuất I0.** Đối chiếu với [bảng chức năng và phim thực tế I11–I12](RELEASE.md). Xem [các điều khiển 3D đã triển khai](WALK.md). Xem [atlas đang chạy](IMPLEMENTATION.md) để tra tên nút trên bản 2D. Các tên nút dưới đây dành cho thiết kế sau này. [Hướng dẫn sử dụng Mk.II](../HUONG_DAN_SU_DUNG.md) vẫn là tài liệu đúng cho phiên bản có thể chạy hôm nay.

## 1. Nhìn từ bên ngoài vào

Vỏ [Mk.II](../reference/c10/overview.png) có màu kim loại xám, cửa sổ ấm, tín hiệu xanh ở vùng động cơ. Giữ vật liệu này ở mép chuyển tiếp. Từ [sân nhận hàng](../reference/c10/flank.png) đi vào, lớp chịu mài mòn dần chuyển sang vách kín, rồi tới lớp tiêu âm và tay vịn ấm ở nơi có người. Đặt thiết bị nơi có đường bảo trì, không phủ đồng đều mọi mặt bằng chi tiết ngẫu nhiên.

| Nơi | Hình khối và vật liệu | Ánh sáng, mốc dễ nhớ | Dấu vết vận hành |
|---|---|---|---|
| NAV | Đốt hẹp, nắp che thay được, hợp kim tối | Đường phản quang và mã đầu dò, thấy qua camera robot | Vết va chạm ở mép ngoài, mặt cảm biến được che |
| CMD | Bàn bản đồ thấp, vách cong nhẹ, kim loại mờ, đệm ghế | Dải trắng dịu trên bàn, chỉ báo lam, vòng mũi tàu trên vách | Giắc dữ liệu, ghế neo và dấu tay ở tay vịn |
| HAB | Góc bo, tấm tiêu âm, vải cố định và bề mặt ấm | Ánh sáng đổi theo giờ tàu. Biểu tượng riêng từng khu, tên phố và số nhà | Đồ cá nhân có chốt, nhãn trường, lịch trực, ô cây kín |
| Y tế và học tập | Mặt liền dễ vệ sinh, tủ chìm, vách viết hoặc rèm kín cố định | Sáng đều có thể giảm cục bộ. Không chiếu cảnh báo chói vào phòng nghỉ | Chỗ chuyển cáng, bến sạc, hồ sơ hư cấu không chứa thông tin thật |
| AGR | Dãy giá sâu, đường ống nhận diện theo dịch vụ, cửa kính quan sát | Mảng xanh thật từ cây, đèn giá và đèn lối đi tách mạch | Mã ô, đồng hồ kiểm tra, giá đang bảo trì có che chắn |
| FRT | Dầm lớn, sơn tối, vạch hổ phách và tấm chịu xước | Biển TH/07, số bến và cột đèn ghép nối | Mòn theo ray, mép chốt và góc kiện. Giữ trống vùng di chuyển |
| PWR | Tủ đổi nguồn theo cặp, bó cáp có khay, khoang tháo mô-đun | Trắng lạnh, mạch A và B có cả hình và chữ | Mặt bích có số, khoảng kéo thiết bị, nhãn khóa |
| TANK | Giá cong ôm két, khoảng tối dài giữa các cụm | Tên nhánh, mũi tên về phía mũi, đèn kiểm tra theo đoạn | Robot neo vào ray, không có cửa sổ phòng ở trong vách két |
| DRV | Vành chịu lực, vật liệu sẫm, mép bị biến màu nhiệt | Chỉ báo xanh nhạt, đèn kỹ thuật cục bộ | Dấu kiểm tra, chỗ thay thiết bị. Không để ánh vòi xuyên lớp chắn |
| KEEL | Gân kết cấu lặp theo nhịp, đường ray và vách phân đoạn | Mã ga lớn, chỉ hướng −X và +X, viền sáng nhận biết điểm chuyển tầng | Khoang chờ, vị trí neo cáng và tủ cứu trợ |

**Bộ chi tiết chung.** Dùng lưới lắp ghép 0,2 m cho vách nhỏ và 2 m cho khoang lớn. Có bộ cửa thường, cửa áp lực, khung khóa, cửa bảo trì, bề mặt gắn dụng cụ, tay bám, tủ, ghế, nguồn sáng, bến hàng và ký hiệu. Cạnh lớn đọc được từ sảnh, mối nối đọc được từ 5 m, mã thiết bị và ốc chỉ rõ ở tầm tay. Mỗi bộ có bản chi tiết, bản giản lược và mô tả 2D. Dùng lại nguồn đã có quyền sử dụng và ghi thay đổi cho tài sản mới.

### Ba phòng cần đọc được ngay cả khi tắt màu

1. **F01-L02.** Người vừa qua khóa nhìn thẳng thấy số 07 và bảng đi K10. Hai nhánh sảnh có cửa khác hình. Nhìn chéo qua kính bên trong thấy tầng hàng thấp hơn, sau vách kín. Không tạo tầm nhìn xuyên lớp vỏ hiện có.
2. **H3P-L03-G13.** Khi mở cửa R04 thấy một khoang chung sáng, bàn có điểm gài và hai hướng ra ngoài. Hai đầu có mũi tên về A hoặc B. Trần cong và nhãn tầng duy trì hướng nhìn khi người dùng xoay.
3. **C01-L05.** Tiền cảnh có tay bám và ghế, trung cảnh là vị trí trực, hậu cảnh là ảnh cảm biến. Tắt màn hình vẫn nhận ra chức năng qua bố cục ghế và bàn. Chỉ báo phải phân biệt dữ liệu trực tiếp, dữ liệu mô phỏng và hình lưu.

## 2. Điều hướng đề xuất

Giữ **Ngoại thất** làm trang mặc định. Nội thất sẽ được mở chủ động, theo nhánh giao diện riêng. Trên điện thoại, ưu tiên thao tác chọn đích và đổi chặng. Không yêu cầu người mới tự điều khiển trong vi trọng lực ngay khi vào.

| Chế độ dự kiến | Việc người xem làm | Quy tắc |
|---|---|---|
| Bản đồ | Chọn X, mạn, vùng, ga, tầng hoặc mã phòng | Hiện vị trí, tình trạng tuyến, phân loại P/B/V, quyền tiếp cận và phần chưa thiết kế |
| Mặt cắt | Dời lát cắt dọc, ngang hoặc theo tầng, bật từng lớp | Cắt riêng trong chế độ phân tích. Đánh dấu rõ vùng trống, vách kín và lớp đang ẩn. Không mở cửa mô phỏng |
| Theo tuyến | Chọn đích, xem các chặng và chuyển ga, quay lại điểm trước | Mỗi chặng ghi khoảng cách, thời gian ước tính, đường thay thế và lý do bị chặn. Chuyển nhanh phải có nhãn |
| Tầm người | Quan sát ở tầm mắt, bám tay vịn hoặc di chuyển chậm dọc lối hợp lệ | Đặt +Y làm hướng đầu mặc định. Có nút căn lại hướng và chế độ giảm chuyển động. Không giả định trọng lực 1 g |
| Robot | Chọn mắt camera ở khu V, chuyển giữa các điểm kiểm tra | Hiện biểu tượng robot, vị trí quan sát và độ trễ giả định. Không cho người tự do đi vào vùng máy |
| Trở về ngoại thất | Trở về góc vào hoặc **Toàn cảnh** nếu điểm cũ không còn hợp lệ | Gỡ lớp, trả bàn phím và cảm ứng cho Mk.II, giữ cấu hình chất lượng và ánh sáng đã chọn |

**Biển chỉ dẫn.** Mỗi nút giao có mã hiện tại, hướng tới ga, hướng tới lối thay thế và trạng thái miền áp suất. Ví dụ `H3P · L03 · G13 → A · K04` đi cùng dòng `B · lối thay thế`. Tuyến A dùng tam giác và chữ A, B dùng vòng tròn và chữ B, G dùng hình hộp và chữ G. Trạng thái có cả nhãn **Mở**, **Chờ**, **Khóa**, **Chưa rõ**. Giữ tương phản khi bỏ màu và cho phép đọc bằng bàn phím. Tránh nhấp nháy toàn màn hình.

**Di chuyển.** Lượt đầu có nút chọn điểm đến, trở về và định tâm. Cách điều khiển tự do dự kiến dùng kéo để nhìn, WASD để di chuyển trong mặt phẳng, Q/E để đổi độ cao, nút bám hoặc thả và nút dừng. Chỉ nhận phím khi vùng nội thất có tiêu điểm. Khi con trỏ đang ở ô nhập, không chiếm phím. Trên cảm ứng dùng chọn đích, kéo để nhìn và nút dừng lớn. Tắt tự xoay và giảm tăng tốc khi bật giảm chuyển động. Không thay hành vi phím cách và Esc của phim Mk.II.

## 3. Hành trình điện ảnh riêng

Đề xuất một bản thử **90 giây**, 24 khung/giây, 2.160 khung. Mỗi đoạn chuyển xa phải có cắt cảnh hoặc bản đồ. Giữ nguyên chín cảnh và 5.520 khung gốc của C10. Không có video nội thất trong I0.

| Giây | Cảnh và mục tiêu | Kiểm tra khi có hình |
|---|---|---|
| 0–12 | Sân 07 và biển TH/07 từ phía ngoài, thấy con thoi | Trùng hướng sáng và tỷ lệ người Mk.II, cửa chính kín |
| 12–25 | Cắt sang khoang đệm F01, theo nhánh hành khách | Hiện tên đoạn đã chuyển. Không quay xuyên vách hoặc hai cửa cùng mở |
| 25–38 | Từ sảnh K10 tới bản đồ tuyến và K04 | Nhìn thấy chiều về mũi, phân biệt hành khách và hàng |
| 38–55 | Lên L03, qua phòng G13 và cửa R04 | Camera giảm tốc trước tay vịn. Hai đầu khoang có đường ra |
| 55–68 | Nhìn một hàng cây tại A1P qua vách quan sát | Cắt theo mã ga K06, không làm vườn thành phòng liền kề nhà |
| 68–82 | Đổi ca tại bàn bản đồ C01 | Tách rõ màn hình cảm biến với cửa nhìn. Không quay qua vùng chỉ nhân viên được vào nếu đang dùng vai khách |
| 82–90 | Khớp hướng tàu trên bản đồ với toàn cảnh Mk.II | Không sửa phim gốc, trả trạng thái ánh sáng và camera |

## 4. Giữ ứng dụng nền và chi phí tải

- **Bản đồ trước hình học.** Dữ liệu khu, trạng thái và đồ thị tuyến phải đọc được độc lập. Một hộp trong bảng chưa có phòng hoàn chỉnh phải ghi **Đang quy hoạch**.
- **Giới hạn vùng nạp.** Mục tiêu thử đầu là phòng hiện tại, không quá hai phòng kề và dấu hiệu rẻ ở xa. Xả tài nguyên riêng khi rời vùng, giữ tài nguyên dùng chung đến khi hết tham chiếu. Không tạo 12.000 nhân vật cùng lúc.
- **Tách trạng thái.** Lưu cách chọn góc, vị trí, tâm ngắm, FOV, ánh sáng, máy yếu, vỏ xám, mức chi tiết, điểm phim, trạng thái dừng, lực, lỗi, thời gian và tuyến sân. Dừng đồng hồ nền khi chuyển ngữ cảnh. Không cộng bù khoảng thời gian ngoài cảnh. Khi quay lại phải phục hồi nhãn và nút nhất quán, cho người dùng tiếp tục phim.
- **Độ chính xác.** Dữ liệu toàn tàu theo mét. Nên dùng gốc cục bộ theo phòng khi triển khai và đo rung ở tay vịn, mép cửa và khuôn mặt. Không sửa tọa độ Mk.II để chữa sai lệch đơn vị.
- **Xuất tệp.** Giữ HTML, GLB, BLEND, PNG, EXR, MP4 và lệnh C12 hiện tại độc lập. Nếu có bản nội thất sau này, dùng tên, đường dẫn, track camera và gói tài nguyên riêng. Khi thiếu dữ liệu nội thất, vẫn mở được ngoại thất.
- **Hiệu năng.** Đo riêng tải đầu, chuyển khu, nhìn đứng yên, đoàn tàu đến, khóa đóng và chuyển về Mk.II. Giữ số đo C11 làm mốc tham khảo, không coi SwiftShader là GPU đích. Cần báo FPS, p95, số lệnh vẽ, tam giác, bộ nhớ và số texture sau mười vòng. Công bố mục tiêu phần cứng sau khi đo máy thật.
