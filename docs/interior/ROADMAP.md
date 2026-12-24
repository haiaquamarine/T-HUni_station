# 05 · Lộ trình triển khai nội thất I0–I12

[Hồ sơ I0](README.md) · [Đầu việc chưa giải quyết](REVIEW.md) · [Kiểm thử Mk.II](../TESTING.md)

**Ngày 24/12/2026.** Đã có [atlas 2D](IMPLEMENTATION.md) và [mẫu vận hành 3D I4–I10](WALK.md). Dấu chọn biểu thị phạm vi nguyên mẫu được kiểm tra theo các tiêu chí bên dưới. Phần thử nghiệm bổ sung và giới hạn hình học được theo dõi riêng ở [nhật ký](REVIEW.md). Có [bản thử I11–I12](RELEASE.md). Các mục còn mở chưa được tính là đạt trên thiết bị đích.

## Thứ tự và phạm vi

| Mốc | Bắt đầu sau | Kết quả để người dùng đánh giá |
|---|---|---|
| [x] I0 | Mk.II fdf1365 | Hồ sơ thiết kế, bản đồ 2D, dữ liệu và danh sách vấn đề |
| [x] I1 | I0 | Bảng vị trí, tiết diện và ngân sách đã kiểm tra sâu hơn |
| [x] I2 | I1 | Mặt bằng 2D và tuyến có thể kiểm thử, chưa có cảnh 3D |
| [x] I3 | I2 và yêu cầu triển khai mới | Nền điều hướng, bản đồ và cơ chế ra vào tách khỏi Mk.II |
| [x] I4 | I3 và đồng ý dựng thử | Mẫu 3D đầu tiên F01 → K10, có giới hạn rõ |
| [x] I5 | I4 | Hai tuyến người, tuyến hàng, ga và chuyển vùng |
| [x] I6 | I5 | H3P từ sảnh đến phòng ngủ, rồi 12 khu nhà |
| [x] I7 | I6 | Bệnh viện, trường, nghiên cứu, quan sát, vườn và chế biến |
| [x] I8 | I5 và I7 | Chỉ huy, dự phòng, đầu mũi và điều hành |
| [x] I9 | I8 | Hậu cần, xưởng, nguồn, két, vùng đẩy và robot |
| [x] I10 | I6–I9 | Cư dân, vận hành, sự cố và các lớp mặt cắt |
| [x] I11 | I10 | Ba kiểu sáng, phim thử 90 giây, sáu GLB, số đo trên SwiftShader |
| [x] I12 | I11 | Kiểm thử và [bàn giao bản thử](RELEASE.md). Cổng phát hành rộng vẫn mở |

### Checklist mẫu 3D I4–I10

- [x] I4 · Điểm vào F01, hai cánh khóa A, phòng đệm và sảnh. Kiểm tra dừng trước cửa, giới hạn độ cao, cáng, đi K10 bằng chuyển nhanh và trở lại. [Ba góc và sân ga](WALK.md), S01/S02/S08.
- [x] I5 · Ga theo mã K00–K12, hướng kề, A/B và G, đổi góc, hành trình từng chặng, quay lại, thời gian lược, kiểm tra ga đóng và S03/S10.
- [x] I6 · Mẫu H3P, H3M, L00–L09, G13, ảnh R04, đường đi học hai chiều, lõi A/B và liên hệ S05. Kiểm tra vị trí đầu khi sinh theo từng tầng.
- [x] I7 · Các mẫu trường, bệnh viện, lớp nghiên cứu, quan sát, vườn, nước, kiện sạch và hàng trả. Thử tuyến H4M → H70, AG-01 và cô lập S06.
- [x] I8 · Điều hành, phòng dự phòng, màn cảm biến và thời điểm cuối, C04 → N02 → N01 cho robot, phân quyền S09.
- [x] I9 · Mô-đun kho bến và máy, tủ nguồn, đường cấp/hồi, giám sát hai mạn. Đọc một chiều cụm đẩy, kiểm tra khách không vào vùng V.
- [x] I10 · Một lượt dùng chung. Ca, người đại diện, lô hàng, hàng chờ, sự cố S01–S10 và mặt cắt không đổi cửa. Thử chuyển vùng 10 lần. [Đo trên Chromium](evidence/walk/metrics.json).
- [ ] Chưa xác minh đoạn xuyên vỏ, toàn bộ hành lang, va chạm chi tiết, luồng đông người, ngân sách kỹ thuật hoặc GPU đích. Theo dõi Q01–Q10 và giới hạn mẫu 3D trong REVIEW.

### Checklist hình ảnh và bàn giao

- [x] I11 · [Sáu góc đối chiếu](evidence/release/lighting.webp) dưới ba kiểu sáng và ảnh xám. [Mốc đặt máy](evidence/release/manifest.json), [mẫu 390 px](evidence/release/phone.webp), biển hướng ±X và kiểm thử hai chiều K10 ↔ K04.
- [x] I11 · Phim riêng 24 fps, 2.160 khung. Kiểm tra đường máy theo từng khung, [đầu và cuối 16 đoạn](evidence/release/cuts.webp), mức đổi sáng ở cảnh đứng yên và [tệp giải mã](evidence/release/decoded.json). Sáu GLB được nhập lại, có ảnh xem riêng.
- [x] I11 · [Đo ba lượt từ 30 giây và mười vòng K10 → F01 trên mỗi cấu hình](evidence/release/performance.json). Máy ảo dùng CPU chung. Chưa suy ra mục tiêu FPS cho GPU.
- [x] I12 · Web cục bộ, tệp mở khi ngắt mạng, chuột, phím, cảm ứng mô phỏng, giảm chuyển động, mã lỗi, chặn tải 3D, mất WebGL và mở lại. [Kết quả](evidence/release/release.json).
- [x] I12 · [Hồi quy Mk.II](evidence/release/mkii.json), atlas 2D, tuyến 3D và khôi phục điều khiển. Hướng dẫn, đường dẫn xuất riêng, ghi công, kiểm tra ZIP và cách quay lui.
- [ ] I12 · Cài mới chỉ từ lockfile trên máy sạch có mạng. Thư mục dựng sạch dùng lại các gói đã cài do cache ngoại tuyến thiếu Vite.
- [ ] I12 · Điện thoại và GPU thật, độ dễ đọc dòng phụ, kiểm tra bộ nhớ dài hạn, thẩm định mỹ thuật và các câu hỏi kỹ thuật trong [REVIEW](REVIEW.md). Chưa phát hành đại trà hoặc gộp nhánh.

### Checklist riêng cho phần 2D đã thực hiện

- [x] I1 · Đối chiếu hộp, 315 lát cắt, 5 hình chiếu, 3 mức dân số và ngân sách C2. Xem [audit.json](evidence/audit.json).
- [x] I2 · Mặt bằng, danh mục hai chiều, tuyến theo vai, thử xóa cạnh, ga, nguồn và quyền. Cầu 07 tạm dừng. Xem [scenarios.json](evidence/scenarios.json).
- [x] I3 · Tìm kiếm, bộ lọc, đóng/mở, ẩn nút và bản HTML riêng. Tách người điều khiển khỏi phim.
- [x] I4 · Thử logic khóa A, dừng tại cửa, S01/S02/S08 và tuyến sảnh sau khóa đi K10 hai chiều.
- [x] I5 · 13 ga, 36 đoạn hai chiều chia cho A/B/G, đoàn mẫu, tải đổi ca, S03/S10.
- [x] I6 · 12 khu, 12.000 chỗ duy nhất, thử R04, đường đi học và S05.
- [x] I7 · H70–73, A1–4 hai mạn và A50–51, tuyến cáng, lô sạch, hàng trả và S06.
- [x] I8 · C01–04, tuyến robot đầu mũi, dữ liệu cuối và đổi trạm, S09.
- [x] I9 · F01–06, các vùng máy hai mạn, đọc trạng thái 8 cụm × 3 vòi, S09.
- [x] I10 · Lịch ca, phân bổ theo khu, kiểm tra tổng người và kiện, 10 kịch bản có nhật ký, lớp cắt độc lập.

Không ước tính số tuần khi chưa có số người thực hiện, thiết bị đích và chi phí dựng một phòng chuẩn. Sau I4, dùng thời gian thực hiện F01 để ước tính riêng công việc làm mẫu, biến thể, kết nối và kiểm thử.

## A. Chốt bố trí trước khi dựng

### I0 · Hồ sơ cơ sở

- [x] Xác nhận commit cha, giữ mốc ngoại thất và ranh giới chỉ sửa tài liệu.
- [x] Ghi 9 vùng, 25 loại chức năng, 66 hộp, lưới địa chỉ, các liên hệ với công trình ngoài vỏ và giả định dân số.
- [x] Mô tả các hành trình, điều kiện khóa, khả năng tiếp cận, phong cách, cách đo và trở về ứng dụng cũ.
- [x] Ghi [kết quả kiểm tra sơ bộ và giới hạn](REVIEW.md). Hoàn thành hồ sơ không đồng nghĩa chốt tính khả thi.

### I1 · Đối chiếu hình dáng và sức chứa

**Làm.** Đọc từng dòng CSV theo mét. Bổ sung chiều dày dự phòng cho trục đỡ, giáp và thiết bị gắn vỏ. Lấy mặt cắt tại mép từng khối, chỗ đổi tiết diện và hốc động cơ. Dùng hình chiếu 2D để kiểm tra khoảng trống, đánh dấu phần chưa khảo sát. Tách bảng khối lượng cấp vùng với khối lượng các phòng, tính thay đổi trọng tâm khi có dữ liệu.

**Bàn giao.** Bảng trước và sau thay đổi, mặt cắt qua C01, H3P, H5P/A1P, F01 và D2P, danh sách xung đột có tọa độ, các kịch bản 9.600 / 12.000 / 15.000 người. Chốt mục tiêu cư dân hoặc ghi rõ kịch bản nào được dùng để phát triển.

**Đạt khi** không còn sai đơn vị, trùng mã hay khối bị xếp chồng ngoài chủ ý. Mọi vùng dùng cho mẫu đầu đều có khoảng dự phòng đã chọn hoặc được đánh dấu tạm dừng. Không mở lỗ vỏ. Không tạo mô hình 3D.

### I2 · Sơ đồ từng tầng, phòng và tuyến

**Làm.** Tạo bản vẽ phẳng cho các tầng khác nhau, cho phép dùng lại tầng mẫu có bảng sai khác. Gán mã cửa, phía nguồn/đích, quyền đi, kích thước, hướng mở, miền áp suất, vị trí chờ và các trục kỹ thuật. Lập đồ thị ga, điểm chuyển hàng, miền cách ly và nơi trú. Bổ sung mặt bằng riêng cho F01-L02, K10, H3P-L03, H70-L01 và C01-L05.

**Bàn giao.** Danh mục phòng và cửa có liên kết hai chiều, sơ đồ kết nối từ bệ đến F01, bài kiểm tra hai tuyến và danh sách điểm chung có thể làm cả hai đường bị khóa. Tách chiều dài đường dự kiến và đoạn đã đo.

**Đạt khi** truy được người từ F01 tới R04, kiện hàng tới F03, người cần hỗ trợ tới H70, robot tới N01 mà không nhảy qua vách. Thử xóa một cạnh, một ga, một nguồn và một lớp quyền. Tuyến không hợp lệ phải báo rõ. Nếu chưa có giải pháp xuyên vỏ, chỉ cho phép phương án chuyển cảnh đã ghi nhãn. I2 vẫn là 2D.

## B. Chứng minh trải nghiệm trên phạm vi nhỏ

### I3 · Bản đồ và điều khiển độc lập

**Làm.** Tách dữ liệu và bộ điều khiển dự kiến khỏi vòng vẽ Mk.II. Dựng giao diện bản đồ 2D theo vùng, mạn, tầng, tìm địa chỉ, vai truy cập và đường quay về. Dùng dữ liệu giả cho phòng chưa có hình. Không thay trang mặc định.

**Đạt khi** mở và đóng bản đồ 10 vòng không đổi lực, thời gian sân, góc nhìn, phim hoặc số lần nhận phím. Dữ liệu thiếu có thông báo và lối quay về. Ngoại tuyến vẫn hoạt động. Có thể tắt tính năng mà không chỉnh mã mô hình cũ.

### I4 · Mẫu 3D giới hạn

**Làm.** Chọn một nhánh F01, khoang đệm, sảnh nhận và một phần sân ga K10. Bắt đầu bằng khối đơn giản theo mét, thử tỷ lệ người và cáng, bán kính nhìn, va chạm, cửa và ánh sáng. Khóa lối nối chưa đủ cơ sở. Chưa nhân bản toàn tàu.

**Đạt khi** đi từ điểm vào được ghi nhãn tới ga, quay lại, dừng ở cửa đóng, không rơi khỏi cảnh và không làm đổi cửa chính Mk.II. Kiểm tra S01, S02, S08. Lưu ba góc tham chiếu cùng chi phí CPU, GPU nếu đo được và dung lượng nạp. Nếu chưa đạt tỷ lệ, sửa mẫu trước khi mở rộng.

### I5 · Xương sống vận tải

**Làm.** Mở rộng K00–K12 theo mô-đun, tuyến A/B/G, biển, trục nâng, hành trình rút gọn, bộ nhớ theo vùng và điều phối chuyển hàng. Cho phép xem vị trí đoàn trên bản đồ. Thử K10 → K04, một điểm đóng và tải đổi ca.

**Đạt khi** có 13 ga và 12 đoạn kề trên mỗi tuyến, phân biệt chiều đi, có đường dự phòng thực hoặc báo mất kết nối. S03 và S10 đạt. Tua nhanh không nhân đôi khách hoặc hàng. Lối vào vùng V vẫn bị giới hạn.

## C. Mở rộng thành thành phố

### I6 · Khu ở có thể sử dụng

**Làm.** Dựng trước H3P-L01, L03, G13 và R04, kiểm chứng hai lõi. Hoàn thiện L00–09, thử khu đối diện H3M rồi mới sinh biến thể. Mỗi phòng có mã ổn định. Không tải nội thất của mọi khu đồng thời.

**Đạt khi** địa chỉ tra ngược đúng tầng và mạn, 12.000 chỗ không trùng, không tính giường y tế hay trú tạm vào chỗ ở, kiểm tra S05 và hành trình học sinh. Chụp so địa chỉ R04 với mặt bằng.

### I7 · Dịch vụ và hệ sinh hoạt

**Làm.** Bổ sung H70–73, A1–A4 hai mạn, A50–51. Nối vận chuyển y tế, giáo dục, thực phẩm, nước và đồ trả. Tạo thử một lô từ vườn đến bếp và một hành trình cần cáng.

**Đạt khi** lô có nguồn và đích, không xuyên ngăn đang cách ly, S06 đạt. Đường sạch không đi qua phòng trả thải. Hiện rõ các số liệu chưa có cơ sở, không tự suy ra tự cung tự cấp.

### I8 · Chỉ huy và mũi

**Làm.** Dựng C01–04, quan sát N01–02 qua robot, đầu dữ liệu lên BRG và COM. Tách phòng chỉ huy dự phòng khỏi sảnh và đường cấp chính. Phân biệt màn cảm biến với kính nhìn thật.

**Đạt khi** khách chỉ tới khu cho phép, kíp trực có đường đổi ca, mất một nhánh dữ liệu hiện thời điểm nhận cuối và khả năng chuyển điều hành. S09 đạt ở CMD.

### I9 · Hậu cần và các vùng máy

**Làm.** Hoàn thiện F01–06, PWR, TANK, DRV. Nối F04/F05, bến hỗ trợ, các miền robot, vòng nhiệt và tuyến tháo thiết bị. Dùng số liệu Mk.II theo chiều đọc trước. Chỉ mở điều khiển hai chiều sau khi xử lý quyền sở hữu trạng thái.

**Đạt khi** xem được cả hai mạn, đủ tám cụm đẩy và 24 vòi trên bản đồ liên hệ. Tắt cụm hoặc ngắt nhiệt có ghi trạng thái đúng. Không thay mô-men, giả định khối lượng hay mức Δv gốc. S09 đạt ở đuôi. Không có tuyến người trong vùng phụt.

## D. Tích hợp, điện ảnh và phát hành

### I10 · Sinh hoạt và sự cố

**Làm.** Bổ sung lịch ca, mật độ theo vùng, hàng đợi, lượt tàu, luồng dịch vụ, sự kiện S01–S10 và lớp mặt cắt tách khỏi trạng thái vận hành. Chỉ hiện một phần cư dân gần người xem, tổng dân số tính riêng.

**Đạt khi** toàn bộ [10 tình huống](SYSTEMS.md) có nhật ký đầu vào và kết quả. Cùng cấu hình và thời gian cho cùng trạng thái. Sau khi đổi vùng, tổng người, chỗ và kiện được bảo toàn. Đổi lớp xem không làm thay đổi cửa.

### I11 · Hình ảnh và đầu ra

**Làm.** So mẫu vật liệu dưới ba kiểu sáng, kiểm tra biển ở tầm người, hạt ảnh, độ rung và tải vùng. Dựng thử [phim nội thất 90 giây](EXPERIENCE.md) theo từng đoạn ngắn trước. Xuất riêng tài sản quan trọng và mẫu xem thử, giữ quy trình C12.

**Đạt khi** ảnh so có vị trí, FOV, nguồn sáng và mốc thời gian. Có kiểm tra nhận diện trong ảnh xám, hai chiều tuyến, đầu và cuối cảnh, chữ ở kích thước nhỏ. Đo ba lượt ít nhất 30 giây trên mỗi cấu hình chốt, thêm 10 vòng đổi vùng. Không hứa FPS cho thiết bị chưa đo.

### I12 · Nghiệm thu và bàn giao

**Làm.** Mở trên máy sạch, kiểm thử web trực tuyến và ngoại tuyến, chuột, bàn phím, cảm ứng và chế độ giảm chuyển động. Kiểm tra lỗi thiếu vùng, mất kết nối đồ họa, tệp xuất và giấy phép. Viết hướng dẫn sử dụng dựa trên đúng chức năng đã làm.

**Đạt khi** kiểm thử Mk.II nguyên vẹn, các lỗi chặn có quyết định xử lý, đầu ra mới tách tên và đường dẫn, tài liệu có bảng tính năng thực, danh sách chưa xác minh và cơ chế quay lại phiên bản ổn định. Đánh dấu từng tiêu chí theo bằng chứng, không gộp vào nhánh gốc nếu chưa có yêu cầu.

## Quy ước cho lần tiếp theo

1. Đọc [README](README.md), [REVIEW](REVIEW.md) và mục của giai đoạn. Kiểm tra nhánh, commit đầu vào, thay đổi đang có, giới hạn phạm vi và đầu việc chặn.
2. Tách kết quả mới khỏi chuẩn C0 và C10. Khi có mã thực thi, dùng [quy trình kiểm thử](../TESTING.md), giữ ngưỡng cũ, thêm bài thử riêng cho chức năng mới. Kiểm tra `npm run offline` và `npm run test:offline` khi đụng đường tải tài sản. Kiểm tra C12 nếu thay bộ lắp cảnh hoặc camera.
3. Ghi ngày, commit đầu vào, kết quả, phương pháp, máy thử, vấn đề mới và bằng chứng vào nhật ký. Nếu một cổng chưa đạt, nêu phần chưa đạt. Chỉ đánh dấu đúng phạm vi có bằng chứng.
4. Dừng tại giai đoạn được giao. Câu lệnh mẫu cho lần sau như sau.

> Tiếp tục xác minh các mục còn mở trong REVIEW.md và RELEASE.md trên thiết bị đích. Giữ nguyên chuẩn Mk.II, atlas 2D và nội thất 3D. Không tự gộp nhánh.
