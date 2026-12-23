# Vấn đề còn mở sau C0

[Tiến độ](PROGRESS.md) · [Cách chạy và kiểm tra thủ công](TESTING.md) · [Lộ trình](CINEMATIC_ROADMAP.md)

Các mục dưới đây được ghi để phiên sau có thể tái hiện và theo dõi. C0 giữ nguyên hiện trạng mỹ thuật.

| Mã | Hiện trạng và cách kiểm tra | Hướng xử lý đề xuất |
|---|---|---|
| VIS-01 | Ở góc ngang và đuôi, một số khối động cơ và chân vòm nhô rõ. So với ảnh ý tưởng sau khi khớp góc nhìn và tỷ lệ. | C1 xem đường bao và phần tiếp giáp. C4 đa dạng hóa công trình. |
| VIS-02 | Ở góc trên thấy các dãy tấm giáp và vòm có nhịp lặp. Theo dõi khi di chuyển từ toàn cảnh xuống khoang. | C3–C6 phân mảng theo kết cấu và thêm chi tiết cục bộ theo mét. |
| VIS-03 | Mở góc khoang, đuôi và mặt dưới, đổi lực đẩy. Quầng sáng, đèn và bóng tiếp xúc ngoài thân chủ yếu mô phỏng bằng màu, sprite và texture. Môi trường phản xạ hiện dùng RoomEnvironment. | C7–C8 thử ánh sáng hắt, phản xạ môi trường không gian và che khuất. Bóng tĩnh cần cập nhật phù hợp khi có bộ phận chuyển động. |
| SCALE-01 | Từ góc khoang đến sàn, thiếu vật thể trung gian cho cảm giác kích thước. Nhóm sàn bật ở ngưỡng 1,6 km. | C9 và C11 bổ sung mốc, đo chuyển mức theo kích thước hiển thị. |
| SIM-01 | Đổi 0%, 42%, 100% chỉ kiểm tra Δv một giờ với khối lượng không đổi. Chưa có mô hình vật lý đầy đủ cho năng lượng, nhiệt, kết cấu, trọng lực, mô-men và sinh tồn. | C2 lập giả định và phân khu. C8 kiểm tra mô hình vận hành. |
| PERF-01 | Vite cảnh báo gói JS sau thu gọn vượt 500 kB. Kiểm tra báo cáo `npm run build` và thời gian tải khuôn mặt, shader và bản đồ trên thiết bị thật. | C11 phân tích gói, đo trước khi tách tải. C0 không nâng ngưỡng để che cảnh báo. |
| PERF-02 | Phép đo C0 chạy trên Chromium không giao diện, SwiftShader dùng CPU. Hai kích thước khung cùng một máy, không đại diện hai mẫu thiết bị. Chưa có số đo VRAM, GPU tích hợp, GPU rời hoặc điện thoại thật. | Chạy lại cùng cấu hình và ghi rõ GPU, driver, độ phân giải, nguồn điện và điều kiện nhiệt. C11 xác định ngân sách theo thiết bị. |
| QA-01 | Mốc ảnh là bản web gốc, khác với ảnh ý tưởng. Khác GPU hoặc trình duyệt có thể tạo sai lệch raster nhỏ. Dấu kiểm tra số thực cũng có thể thay đổi theo nền tảng. | Dùng cùng môi trường để xác nhận, kiểm tra bằng mắt các vùng thay đổi. Giữ bộ C0 bất biến. |
| QA-02 | Chưa kiểm tra chụm hai ngón trên máy thật, mất/phục hồi WebGL, nạp lỗi tài sản, Safari hay Firefox. | Chạy bảng kiểm thủ công ở TESTING.md. Đánh dấu riêng theo trình duyệt trước khi phát hành. |

## Cách ghi lỗi mới

Ghi mã giai đoạn, commit nguồn, thiết bị, góc camera, bước tái hiện, kết quả dự kiến, kết quả thực tế, tệp ảnh hoặc log, phạm vi ảnh hưởng và trạng thái. Nếu đã sửa, đính kèm phép thử ngăn tái phát. Không chuyển trạng thái sang đã xử lý chỉ vì đã đưa vào lộ trình.
