# T-HUni Station Mk.II · Hướng dẫn C0–C12

[Tiến độ](PROGRESS.md) · [Mốc thiết kế C0](DESIGN_SPEC.md) · [Kiểm thử](TESTING.md) · [Vấn đề mở](TECHNICAL_LIMITATIONS.md)

Mục tiêu cuối là một tàu định cư dài khoảng 25 km có ngoại thất đủ thuyết phục từ toàn cảnh đến cận cảnh, dùng chung thiết kế cho trình xem web và quy trình dựng phim. Đã có [bản chạy thử C1–C10](MKII.md). Phân biệt [các bước đã triển khai](PROGRESS.md) với tiêu chí nghiệm thu và [giới hạn còn mở](TECHNICAL_LIMITATIONS.md). Xem [cách sử dụng và tái dựng C11–C12](PRODUCTION.md). Bản dựng thử C12 dùng mô hình đầy đủ trong khi C11 còn chờ đo trên thiết bị đích.

## Cách tiếp tục trong một phiên mới

1. Kiểm tra `git status -sb`, nhánh `feature/thuni-mkii-cinematic` và lịch sử gần nhất. Đọc mục tương ứng ở đây, tiến độ, giới hạn và hồ sơ của giai đoạn liền trước. Bảo toàn thay đổi đang có của người khác.
2. Ghi commit xuất phát và chụp lại các góc bị ảnh hưởng. Dùng ảnh PNG C0 để theo dõi thay đổi qua nhiều giai đoạn. Với quyết định mỹ thuật cần ảnh ý tưởng, đối chiếu cả ảnh người dùng cung cấp. Nếu thiếu ảnh, nêu phần chưa đối chiếu được.
3. Thực hiện đúng giai đoạn được yêu cầu. Tách thay đổi hình học, vật liệu và ánh sáng để có thể xác định nguyên nhân nếu hình xấu đi. Giữ đường chạy web, giao diện tiếng Việt, tài sản và giấy phép cũ.
4. Chạy kiểm thử phù hợp theo [quy trình](TESTING.md). Khi hình ảnh thay đổi có chủ đích, lưu mốc mới theo giai đoạn, ghi rõ vùng được phép khác và lý do. Giữ nguyên chứng cứ C0. Mọi thay đổi nhỏ ngoài vùng dự kiến vẫn cần được xem xét.
5. Cập nhật checklist, số đo, ảnh trước/sau, vấn đề còn lại và cách tái hiện. Chỉ đánh dấu hoàn thành nếu có bằng chứng đạt điều kiện nghiệm thu. Dừng tại giai đoạn đã yêu cầu.

**Mẫu lệnh cho phiên sau**

> Thực hiện riêng giai đoạn Cn trên feature/thuni-mkii-cinematic theo docs/CINEMATIC_ROADMAP.md. Đọc docs/PROGRESS.md trước khi sửa. Giữ các chức năng hiện tại, kiểm tra bằng bộ ảnh so sánh và kiểm thử tương ứng, cập nhật tiến độ cùng các vấn đề chưa giải quyết. Chưa thực hiện giai đoạn kế tiếp.

Thay `Cn` bằng mã giai đoạn. C1–C2 định hình thiết kế. C3 và C4 dựa trên C2, cùng cung cấp đầu vào cho C5. C6–C7 phụ trách vật liệu và ánh sáng. C8 và C9 dựa trên C2, C5 và C7. C10 tích hợp chuyển động, C11 chốt hiệu năng, C12 chốt đầu ra phim. Từ C1 hãy đo chi phí mỗi lần thay đổi để tránh dồn hết vấn đề hiệu năng vào C11.

## C0 · Chuẩn hóa và lưu mốc

**Đầu vào** · [88a5eae](https://github.com/haiaquamarine/T-HUni_station/commit/88a5eae76fa5d774488e177d09a0ba9d2a03f70f) trên `feature/thuni-cinematic`.

1. Dựng bản nguồn độc lập, chạy 3 kiểm thử ban đầu, chụp 9 góc công khai bằng chức năng xuất PNG.
2. Đo hộp bao, số tam giác, số bản thể, vật liệu, texture, bộ đệm và lưu dấu kiểm tra dữ liệu hình học. Ghi FOV, tiêu cự, đích, vị trí, ánh sáng, độ phơi sáng, tỷ lệ khung và trạng thái lực đẩy.
3. Tách nguồn ngẫu nhiên, chế tạo vật liệu, chiếu sáng, camera và phép đổi tọa độ sàn. Giữ API công khai, hạt giống, thứ tự lắp ráp và vòng điều khiển.
4. Cài sạch, chạy kiểm thử Node, build, so ảnh, thử giao diện, đo tốc độ khi bay quanh tàu và bộ nhớ trên cấu hình sẵn có. Ghi cả cảnh báo.
5. Lưu bằng chứng trong [reference/c0](reference/c0), liên kết tài liệu và khóa phạm vi trước C1.

**Nghiệm thu** · 9 ảnh đạt ngưỡng đã công bố, dấu kiểm tra hình học trùng bản nguồn, thao tác cốt lõi hoạt động, có thể chạy lại từ bản sao sạch. C0 không sửa tiết diện, vị trí thiết bị, tạo hình, thông số vật liệu hay phong cách ánh sáng.

## C1 · Đường bao và cách các cụm tiếp giáp thân

**Đầu vào** · C0, ảnh ý tưởng và các góc `top`, `side`, `overview`, `underside`. Phạm vi dự kiến là hình khối lớn trong `src/hull.js` và phần chân tiếp giáp.

1. Khớp hướng nhìn, tiêu cự, vị trí tâm và tỷ lệ khung trước khi đánh giá. Xem thêm bản vật liệu xám và ảnh đường bao để tách ảnh hưởng của ánh sáng. Không suy thẳng kích thước thật từ tỷ lệ pixel của ảnh phối cảnh.
2. Đánh dấu mũi, đỉnh lưng, điểm rộng nhất, vai đuôi, đáy và trục động cơ. So sánh nội suy hiện tại với đường cong trơn có kiểm soát quá đà. Giữ trục, điểm kết thúc và chiều dài danh nghĩa.
3. Thử lần lượt mũi, vai, bụng, hốc động cơ và chân công trình. Giữ khoảng hở miệng vòi và luồng tiếp cận khoang. Kiểm tra hai mạn và đường nối UV sau từng thay đổi.
4. Xuất ảnh cùng camera, bản phủ đường bao và bảng kích thước trước/sau. Ghi rõ nếu 4 góc tham chiếu mâu thuẫn nhau.

**Nghiệm thu** · Không thủng vỏ, lật mặt, giao cắt ngoài chủ đích hoặc hở chân công trình khi quay 360°. Kiểm thử đối xứng thân, pháp tuyến, vị trí sàn, giới hạn zoom và hành trình camera vẫn đạt. Phân biệt thay đổi tỷ lệ có chủ đích với sai số. Chưa làm lại vật liệu.

## C2 · Bố trí kỹ thuật và tỷ lệ

**Đầu vào** · Hình khối đã chốt ở C1, `dockFrame`, điểm đặt 8 cụm động cơ, phép tính ở `propulsion.js`.

1. Vẽ phân khu và mặt cắt dọc, gắn mã khu, tọa độ, kích thước, áp suất giả định, chức năng, tải và tuyến tiếp cận. Phân định rõ các vùng chân không và khoang kín.
2. Vạch đường truyền lực từ cụm đẩy đến khung chính. Lập bảng khối lượng theo khu, ước tính trọng tâm và tổng lực, tổng mô-men quanh trọng tâm. Đánh dấu vùng trống không đặt thiết bị trên đường phụt.
3. Dựng sơ đồ nguồn điện, phân phối điện, vận chuyển nhiệt, két phản lực, nước, không khí, thoát hiểm, chống bức xạ và va chạm. Chọn giả định về vi trọng lực hoặc khoang quay, mô tả tư thế người trên sàn ngoài.
4. Kiểm tra mẫu theo SI. So sánh cân bằng năng lượng, tải nhiệt và diện tích tản nhiệt với diện tích khả dụng. Đánh dấu tham số chưa biết, phạm vi bất định và xung đột.

**Nghiệm thu** · Có sơ đồ, bảng quy đổi m–km, biên bản giả định và các ca kiểm thử số. Mỗi hệ thống lớn có đầu vào, đầu ra, tuyến bảo trì và phương án cô lập. Phân biệt mô phỏng minh họa với kiểm chứng kỹ thuật.

## C3 · Kết cấu và giáp nhiều lớp

**Đầu vào** · Các vùng chịu lực và vùng cấm của C2. Dựng mẫu ở một dải mạn, một đoạn bụng và mép khoang trước khi nhân rộng.

1. Tách sáu cấp cấu tạo gồm khung chịu lực, vỏ kết cấu, bảo vệ cách nhiệt, giáp ngoài, cửa thiết bị và chi tiết nhỏ. Chỉ dựng lớp khuất tại nơi có thể quan sát.
2. Phân mảng theo sườn chịu lực, góc cong và cửa mở. Trộn mảng lớn yên tĩnh với các cụm bảo trì dày, thay đổi hướng đường nối có lý do. Tạo khe giãn nở, khóa, mép vát, tấm thay và nắp tháo rời.
3. Dùng hình học cho đường bao và khe sâu, dùng bản đồ pháp tuyến hoặc decal cho chi tiết nông. Kiểm tra chiều sâu, UV và bề mặt đồng phẳng dưới ánh sáng xiên.
4. Ghi chi phí tam giác, vật liệu và lần gọi vẽ theo khu. Chụp góc ngang, bụng, khoang và một góc sát mép giáp.

**Nghiệm thu** · Không nhấp nháy vì hai mặt trùng nhau, không rạn đường nối, không che cửa hoặc ống. Tấm giáp còn đọc được ở trung cảnh và không tạo bàn cờ khi thu nhỏ.

## C4 · Kiến trúc và phân khu

**Đầu vào** · C2 và bề mặt lắp đặt tương thích C3. Bắt đầu từ trung tâm chỉ huy và một cụm dân cư làm mẫu.

1. Phân sáu vùng chính gồm chỉ huy, dân cư, công nghiệp, nghiên cứu, năng lượng và hậu cần. Xác định cấp công trình chính, phụ và khoảng trống riêng cho từng vùng.
2. Lập 12 họ công trình gồm chỉ huy, điều hành, dân cư, nghiên cứu, nông nghiệp, y tế, năng lượng, liên lạc, công nghiệp, hậu cần, thiên văn và điều khiển động cơ. Mục tiêu 3–5 biến thể mỗi họ theo nhu cầu thực tế.
3. Mỗi mẫu có điểm neo, kích thước, vùng tránh va chạm, vị trí cửa và cổng kỹ thuật. Đổi mặt bằng, mái, tỷ lệ tầng, kết cấu chống đỡ và lối nối. Tạo biến thể theo hạt giống ổn định.
4. Đặt hành lang và đường bảo trì. Tránh sao chép y hệt hai mạn ở những vùng không yêu cầu đối xứng. Kiểm tra lại phân bố khối lượng theo C2.

**Nghiệm thu** · Nhận ra vai trò của từng vùng từ hình khối ở góc trên và ngang. Mỗi công trình có đường tiếp cận hợp lý, không nổi khỏi vỏ, không chặn khoang hay tầm nhìn chính. Lưu danh mục biến thể và ảnh kiểm tra.

## C5 · Chi tiết cơ khí đa cấp

**Đầu vào** · Điểm nối của C3–C4. Ưu tiên một hành trình từ sàn người lên khoang tiếp nhận.

1. Quy ước mức chi tiết từ 100 m trở lên, 10–100 m, 1–10 m, 10 cm–1 m và dưới 10 cm. Ghi kích thước thật, trục, điểm bắt và khoảng cách nhìn của từng linh kiện.
2. Tạo thư viện theo nhóm ống, điện, khung, bảo trì, nhiệt, cảm biến, vận chuyển, an toàn, liên lạc và ghép nối. Hướng tới 100–200 mẫu có chức năng rõ, tái sử dụng bằng instancing.
3. Đi ống từ nguồn tới tải, thêm gối đỡ, khớp, van, máng cáp và ký hiệu. Gắn thang, tay vịn và sàn ở vị trí thao tác được. Đặt mối hàn, tán, bu lông theo đúng tỷ lệ.
4. Dùng cụm lắp ráp theo khu và chi tiết lặp cục bộ. Theo dõi chi phí ở góc xa, vài trăm mét và sát bề mặt.

**Nghiệm thu** · Truy được tuyến cơ khí mẫu qua các điểm nối. Không có đầu ống treo, chi tiết xuyên cửa hoặc thay đổi ngẫu nhiên giữa hai lần tải cùng hạt giống. So ảnh khi kéo camera liên tục.

## C6 · Vật liệu PBR nhiều tỷ lệ

**Đầu vào** · C3–C5. Khóa camera và ánh sáng C0 để so riêng vật liệu.

1. Làm bảng thử khoảng 25–40 vật liệu cơ sở. Phân loại kim loại trần, sơn phủ, gốm, kính, composite, cách nhiệt, gioăng và hợp kim đổi màu do nhiệt.
2. Chỉ định không gian màu phù hợp cho albedo, emissive và bản đồ dữ liệu. Kết hợp độ nhám, metalness, normal, AO và chiều cao. Tránh tính trùng bóng với bản đồ tiếp xúc hiện có.
3. Tách biến thiên màu toàn tàu khỏi chi tiết lặp theo mét. Dùng UV cục bộ, triplanar ở chỗ cần, normal chi tiết và decal có hướng. Vết xước tập trung gần vị trí bảo trì, biến màu nằm cạnh nguồn nhiệt.
4. Thử nén KTX2, mipmap và tải theo khu. Giữ phương án dự phòng khi thiếu khả năng giải mã. Lưu ảnh cận, trung, xa ở cùng hướng sáng.

**Nghiệm thu** · Phân biệt vật liệu khi xoay ánh sáng, tỷ lệ vân ổn định, không lộ vòng lặp lớn hoặc đường nối. Có số đo bộ nhớ trước/sau và kiểm tra quyền sử dụng tài sản.

## C7 · Ánh sáng và kết xuất

**Đầu vào** · Bảng vật liệu C6 và cấu hình đã lưu ở C0. Giữ một chế độ cho phép đối chiếu với ánh sáng cũ.

1. Thiết lập nguồn sáng sao, ánh sáng hắt hành tinh nếu có và môi trường phản xạ phù hợp. Đánh giá độ sáng lớp giáp trước, sau đó mới thêm ánh cửa sổ vàng cam và lực đẩy xanh lạnh.
2. Cải thiện bóng gần, che khuất tiếp xúc và ánh sáng hắt vào hốc. Thử đèn cục bộ hoặc ánh sáng nướng sẵn ở khoang thay vì một nguồn động cho mỗi ô cửa. Cập nhật bóng khi thay đổi nguồn sáng.
3. So sánh khử răng cưa theo thời gian, bloom chọn lọc, tone mapping và cân màu. Kiểm tra viền sáng tràn qua vỏ, vệt bóng ma khi quay, chấm sáng nhấp nháy và khả năng đọc vùng tối.
4. Lưu tám chế độ dự kiến gồm tham chiếu, điện ảnh, không gian sâu, gần sao, quỹ đạo, công nghiệp, khẩn cấp và kiểm tra. Ghi hướng sáng, nhiệt độ màu, exposure, bóng và chi phí từng chế độ.

**Nghiệm thu** · Có cặp ảnh trước/sau cùng camera và vật liệu. Đọc được chi tiết vùng sáng và tối. PNG xuất ra khớp màu của khung 3D trong phạm vi nền đã quy định. Có chế độ nhẹ dành cho máy yếu.

## C8 · Động cơ và vận hành

**Đầu vào** · Mô hình lực và nhiệt C2, kết cấu C5, ánh sáng C7. Giữ điều khiển 0–100%, 8 cụm và 24 vòi làm cấu hình tương thích.

1. Dựng đường truyền lực, cấp phản lực, làm mát, che nhiệt, khớp và lối tháo lắp. Kiểm tra khoảng cách giữa vòi phụt và vỏ khi đổi hướng. Đặt bộ điều khiển tư thế riêng.
2. Định nghĩa trạng thái tắt, khởi động, chờ, tăng công suất, ổn định, giảm và làm nguội. Lưu thời hằng cùng giới hạn có nguồn gốc hoặc đánh dấu giả định. Tách bước thời gian vật lý khỏi tần số vẽ.
3. Tính từng vectơ lực và mô-men quanh trọng tâm. So với trường hợp đối xứng C0. Thử một cụm bị tắt, nguồn thiếu và quá nhiệt. Chỉ hiện nhiệt độ, công suất, mức tiêu hao khi đã có mô hình và đơn vị tương ứng.
4. Liên kết lõi sáng và phản xạ với trạng thái thực. Tài liệu hóa công nghệ đẩy giả định trước khi tạo luồng phụt trong chân không.

**Nghiệm thu** · Có kiểm thử tại 0%, 42%, 100%, chuyển trạng thái, bước thời gian khác nhau và mất cân bằng. Động cơ tắt vẫn giữ vận tốc quán tính. Các giá trị minh họa được nhận diện rõ trên giao diện.

## C9 · Mốc tỷ lệ và hoạt động bên ngoài

**Đầu vào** · Sàn C0 và phân khu C2–C5. Tránh bố trí tuyến qua vùng phụt C8.

1. Xây dựng chuỗi mốc dự kiến gồm người 1,8 m, robot 2–4 m, xe 5–12 m, container 6–12 m, tàu cứu sinh 15–30 m, tàu con thoi 30–80 m, tàu hàng 100–300 m và vùng đô thị 1–4 km.
2. Chọn một sân đỗ để dựng quy trình chờ, kiểm tra đường vào, tiếp cận, ghép nối, xác nhận kín, vận chuyển hàng và rời bến. Quy định cửa nào được mở ở từng trạng thái.
3. Dựng tuyến robot, đèn báo, cần cẩu và lối đi. Giải thích cách người và xe bám sàn trong điều kiện trọng lực đã chọn. Giữ khoảng hở động học và xử lý khi tuyến bị chiếm.
4. Dựng chuyển động theo thời gian xác định, có tạm dừng và đặt lại. Cố định thời điểm chụp ảnh kiểm thử.

**Nghiệm thu** · Đi từ người tới toàn tàu thấy các mốc trung gian có tỷ lệ nhất quán. Không xuyên cửa, va chạm, dịch chuyển đột ngột hoặc đặt người trong đường phụt. Khi tắt hoạt động nền, mốc người cũ vẫn dùng được.

## C10 · Camera và hoạt ảnh điện ảnh

**Đầu vào** · C7–C9. Giữ điều khiển tự do và hành trình ngắn của trình xem.

1. Dựng đường camera bằng spline lấy mẫu theo chiều dài cung. Lưu keyframe theo giây, vị trí, hướng nhìn, trục lên, tiêu cự, khoảng lấy nét và độ phơi sáng. Liên kết cảnh quay với đồng hồ mô phỏng.
2. Lập bản dựng thử 230 giây gồm xuất hiện 15 giây, lướt mũi 20, chỉ huy 20, đô thị 30, cập bến 30, bảo trì 20, khởi động 20, từ người ra toàn tàu 45 và quỹ đạo 30. Thử cảnh kéo lùi 45 giây trước khi dựng cả phim.
3. Kiểm tra va chạm đường bay, tốc độ qua từng mốc, đổi tiêu cự và mặt phẳng cắt. Hỗ trợ 16:9, 21:9 và 2,39:1, ẩn giao diện, dừng hoặc tiếp tục, giảm chuyển động.
4. Thử độ sâu trường ảnh, nhòe chuyển động có kiểm soát và xuất từng khung với bước thời gian cố định. Giữ một bản nét để so sánh.

**Nghiệm thu** · Phát lại cùng thời điểm cho cùng tư thế. Không xuyên vỏ, đảo trục nhìn, giật khung hoặc mất chi tiết sàn. Kiểm tra đầu, giữa, cuối từng cảnh và lệnh hủy trong lúc chuyển góc.

## C11 · Hiệu năng và quản lý mức chi tiết

**Đầu vào** · Cảnh tĩnh chuẩn C0 và cảnh động C10. Đo từng cảnh trên phần cứng đích trước khi quyết định tối ưu.

1. Đo thời gian CPU/GPU, thời gian tải đầu, số lần vẽ, bộ nhớ, FPS và phân vị 95% thời gian khung. Tách chi phí nạp, đứng yên, bay và chuyển vùng. Giữ nguyên trình duyệt, nguồn điện, DPR, kích thước và chế độ ánh sáng khi so.
2. Thử 7 lớp LOD theo khoảng cách ban đầu trên 100 km, 20–100 km, 5–20 km, 1–5 km, 100 m–1 km, 10–100 m và dưới 10 m. Chọn mức bằng kích thước chiếu trên màn hình và sai số, có vùng trễ hai chiều.
3. Gom lưới theo khu, dùng instancing, loại khối ngoài tầm nhìn, tải texture theo nhu cầu và giải phóng vùng đã rời. Thử dịch gốc tọa độ nếu xuất hiện rung ở tầm người. Đo lại sau từng thay đổi.
4. Tạo chế độ chất lượng tự động và thủ công. Mục tiêu sơ bộ 25–30 FPS trên điện thoại tương thích, 30 trên GPU tích hợp và 60 trên PC có GPU rời. Chốt mẫu thiết bị và độ phân giải trước khi tuyên bố đạt.

**Nghiệm thu** · Báo cáo trước/sau trên cùng máy, ít nhất 3 lượt mỗi cấu hình, mỗi lượt đo ổn định ít nhất 30 giây. Chạy 10 vòng đổi cảnh để kiểm tra bộ nhớ. Không thấy vật thể biến mất, nhảy LOD hoặc vỡ hình khi đi ngược hành trình. Thiết bị chưa đo ghi rõ chưa xác minh.

## C12 · Xuất tài sản và dựng phim

**Đầu vào** · Bản web đã nghiệm thu ở C11, tài sản có nguồn gốc rõ và camera đã khóa. Giữ Three.js làm trình xem. Dùng Blender Cycles cho đường xuất phim đề xuất.

1. Xuất một cụm mẫu sang GLB/glTF trước. Ghi phép đổi km sang m, hệ trục, pivot, tên, đơn vị, thứ tự nhân biến đổi và cách xử lý bản thể. Dùng một vật chuẩn 1 m kiểm lại sau nhập. Tránh đổi tỷ lệ hai lần.
2. Nướng texture sinh bằng mã, kiểm tra màu, UV, normal, vật liệu nhiều lớp và phát sáng. Dùng danh sách đối chiếu cho shader, sprite, đèn, nền và hiệu ứng cần dựng lại. Xác nhận giấy phép tài sản, gồm khuôn mặt và bản đồ đi kèm.
3. Nhập vào Blender, khớp camera, tiêu cự và tỷ lệ khung C10. Dựng thử ảnh xám, ảnh vật liệu, một ảnh 4K và đoạn ngắn kiểm tra nhiễu theo thời gian. Chọn ngân sách mẫu, khử nhiễu và thời gian render dựa trên kết quả.
4. Xuất ảnh nhiều lớp EXR, màu cuối, chuỗi khung, phim xem thử và tài liệu tái dựng. Chỉ tăng lên 8K khi nguồn chi tiết và tài nguyên đáp ứng. USD hoặc Unreal là phương án bổ sung nếu có nhu cầu.

**Nghiệm thu** · Có bản web chạy độc lập, tệp dự án mở được trên máy sạch, danh sách phụ thuộc và giấy phép, đối chiếu tỷ lệ, ảnh 4K cùng đoạn phim kiểm tra. Ghi rõ cảnh, định dạng hay độ phân giải chưa xuất thành công. Không công bố ảnh ý tưởng như ảnh render của mô hình.
