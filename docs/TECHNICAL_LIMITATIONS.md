# Vấn đề còn mở sau C12

[Tiến độ](PROGRESS.md) · [Cách chạy và kiểm tra thủ công](TESTING.md) · [Lộ trình](CINEMATIC_ROADMAP.md)

## Rà soát C11–C12 · 24/12/2026

[Hướng dẫn tái hiện](PRODUCTION.md) · [Số đo C11](reference/c11) · [Đầu ra C12](reference/c12)

| Mã | Hiện trạng | Cách kiểm tra tiếp |
|---|---|---|
| PERF-03 · C11 | WebGL chạy trên SwiftShader. Không có bộ đếm thời gian GPU, VRAM hay thiết bị thật. Trong một phần phép đo, tác vụ khác dùng chung CPU. | Đo lại khi đã tắt tác vụ khác, ghi nguồn, nhiệt, GPU và driver. Chưa xác nhận 25–30 FPS trên điện thoại, 30 trên GPU tích hợp và 60 trên GPU rời. |
| PERF-04 · C11 | Bay vòng giảm tam giác nhưng tăng 13 lệnh vẽ, chi phí callback và khoảng 5,7 MiB JS heap khi đứng yên. Gói JS 727,42 kB vẫn vượt cảnh báo Vite 500 kB. | Tách chi phí loại theo ô và chép ma trận bằng profiler phần cứng, đo sau từng thay đổi. Chạy lâu hơn 10 vòng và kiểm tra GC, VRAM, độ trễ khi quay lại. Ảnh nguồn khuôn mặt vẫn giữ trong RAM. |
| LOD-01 · C11 | Phép so ảnh theo mốc có thể bỏ sót nhấp nháy giữa khung hoặc rung khi thao tác trực tiếp. Sai số lưới thay thế là ước tính. | Cuộn qua sáu ranh giới cả hai chiều với nhiều FOV và DPR. Kiểm tra mép giáp, đèn, biển ở 6–7 km và sàn ở 1,6 km. Thử dịch gốc nếu xác nhận rung ở góc mặt. |
| PORT-01 · C12 | Đã thử mở BLEND riêng trong thư mục trống với cấu hình Blender gốc trên cùng máy. Chưa chuyển sang máy sạch thứ hai. | Thử đúng phiên bản Blender trên hệ điều hành khác, kiểm tra đường dẫn, màu, cận mặt và các khung cắt. Trình xem ngoại tuyến mới được thử trên Chromium. |
| LOOK-01 · C12 | GLB tĩnh, BLEND có đường máy và chuyển động chọn lọc. Không có 43 sprite, mô phỏng tương tác, mọi thay đổi đèn tín hiệu hay toàn bộ shader WebGL. | So ảnh xám, vật liệu, quầng, AO, nền, độ sâu trường ảnh và phản xạ với các góc C10. Kiểm tra riêng ghi công của tài sản khi phát hành. |
| FILM-01 · C12 | Bản Blender đang dùng thiếu OpenImageDenoise. Hạt còn thấy rõ ở cận mặt và vùng tối. Chỉ MP4 có lọc theo thời gian. Chưa dựng đủ 230 giây, video UHD, 8K, USD hay Unreal. | Thử thêm mẫu và bộ khử nhiễu trên cảnh có chuyển động nhanh, đo nhòe và nhấp nháy. Chốt ngân sách sau khi xem ảnh gốc và phim mã hóa trên thiết bị đích. |

## Rà soát Mk.II · C1–C10

| Mã | Cách tái hiện và phạm vi đã xử lý | Việc chưa xác nhận |
|---|---|---|
| VIS-01 · C1, C3 | Bật Vỏ xám, chuyển Nhìn ngang → Đuôi. Chân vòm đã hạ, hốc đã lùi, đường nối và pháp tuyến có kiểm thử. | Vỏ bọc động cơ còn nhô lớn ở vài góc. Chưa rà soát hết 360° mọi khoảng hở đế và giao cắt giữa chi tiết phụ. |
| VIS-02 · C3–C6 | Xem cảnh Đô thị, hạ góc sáng và cuộn sát tấm giáp. Đã phân vùng, đổi mái, bổ sung đường ống và vân. | Lưới tấm còn lặp ở lưng, độ dày chi tiết chưa đều. Chưa truy hết kết nối cửa và đường ống, chưa chứng minh mọi lớp không nhấp nháy trên nhiều GPU. Các cấu hình tham số có thể dùng chung hình khối. |
| MAT-01 · C6 | Thử nén ô độ dốc cho kết quả trong MKII.md. Biển sân là trường hợp tải theo khu. | Chưa phân phối KTX2 trong ứng dụng, chưa so sai lệch hình sau giải mã hay đo bộ nhớ GPU thực. |
| VIS-03 · C7 | Chuyển chế độ sáng ở góc khoang, đuôi và quỹ đạo. Có đèn cục bộ, màu hắt và bóng chính tĩnh. | Phản xạ vẫn dựa vào RoomEnvironment. Sprite có thể xuyên viền. Chưa có bóng động đầy đủ của xe, TAA có lịch sử hay bloom HDR toàn cảnh. Ảnh 8 mẫu tích lũy sau tone mapping có thể để lại vệt ở cạnh tương phản cao. |
| SIM-01 · C2, C8 | 100%, đủ cụm cho mô-men Z +8,413 GN·m. Tắt cụm 1 thấy mất cân bằng ngang. | Thiếu điều khiển khép kín bù mô-men, quán tính quay, khớp đổi hướng, kiểm tra dòng phụt, dữ liệu khối lượng chi tiết, thiết kế nguồn và kết cấu thật. Cân bằng nhiệt một nút và vòng sinh tồn là giả định. |
| SCALE-01 · C9 | Chọn giây 32 hoặc đi từ sàn tới toàn cảnh. Có ray, bến ngoài và khóa cửa theo pha. | Hình chuyển hàng minh họa xe qua lại. Chưa mô phỏng áp suất, tải cần cẩu hoặc va chạm giữa toàn bộ đồ rời. Tàu hàng và cứu sinh đứng tại mốc. Người mẫu chưa thể hiện đủ dây an toàn. Sàn cận vẫn có ngưỡng hiện 1,6 km của C0. |
| CAM-01 · C10 | Dò đoạn bay và xem ba khung mỗi cảnh. Lùi từ người, chuyển sang phim hoặc đổi góc để hủy. | Dò tâm camera chưa bao quát thể tích ống kính và mọi vật chuyển động. Chưa kiểm tra từng pixel liên tục hay bảo đảm phát đủ 24 FPS trên thiết bị thật. Khi máy chậm có thể nhảy khung. |
| PERF-01/02, QA-01/02 | Giữ nguyên ngưỡng cảnh báo gói và so ảnh. | Cảnh báo kích thước gói còn tồn tại. Chưa kiểm tra GPU và di động thật, Safari, Firefox, khôi phục WebGL hay thiếu tài sản. |

## Nhật ký gốc C0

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
