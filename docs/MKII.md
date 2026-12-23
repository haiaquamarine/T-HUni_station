# T-HUni Mk.II · Chạy thử C1–C10

[Chọn mức chi tiết, web độc lập và Blender C11–C12](PRODUCTION.md) · [Tiến độ](PROGRESS.md) · [Sơ đồ và ngân sách kỹ thuật](ENGINEERING.md) · [Kiểm thử](TESTING.md) · [Vấn đề mở](TECHNICAL_LIMITATIONS.md)

![Bốn góc của cùng mô hình WebGL](reference/c10/views.webp)

## Xem trong vài phút

1. Chạy `npm ci`, sau đó `npm run dev`. Dùng địa chỉ Vite in ra. Trên màn hình nhỏ, bảng điều khiển nằm dưới tàu. Trên màn hình rộng có thể cuộn riêng bảng bên phải.
2. Chọn **Nhìn từ trên**, bật **Vỏ xám** để xem phần vai, đế vòm và hốc. Tắt vỏ xám, chuyển giữa **Tham chiếu C0** và **Điện ảnh**. Cấu hình C0 ở đây chỉ khôi phục đèn. Muốn xem hình học cũ, mở [bộ ảnh gốc](reference/c0).
3. Chọn **Đuôi & động cơ** và kéo lực đẩy. Mở **Vận hành thử**, bật **Chạy theo thời gian**, đặt 100% rồi bấm **Đặt lại từ tắt**. Đợi qua bước khởi động. Thử tắt cụm 1, xem lực Z và mô-men Y. Thử giới hạn điện, sau đó ngắt nhiệt. Tắt các lỗi, chọn đủ tám cụm, tắt chế độ thời gian để quay lại điều khiển trực tiếp.
4. Chọn **Khoang tiếp nhận** và mở **Sân đỗ 07**. Bấm **Chạy**, dừng hoặc kéo tới giây 32. Tàu con thoi đỗ lệch phải theo hướng nhìn từ ngoài vào. **Giữ tuyến** giữ tàu ở giây 5 trong lần kiểm tra tiếp theo. Kéo thanh thời gian là xem trước, có thể đi thẳng tới pha sau. **Về đầu** dừng và trả về giây 0.
5. Mở **Phim thử**. Chọn **Cập bến** để theo tàu con thoi hoặc chọn **Từ người ra toàn tàu** để xem cú kéo lùi. Chọn tỷ lệ trước khi phát. Dùng **−1**, **+1** hoặc thanh thời gian khi muốn xem từng khung. **Ẩn giao diện** mở rộng khung nhìn, phím cách tạm dừng hoặc tiếp tục, Esc hoặc **Hiện điều khiển** trả lại các nút. **Thoát phim** giữ góc nhìn hiện tại cho điều khiển tự do. Bấm một góc có sẵn để quay về góc đó.
6. Nút máy ảnh dừng phim tại khung hiện tại và lưu PNG theo số khung. Bỏ chọn phơi sáng để lấy ảnh nét. Chọn **PNG phơi sáng 8 mẫu** để thử độ sâu trường ảnh và nhòe có giới hạn. Thử tại #3720. Khi quay lại điều khiển tàu hoặc sân đỗ, phim nhường quyền cho người dùng. Hành trình ngắn cũ vẫn có nút riêng.

## Đối chiếu hình học

Các con số lấy từ nhóm ngoại thất tĩnh trong `createStation`. Bản thể bao gồm cả lưới đơn. Số lô là số lưới trước cắt theo khung nhìn, chưa nhân các lượt vẽ bóng. Không cộng các lô dùng chung giữa nhiều khu. Sàn người, sao, đèn, hình phun sáng và nhóm vận tải được thống kê riêng khi thích hợp.

| Mốc | Tam giác | Bản thể | Lô | Vật liệu kể cả sprite |
|---|---:|---:|---:|---:|
| [C0](reference/c0/station.json) | 679.594 | 21.972 | 49 | 60 |
| [C1](reference/c1/station.json) | 695.914 | 22.013 | 51 | 60 |
| [C3](reference/c3/station.json) | 737.114 | 24.441 | 53 | 60 |
| [C4](reference/c4/station.json) | 699.930 | 22.678 | 57 | 60 |
| [C5](reference/c5/station.json) | 756.154 | 23.992 | 60 | 60 |
| [C6](reference/c6/station.json) và C7 | 756.154 | 23.992 | 64 | 67 |
| [C8](reference/c8/station.json) đến [C10](reference/c10/station.json) | 771.898 | 24.408 | 87 | 91 |

**C1–C2.** Vỏ dùng nội suy Hermite đơn điệu dọc X, giữ đáy nông và thân rộng về đuôi. Xem [hình chiếu phủ hai đường bao](reference/c1/profile.svg), [ảnh C1](reference/c1/contact.webp) và [camera](reference/c1/cameras.json). Kích thước dài × rộng × cao của ngoại thất C0 là 25,068 × 15,041898 × 7,478128 km. C1 đến C10 là 25,068 × 15,000419 × 7,480283 km. Các khung ý tưởng có độ co phối cảnh khác nhau, nhất là độ dài vai đuôi và độ cao vòm. Ưu tiên mũi thuôn, đỉnh chỉ huy phía trước và đuôi bo theo cùng một hình học. Tâm khoang và sàn dịch theo vỏ. Tọa độ cục bộ của người và khoảng zoom được giữ nguyên.

**C3–C4.** Các hốc bảo trì để lộ sườn, vỏ liên tục, lớp cách nhiệt, tấm giáp vát, cửa hoặc nắp và khóa. Dải giáp có chỗ hở để quan sát lớp dưới. Xem [số liệu theo khu và điểm neo đã lắp](reference/c10/flight.json). Phân khu đo theo tâm bản thể, ưu tiên mũi X < −8 km, đuôi X > 8 km, khung quanh hai sân đỗ, rồi bụng và lưng. Các lưới ghép xuyên khu nằm ở nhóm shared. [Thư viện](../src/architecture/districts.js) có 12 họ × 3 biến thể. 25 điểm lắp dùng 25 mã riêng, giữ chung khung vòng cho các công trình cùng chức năng. Phân khu mỹ thuật gồm chỉ huy, dân cư, nghiên cứu, công nghiệp, năng lượng, hậu cần. Các tải phụ tính gộp trong ngân sách C2.

**C5.** [Hai tuyến ống và thiết bị](reference/c5/contact.webp) chạy giữa hai tủ đầu dải, gá trên ray khoang trên và dưới. [Danh mục](../src/engineering/gantry.js) có 10 họ × 10 cấu hình kích thước, khoảng tâm 32 m. Điểm gốc là chân đế, +Y hướng lên. Xem ở khoảng 3 km để nhận dạng khung dài 1.900 m, ở vài trăm mét để thấy tủ 136 m, ống 13 m và thiết bị rộng 6–17,7 m. Từ sàn người xem cửa, thang bước 28 cm, tay vịn, bu lông 46 mm và đường hàn ở chân lan can. Có thể lần theo ống đôi qua cửa khóa tới hai hộp đấu nối trên sàn.

## Vật liệu và ánh sáng

**C6.** [Bảng 30 mẫu](reference/c6/swatches.svg) ghi màu nền sRGB, tỷ lệ kim loại M và độ nhám R. Các mẫu là thư viện lựa chọn, chỉ một phần được gắn lên mô hình. Dữ liệu chiều cao, AO, độ nhám và độ dốc tuyến tính. Bản đồ che tiếp xúc chỉ áp dụng một lần lên vỏ. Lớp triplanar lấy tọa độ thế giới, ô 32 m, hai kênh độ dốc và một kênh xước. Các tấm thay, hạt sơn và khe giữ UV riêng. Thép ram ở miệng đẩy, biển TH / 07 tạo khi tới gần sân trong phạm vi 6 km.

![C5 ở hàng trên và C6 ở hàng dưới, cùng đèn tham chiếu](reference/c6/comparison.webp)

C5 và C6 có cùng 21.774.336 texel gắn trực tiếp vào vật liệu, tương đương 83,06 MiB nếu lưu RGBA8 trước mipmap. C6 thêm 256 KiB cho texture shader, khoảng 341 KiB kể cả mipmap. Biển địa phương C9 thêm 1 MiB trước mipmap. Thử Basis Universal với ô RGBA 256² xuất từ `brushedTile()` bằng pngjs. Lệnh `basisu -file brush.png -ktx2 -uastc -linear -mipmap -output_file brush.ktx2` tạo 9 mức, 85.773 byte so với PNG 198.612 byte. Đây là kích thước tệp. Chưa đo VRAM hay chuyển tải chính sang KTX2. Mã sinh vân trực tiếp vẫn hoạt động độc lập. Mọi mẫu mới sinh bằng mã trong dự án, không thêm ảnh thương mại hay thay giấy phép tài sản cũ.

**C7.** [Tám cấu hình](../src/lighting/modes.js) lưu vị trí nguồn theo km, màu, nhiệt độ gần đúng theo K, cường độ chính, hắt, viền, bán cầu, môi trường, phơi sáng và hắt khoang. Nguồn chính hướng về (0, 1,7, 0), bóng PCF 2048² cập nhật khi đổi đèn. Hai đèn cục bộ rọi vào sân. Chế độ máy yếu bỏ bóng chính, đèn hắt sân và sprite. Màu theo ACES, quầng sáng chọn bằng sprite tại nguồn. Trình xem sử dụng MSAA, ảnh phơi sáng tích lũy mẫu trong khoảng nửa khung và không đọc lịch sử khung trước.

![C6 tham chiếu và C7 điện ảnh theo hàng, cùng vật liệu](reference/c7/rigs.webp)

## Mô phỏng minh họa

**C8.** Xem [phương trình và giả định](ENGINEERING.md). Cụm 1–4 ở +Z, 5–8 ở −Z, theo thứ tự [điểm lắp](../src/engineering/layout.js). Trạng thái cập nhật 30 Hz. Từ tắt, khởi động 1,5 s, chờ 0,5 s, tăng tối đa 20 điểm phần trăm mỗi giây, ổn định, giảm tối đa 35 điểm mỗi giây rồi nguội. Ngắt lỗi có hiệu lực ngay ở bước vật lý tiếp theo. Mô hình nhiệt gộp giả định 3×10¹⁰ J/K, nhiệt độ tối thiểu 300 K, khóa ở 1.150 K, nhả dưới 900 K khi hết lỗi. Nút quá nhiệt cưỡng bức tiếp điểm ngắt để thử, không thay số đo K. Ở 100% hai mạn triệt tiêu lực ngang nhưng còn mô-men Z khoảng +8,413 GN·m. Vòi cố định, cụm tư thế chỉ có hình học. Bỏ qua chuyển động quay và phản hồi bù tự động. Động cơ điện gia tốc dòng phản lực giả định, chỉ biểu diễn vùng nóng và ánh lõi.

**C9.** Sân vận tải có 16.440 tam giác trước biển. Người 1,8 m, robot 3 m, xe 9 m, kiện 12 m, tàu cứu sinh 21 m, con thoi 60 m, tàu hàng 160 m và vòm cấp km. Vi trọng lực giả định giày từ, ray dẫn động và chốt. 0–3 s chờ, 3–6 s giữ tuyến, 6–23 s tiếp cận, 23–26 s ghép, 26–28 s xác nhận kín, 28–39 s mở cửa cục bộ và đưa xe qua lại, 39–45 s đóng và tháo ghép, 45–60 s rời bến. Cửa khoang áp lực chính luôn đóng. Bên ngoài vùng phụt đuôi. Chuyển động định trước, không có mô hình lưu chất trong khóa khí.

## C10 · Bản dựng trên trình xem

| Giây | Cảnh | Điểm kiểm tra |
|---|---|---|
| 0–15 | Xuất hiện | Độ sáng tăng, đường bao |
| 15–35 | Lướt mũi | Vai trước và tầng chỉ huy |
| 35–55 | Chỉ huy | Kính, vòm và cột |
| 55–85 | Đô thị | Khác biệt mái và nhịp giáp |
| 85–115 | Cập bến | Theo con thoi đến lúc ghép |
| 115–135 | Bảo trì | Sàn ngoài và người |
| 135–155 | Khởi động | Màu 24 vòi theo diễn tiến C8 |
| 155–200 | Từ người ra toàn tàu | Bắt đầu cách mục tiêu 0,744 m, lùi theo tỷ lệ logarit |
| 200–230 | Quỹ đạo | Góc sau và mặt dưới |

[Đường camera](../src/cinematic/sequence.js) dùng spline Catmull–Rom lấy theo chiều dài cung, làm dịu hai đầu cảnh. Trục lên +Y, FOV dọc xác định tiêu cự theo tỷ lệ khung, lấy nét tại đích, nội suy phơi sáng độc lập. Thời gian phát bám đồng hồ thực và lượng tử hóa 24 Hz. Khi máy chậm có thể bỏ qua khung. Thanh thời gian truy cập trực tiếp 5.520 khoảng khung và điểm cuối #5520. Các lần cắt đổi góc ngay. Thời gian sân và động cơ có kịch bản riêng theo cảnh. Phim tạm ngưng trạng thái thủ công và khôi phục khi thoát.

![Mỗi hàng là một cảnh, từ trái sang phải là đầu, giữa và cuối](reference/c10/storyboard.webp)

[Ảnh so sánh 8 chế độ và 2 tùy chọn](reference/c7/modes.webp) theo thứ tự từ trái sang phải, từ trên xuống dưới gồm tham chiếu, điện ảnh, không gian sâu, gần sao, quỹ đạo, công nghiệp, khẩn cấp, kiểm tra, vỏ xám và máy yếu. [Thời gian đổi cấu hình tới khi lưu ảnh](reference/c7/cost.json) bao gồm đợi trình duyệt và mã hóa PNG, lấy một mẫu mỗi chế độ khi có các tác vụ khác trên cùng CPU. Không dùng số này để xếp hạng tốc độ GPU.

![Thử nghiệm tại khung 3720 trước khi thêm phụ kiện sàn, bên trái nét và bên phải tích lũy 8 mẫu](reference/c10/lens.webp)

Trường `lens.pass` là phép thử xem ảnh phơi sáng còn giống ảnh nét hay không. Giá trị false là khác biệt có chủ đích. Kiểm thử còn yêu cầu lần chụp nét tiếp theo khớp ảnh nét đầu. Tám mẫu dùng khẩu độ ảo, dịch phối cảnh ngoài trục và cửa trập nửa khung. Ở góc cận có thể thấy vệt quanh mép nền. Bản thử không kết xuất phim ngoại tuyến.
