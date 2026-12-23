# T-HUni Mk.II Cinematic · Hướng dẫn sử dụng

**Bản C0–C12 · 24/12/2026** · Nhánh [feature/thuni-mkii-cinematic](https://github.com/haiaquamarine/T-HUni_station/tree/feature/thuni-mkii-cinematic) · Giao diện đối chiếu tại [52aae88](https://github.com/haiaquamarine/T-HUni_station/commit/52aae88b1678047536a4e0d18a4a188971b3bd02)

T-HUni là mô hình ngoại thất tàu định cư liên sao dài khoảng **25 km**, rộng **15 km**, cao **7,5 km** tính cả ăng-ten. Bạn có thể đi từ toàn cảnh đến một người cao **1,8 m**, theo dõi tàu con thoi cập bến, thử sự cố động cơ rồi chụp lại góc mình thích. Các thông số kỹ thuật dùng để học cách đọc mô phỏng. Mô hình chưa được xác nhận về khả năng chế tạo hoặc bay thực tế.

![Tàu T-HUni nhìn từ trên, ngang, toàn cảnh và từ dưới](reference/c10/views.webp)

*Hàng trên từ trái qua phải là Nhìn từ trên và Nhìn ngang. Hàng dưới là Toàn cảnh và Nhìn từ dưới. Mũi thuôn nằm bên trái, cụm động cơ ở đuôi bên phải.*

<a name="muc-luc"></a>
## Chọn việc bạn muốn làm

| Mục tiêu | Đi thẳng đến |
|---|---|
| Mới tải về, muốn xem ngay | [1. Mở mô hình](#mo) · [2. Chuyến tham quan đầu tiên](#nhanh) |
| Điều khiển bằng chuột, bàn phím hoặc điện thoại | [3. Điều khiển và chín góc nhìn](#camera) |
| Tìm phi hành gia, hiểu kích thước con tàu | [4. Mốc người và hành trình ngắn](#nguoi) |
| Tăng độ đẹp, kiểm tra bề mặt, giảm giật | [5. Chi tiết và ánh sáng](#anh-sang) |
| Thử lực đẩy, tắt một cụm, giới hạn điện hoặc ngắt nhiệt | [6. Động cơ và cách đọc số liệu](#dong-co) |
| Xem con thoi hạ cánh, chuyển hàng hoặc chờ tuyến | [7. Sân đỗ 07](#san-do) |
| Xem phim, tua chính xác, chụp ảnh | [8. Chín cảnh phim](#phim) · [9. Lưu PNG](#png) |
| Mở Blender, dựng 4K, xuất GLB, EXR, MP4 hoặc HTML | [10. Tệp sản xuất và Blender](#blender) · [11. Tạo lại từ mã nguồn](#xuat) |
| Gặp lỗi, muốn trở về ban đầu hoặc tự kiểm tra | [12. Khắc phục và đặt lại](#loi) · [13. Bài tổng hợp](#tong-hop) |

**Cách đọc.** Chữ **đậm** chỉ tên nút hoặc nội dung cần tìm. Dấu → chỉ thứ tự thao tác. Các bài thực hành có thể làm riêng. Nếu chỉ dùng trình xem, bạn có thể bỏ qua mục 10 và 11.

<a name="mo"></a>
## 1. Mở mô hình

### Nếu đã có tệp THUni-Offline.html

1. Lưu tệp về máy. Nếu đang xem bản xem trước trong ứng dụng nhắn tin, hãy tải tệp gốc.
2. Nhấp đúp hoặc nhấp phải → **Open with** → chọn trình duyệt hỗ trợ WebGL 2. Bản này đã được thử với Chromium khi ngắt mạng.
3. Chờ dòng **Đang dựng ngoại thất…** biến mất. Chờ thêm nếu muốn dùng **Cận khuôn mặt**. Nút này chỉ sáng khi bản quét đã nạp xong.
4. Kiểm tra trạng thái ban đầu ở một lần mở mới. Bạn sẽ thấy **Toàn cảnh**, **Tự động**, **Điện ảnh**, lực đẩy **42%** và **3,62 mm/s**.

Mã, kiểu hiển thị và dữ liệu khuôn mặt nằm trong tệp. Bạn không cần cài Node.js hoặc Blender để xem bản này. Liên kết **Mã nguồn trên GitHub** ở chân trang cần mạng.

### Nếu chỉ có kho mã trên GitHub

Bạn cần Node.js 20.19+ hoặc 22.12+ và npm. Nếu dùng Git, mở PowerShell hoặc Terminal trong thư mục muốn chứa dự án rồi chạy từng dòng dưới đây.

```sh
git clone --branch feature/thuni-mkii-cinematic --single-branch https://github.com/haiaquamarine/T-HUni_station.git
cd T-HUni_station
npm ci
npm run dev
```

Nếu đã tải ZIP bằng **Code → Download ZIP** ở đúng nhánh, giải nén rồi mở Terminal tại thư mục chứa `package.json`. Chỉ chạy hai lệnh cuối. Mở địa chỉ **Local** do Vite in ra, thường là [http://localhost:5173](http://localhost:5173). Giữ cửa sổ lệnh mở khi xem. Nhấn `Ctrl+C` trong Terminal để dừng.

> **Điểm dễ nhầm.** Tệp `index.html` trong mã nguồn cần Vite xử lý. Để tạo tệp mở trực tiếp từ kho mã, chạy `npm run offline` sau khi cài gói. Tệp kết quả là `artifacts/c12/THUni-Offline.html`. Gói `THUni-MkII-C12.zip` chứa dự án dựng phim riêng, xem [mục 10](#blender).

<a name="nhanh"></a>
## 2. Chuyến tham quan đầu tiên

**Bài 1 · Tìm ba dấu hiệu nhận biết tàu trong khoảng hai phút**

1. Chọn **Toàn cảnh** → **Bay quanh tàu**. Để ý tháp cao nằm gần đầu thuôn và cửa khoang màu cam ở bên hông. Bấm **Dừng bay**.
2. Chọn **Đuôi & động cơ**, chờ camera đứng yên. Kéo **Lực đẩy** từ 42% lên 100% rồi về 0%. Quan sát ánh sáng ở các miệng vòi. Trả về 42%.
3. Chọn **Khoang tiếp nhận** → mở **Sân đỗ 07** → kéo thanh thời gian tới 32 giây. Tìm con thoi đỗ lệch phải, gần thiết bị chuyển hàng.
4. Cuộn xuống **Sàn bảo trì** → **Tầm người** → **Cận khuôn mặt**. Nhìn con số khoảng cách ở đáy khung.
5. Bấm **Từ tầm người ra toàn tàu**. Sau khi về **Toàn cảnh**, bấm biểu tượng máy ảnh.

**Tự kiểm tra.** Bạn đã thấy ba mốc gồm tháp chỉ huy, cụm vòi ở đuôi và sân đỗ. Ảnh đã lưu không có nút điều khiển. Nếu hành trình chỉ nhảy tới sàn, xem [chế độ giảm chuyển động](#nguoi).

### Các nút nằm ở đâu?

- **Trong khung 3D** có nhãn góc nhìn ở trên trái, bốn nút thu phóng, chụp và toàn màn hình ở trên phải. Dưới cùng là nút bay và khoảng cách.
- **Trên màn hình rộng**, cuộn riêng bảng bên phải. **Trên màn hình hẹp**, cuộn trang xuống dưới khung 3D. Vuốt ngoài mô hình để cuộn trang.
- Bấm tiêu đề **Phim thử · 3 phút 50 giây**, **Sân đỗ 07**, **Vận hành thử** hoặc **Giả định mô phỏng** để mở hay gập phần đó. Gập bảng chỉ giấu các nút. Muốn dừng hoạt động, dùng nút dừng tương ứng.

<a name="camera"></a>
## 3. Điều khiển và chín góc nhìn

| Bạn muốn | Chuột hoặc bàn phím | Điện thoại hoặc máy tính bảng |
|---|---|---|
| Xoay quanh tâm quan sát | Giữ chuột trái và kéo. Khi khung có tiêu điểm, dùng các phím mũi tên | Kéo một ngón |
| Tiến gần hoặc lùi xa | Cuộn con lăn, kéo bằng nút giữa, dùng nút **+** và **−**, hoặc phím `+`, `=`, `-` | Tách hai ngón để tiến gần, chụm để lùi xa |
| Dời tâm quan sát | Giữ chuột phải và kéo | Di chuyển đồng thời hai ngón cùng hướng |
| Lấy lại bố cục | Chọn lại góc mong muốn hoặc **Toàn cảnh** | Chạm tên góc |
| Xoay tự động | **Bay quanh tàu** đưa về toàn cảnh và xoay. **Dừng bay** giữ góc đang thấy | Chạm cùng nút |
| Mở rộng khung | Bấm biểu tượng bốn góc → bấm lại để thoát | Dùng khi trình duyệt có nút này |

Bấm vào vùng ảnh để khung nhận phím. Nếu đang chọn một thanh trượt, phím mũi tên có thể thay giá trị của thanh đó. Khi đang xem phim, kéo trên mô hình hoặc dùng nút thu phóng sẽ trả quyền điều khiển cho bạn.

**Cách đọc khoảng cách.** Đây là đoạn từ camera đến **điểm đang ngắm**. Khi đổi góc, tâm ngắm cũng thay đổi. Số đo tự chuyển sang mét khi dưới 1 km. Không dùng nó để đo độ cao trên lớp giáp hoặc khoảng hở an toàn.

| Nút trên giao diện | Nên tìm gì? | Ảnh đối chiếu |
|---|---|---|
| **Toàn cảnh** | Dáng tổng thể, mũi, tháp, khoang và đuôi | [Mở ảnh](reference/c10/overview.png) |
| **Nhìn từ trên** | Đường bao và các dãy tản nhiệt hai vai. Góc hơi nghiêng để giữ chiều sâu | [Mở ảnh](reference/c10/top.png) |
| **Nhìn ngang** | Chiều cao vòm, cột ăng-ten, đường cửa sổ dọc thân | [Mở ảnh](reference/c10/side.png) |
| **Mũi & chỉ huy** | Tầng kính, đế vòm và cụm ăng-ten phía trước | [Mở ảnh](reference/c10/bow.png) |
| **Đuôi & động cơ** | Hốc động cơ và các nhóm ba vòi | [Mở ảnh](reference/c10/stern.png) |
| **Khoang tiếp nhận** | Sân đỗ, con thoi, biển TH/07 và thiết bị chuyển hàng | [Mở ảnh](reference/c10/flank.png) |
| **Nhìn từ dưới** | Giáp bụng và kết cấu phía dưới đuôi | [Mở ảnh](reference/c10/underside.png) |
| **Tầm người** | Toàn thân phi hành gia, lan can và sàn. Nhãn trên khung đổi thành **Sàn bảo trì** | [Mở ảnh](reference/c10/deck.png) |
| **Cận khuôn mặt** | Kính mũ, khuôn mặt và đèn trên bộ đồ | [Mở ảnh](reference/c10/face.png) |

**Bài 2 · Xem cùng một chi tiết từ hai góc**

Chọn **Nhìn ngang**, tìm cửa khoang sáng màu cam. Chuyển sang **Khoang tiếp nhận** rồi kéo chuột trái một đoạn ngắn. Nhìn vị trí cửa so với mép sàn. Chọn lại **Khoang tiếp nhận** để phục hồi góc gốc. Nếu xoay quá xa, **Toàn cảnh** luôn là đường trở về nhanh nhất.

[↑ Mục lục](#muc-luc)

<a name="nguoi"></a>
## 4. Mốc người và hành trình ngắn

**Bài 3 · Tự đi từ 25 km đến tầm người**

1. Bấm **Hiện mốc người trên tàu**. Camera về toàn cảnh và dừng bay. Chờ nhãn **Người làm mốc** hiện trên tàu.
2. Bấm nhãn trong khung. Camera chuyển tâm ngắm sang khuôn mặt nhưng vẫn ở xa. Cuộn tiến vào từng nhịp ngắn. Bạn cũng có thể cuộn tiến ngay trên nhãn để bắt đầu.
3. Quan sát số km giảm rồi đổi sang m. Chọn **Tầm người** nếu muốn đến thẳng sàn. Bấm **Cận khuôn mặt** để đến sát mũ.
4. Để nhìn lại toàn tàu, chọn **Toàn cảnh**. Bấm **Ẩn mốc người trên tàu** nếu không cần nhãn nữa.

Mốc có thể tự ẩn khi camera đứng sai phía, mốc ra ngoài khung, tới quá gần, đang chuyển góc hoặc đang xem phim. Ba góc bám người khóa thao tác dời tâm và tăng tốc thu phóng. Riêng **Cận khuôn mặt** giới hạn khoảng cách khoảng 0,235–25 m. Muốn lùi xa hơn, hãy đổi góc.

| Cách xem | Hoạt động | Cách dừng |
|---|---|---|
| **Từ tầm người ra toàn tàu** dưới **Sàn bảo trì** | Hành trình khoảng 8 giây qua mặt → sàn → khoang → toàn cảnh. Nếu thiếu bản quét, bắt đầu từ sàn | Bấm **Dừng hành trình** để bỏ các chặng kế tiếp. Kéo khung nếu muốn ngắt ngay chuyển động đang diễn ra |
| **Từ người ra toàn tàu** trong **Phim thử** | Cảnh 8 dài 45 giây, từ giây 155 đến trước giây 200. Có thể tua từng khung | Bấm **Tạm dừng** để giữ khung hoặc **Thoát phim** để xoay tự do |

**Nếu hệ điều hành bật giảm chuyển động**, nút hành trình ngắn chuyển thẳng giữa sàn và toàn cảnh. Các nút chọn góc cũng chuyển ngay. Bạn vẫn có thể chọn từng cảnh phim và bước một khung mỗi lần.

<a name="anh-sang"></a>
## 5. Chi tiết và ánh sáng

### Ba cách điều chỉnh hình ảnh

**Chi tiết mô hình** quyết định cách vẽ hình học. **Ánh sáng** thay đổi hướng, sắc độ, cường độ và độ tương phản. Hai ô **Máy yếu** và **Vỏ xám** có thể bật riêng, kết hợp với bất kỳ cấu hình nào.

| Lựa chọn | Thay đổi | Dùng khi |
|---|---|---|
| **Tự động** | Xét khoảng cách, góc nhìn và kích thước chi tiết trên màn hình. Dùng bảy dải LOD từ 0 đến 6 | Khám phá hằng ngày, bay từ xa đến gần |
| **Đầy đủ · C10** | Giữ hình học gốc của ngoại thất, hiện nhãn **Hình học gốc** | Chụp ảnh đối chiếu, soi cạnh vòm và vòi |
| **Cân bằng** | Giữ ngưỡng sai số hình chiếu ước tính ở 0,30 pixel | Muốn thử một ngưỡng cố định khi đổi góc |
| **Tiết kiệm** | Cho phép đơn giản hóa mạnh hơn và giới hạn mật độ điểm ảnh ở mức 1 | Máy chậm hoặc màn hình có mật độ điểm ảnh cao |
| **Máy yếu** | Tắt bóng chính, đèn cục bộ của khoang và quầng sáng dạng ảnh | Thử giảm tải trước khi hạ độ chi tiết |
| **Vỏ xám** | Thay vật liệu ngoại thất bằng vật liệu xám và ẩn quầng sáng | Kiểm tra hình khối, đường nối, phần nhô lõm. Tắt trước khi đánh giá màu động cơ |

**Đọc LOD.** LOD là mức chi tiết. `LOD 0 / 6` ứng với khoảng gần nhất, `LOD 6 / 6` ứng với khoảng xa nhất. Ở chiều cao ảnh 1.080 pixel và góc nhìn dọc 37°, các mốc quy đổi là 10 m, 100 m, 1 km, 5 km, 20 km và 100 km. Có một vùng đệm để hình không đổi mức liên tục khi bạn cuộn qua ranh giới. Ở **Cân bằng** và **Tiết kiệm**, nhãn vẫn cho biết dải khoảng cách, còn ngưỡng đơn giản hóa giữ cố định.

### Chọn một trong tám kiểu ánh sáng

| Kiểu | Hiệu ứng dễ nhận ra | Góc thử |
|---|---|---|
| **Tham chiếu C0** | Dùng lại ánh sáng ban đầu trên thân Mk.II hiện tại. [Ảnh C0](reference/c0) lưu hình dáng cũ | Nhìn ngang |
| **Điện ảnh** | Đèn chính hơi ấm, có viền sáng tách tàu khỏi nền tối | Toàn cảnh |
| **Không gian sâu** | Ánh sáng lạnh, vùng tối sâu và tương phản rõ | Đuôi & động cơ |
| **Gần sao** | Ánh sáng trực tiếp mạnh, mặt hứng sáng nổi rõ | Nhìn từ trên |
| **Quỹ đạo** | Ánh sáng bù nhiều hơn, phần khuất có sắc xanh | Nhìn từ dưới |
| **Công nghiệp** | Tông ấm, đèn khoang sáng hơn | Khoang tiếp nhận |
| **Khẩn cấp** | Ánh đỏ cam, tăng đèn báo quanh khoang. Không tự kích hoạt lỗi động cơ | Khoang tiếp nhận |
| **Kiểm tra** | Ánh sáng trắng và đều hơn để soi các mối ghép | Mũi & chỉ huy |

[So sánh cùng một góc dưới tám kiểu đèn, Vỏ xám và Máy yếu](reference/c7/modes.webp). Đọc từng hàng từ trái sang phải theo thứ tự trong bảng. Hai ảnh cuối là **Vỏ xám** và **Máy yếu**.

**Bài 4 · Phân biệt vết tối và khe hình học**

1. Chọn **Mũi & chỉ huy** → **Đầy đủ · C10** → **Điện ảnh**. Để ý một khe tối dưới vòm.
2. Giữ nguyên camera, đổi sang **Kiểm tra**, bật **Vỏ xám**, rồi xoay nhẹ. Nếu đường viền thay đổi theo góc, nhiều khả năng đó là một phần hình khối. Nếu chỉ màu thay đổi, hãy kiểm tra vật liệu và đèn.
3. Bỏ **Vỏ xám**, chọn **Điện ảnh** và **Tự động**. Nếu máy giật, thử **Máy yếu** rồi mới thêm **Tiết kiệm**. Chỉ đổi một tùy chọn mỗi lần để biết thay đổi nào hữu ích.

[↑ Mục lục](#muc-luc)

<a name="dong-co"></a>
## 6. Động cơ và cách đọc số liệu

Chọn **Đuôi & động cơ**, tắt **Vỏ xám**. Bên dưới các góc quan sát có thanh **Lực đẩy**, dòng **Δv sau 1 giờ** và hai bảng có thể mở rộng.

![Góc đuôi cho thấy các cụm vòi đẩy](reference/c10/stern.png)

### Hai cách vận hành

- **Xem trước tức thời** là trạng thái khi bỏ chọn **Chạy theo thời gian**. Mỗi lần chỉnh, ứng dụng tính lại một trạng thái gần như ngay lập tức. Dùng để so hai cấu hình ở cùng mức yêu cầu.
- **Chạy theo thời gian** mô phỏng quá trình thay đổi lực, nhiệt độ và vận tốc tích lũy. Dùng khi muốn quan sát quá trình khởi động hoặc hạ lực. Bỏ chọn sẽ trở về xem trước và khởi tạo lại mô hình tính, nên hãy ghi số tích lũy trước khi bỏ chọn.

| Điều khiển | Tác dụng | Lưu ý |
|---|---|---|
| **Lực đẩy** | Đặt yêu cầu từ 0% đến 100% | Lực thực tế còn phụ thuộc điện, nhiệt, số cụm và thời gian tăng lực |
| **Giả định mô phỏng** | Mở phần giải thích về khối lượng, vòi đẩy và điều kiện tính | Đây là nội dung để đọc |
| **Đủ 8 cụm** hoặc **Tắt cụm 1** đến **Tắt cụm 8** | Chọn đủ 24 vòi hoặc cô lập một cụm gồm ba vòi | Mỗi lần chọn được một cụm. Trở về **Đủ 8 cụm** để khôi phục |
| **Giới hạn 0,6 TW** | Hạ công suất cấp tối đa xuống 0,6 terawatt | Nếu yêu cầu đã thấp hơn trần này, bạn có thể chưa thấy khác biệt |
| **Ngắt do quá nhiệt** | Ép động cơ ngắt lực. Bảng có dòng **Ngắt nhiệt** | Bỏ dấu chọn để cho phép phục hồi khi nhiệt độ đủ thấp |
| **Đặt lại từ tắt** | Xóa tích lũy, đưa cụm về trạng thái tắt, nhiệt độ 300 K và bật chạy theo thời gian | Giữ mức yêu cầu, cụm bị cô lập và các ô sự cố. Nếu còn yêu cầu lực, hệ thống có thể khởi động ngay |

### Đọc bảng Vận hành thử

Ở mức 42%, đủ tám cụm, không giới hạn điện và đang xem trước, bạn có thể thấy các dòng sau.

```text
Ổn định
1.008 TW · 6720 kg/s · 300 K
F xyz (MN)  -100.48 / 0.00 / 0.00
M xyz (GN·m)  -0.00 / -0.00 / 3.53
Xem trước tức thời
```

- **TW** là công suất tiêu thụ. Trong bảng kỹ thuật, dấu chấm là dấu thập phân. `1.008 TW` nghĩa là 1,008 terawatt.
- **kg/s** là lượng khối lượng phụt ra mỗi giây. **K** là nhiệt độ mạch hoạt động theo kelvin.
- **F xyz (MN)** là ba thành phần lực theo trục X, Y, Z, đơn vị meganewton. X dương hướng về đuôi, Y dương hướng lên lưng, Z dương hướng về phía khoang có sàn bảo trì. Lực X âm đẩy tàu về phía mũi.
- **M xyz (GN·m)** là mô-men quanh ba trục, đơn vị giganewton mét. Mô-men cho biết xu hướng làm tàu quay. Mô hình không tự xoay cả con tàu theo các số này. Giá trị `-0.00` có thể do làm tròn.
- **Δv sau 1 giờ** là mức tăng vận tốc lý tưởng tính từ thanh lực đẩy, giả định đủ tám cụm và giữ nguyên một giờ. Mức 0% cho 0,00 mm/s, 42% cho 3,62 mm/s và 100% cho 8,61 mm/s.
- **Δv tích lũy** chỉ hiện khi chạy theo thời gian, dùng lực đạt được qua từng bước tính. Đơn vị là µm/s, với 1.000 µm/s bằng 1 mm/s. Hạ lực về 0% làm ngừng tăng vận tốc khi lực đã hết. Phần đã tích lũy vẫn còn cho đến khi đặt lại hoặc rời chế độ chạy.

**Vì sao con số nhỏ?** Mô hình giả định tàu nặng 10¹⁴ kg, có 24 vòi tối đa 10 MN mỗi vòi, nghiêng khoảng 4,57°. Khối lượng rất lớn khiến mức tăng vận tốc trong một giờ chỉ vài mm/s. Camera đi cùng tàu. Bạn sẽ thấy thay đổi ở miệng vòi và bảng số liệu thay vì tàu lao khỏi màn hình.

### Bài 5 · Đo tác động của một cụm bị tắt

Bỏ chọn **Chạy theo thời gian**, **Giới hạn 0,6 TW** và **Ngắt do quá nhiệt**. Làm theo từng hàng từ trên xuống. Cột công suất dùng dấu thập phân như màn hình kỹ thuật. Ở cột lưu lượng, khoảng trắng tách hàng nghìn.

| Thao tác | Công suất | Lưu lượng | Điểm cần quan sát |
|---|---:|---:|---|
| 42%, **Đủ 8 cụm** | 1.008 TW | 6 720 kg/s | Lực Z gần 0 |
| Giữ 42%, chọn **Tắt cụm 1** | 0.882 TW | 5 880 kg/s | Lực Z khoảng 1,00 MN, mô-men Y khoảng 43,74 GN·m |
| Trở lại **Đủ 8 cụm**, kéo lên 100% | 2.400 TW | 16 000 kg/s | Dòng lý tưởng hiện 8,61 mm/s |
| Bật **Giới hạn 0,6 TW** | 0.600 TW | 4 000 kg/s | Lực X chỉ còn khoảng −59,81 MN |
| Bật thêm **Ngắt do quá nhiệt** | 0.000 TW | 0 kg/s | Dòng lý tưởng vẫn hiện 8,61 mm/s, trong khi lực thực bằng 0 |

**Tự kiểm tra.** Khi tắt một trong tám cụm ở 42%, lưu lượng mất 840 kg/s, đúng một phần tám mức ban đầu. Lực ngang xuất hiện vì hai bên không còn cân bằng. Bỏ cả hai ô sự cố sau bài này.

### Bài 6 · Khởi động nguội và giảm lực

1. Chọn **Đủ 8 cụm**, bỏ cả hai lỗi, kéo **Lực đẩy** về 0% và bấm **Đặt lại từ tắt**. Xác nhận **Chạy theo thời gian** đã bật.
2. Kéo lên 100%. Quan sát **Tắt → Khởi động → Chờ → Tăng lực → Ổn định**. Trong mô hình, hai giây đầu dành cho khởi động và chờ, sau đó mất khoảng năm giây để tăng từ 0 lên 100%. Máy chậm có thể bỏ qua một nhãn ngắn.
3. Kéo về 0%. Theo dõi **Giảm lực**, **Làm nguội** nếu còn nóng và cuối cùng **Tắt**. Quan sát Δv tích lũy khi lực về 0.
4. Muốn thử ngắt khẩn cấp, tăng lực rồi bật **Ngắt do quá nhiệt**. Mạch cũng tự ngắt từ 1.150 K. Sau khi bỏ lỗi, điều kiện cho phép chạy lại là nhiệt độ dưới 900 K.
5. Kết thúc bằng cách bỏ **Chạy theo thời gian**, bỏ các ô sự cố, chọn **Đủ 8 cụm**, đưa thanh về 42%.

<a name="san-do"></a>
## 7. Sân đỗ 07

Chọn **Khoang tiếp nhận** rồi mở **Sân đỗ 07**. Nếu cảnh quá tối, thử **Công nghiệp** và bỏ **Máy yếu**. Tìm con thoi dài gần 60 m ở phía phải khi nhìn từ ngoài vào. Cửa chính của khoang luôn kín. Cơ cấu chuyển động trong bài này là khóa, cửa phụ và thiết bị giao nhận.

![Khoang tiếp nhận và vị trí sân đỗ](reference/c10/flank.png)

| Điều khiển | Hành vi |
|---|---|
| **Chạy** / **Dừng** | Chạy hoặc giữ thời điểm hiện tại của chu kỳ 60 giây. Hết chu kỳ sẽ lặp lại |
| **Thanh thời gian sân đỗ** | Kéo để dừng chạy và xem một mốc cụ thể, bước 0,1 giây. Có thể dùng phím mũi tên khi thanh được chọn |
| **Về đầu** trong Sân đỗ 07 | Dừng và về 0 giây. Giữ nguyên ô giữ tuyến |
| **Giữ tuyến ở lần kiểm tra tới** | Khi chạy, giữ con thoi ở giây 5 của lần kiểm tra tiếp theo. Nếu đã qua giây 5, tàu hoàn thành lượt hiện tại trước |

### Bài 7 · Theo dõi một lượt cập bến

Bỏ giữ tuyến. Kéo thanh lần lượt tới các mốc sau. Dòng trạng thái xác nhận bạn đã tới đúng pha.

| Giây thử | Trạng thái | Quan sát |
|---:|---|---|
| 0 | Chờ | Ghi nhớ vị trí ban đầu của con thoi và xe |
| 5 | Kiểm tra tuyến | Tàu còn ngoài vị trí ghép nối |
| 18 | Tiếp cận | Tàu tiến vào, bắt đầu hạ độ cao |
| 24 | Ghép nối | Cổ nối vươn ra |
| 27 | Xác nhận kín | Cổ nối đã ghép, tín hiệu chuyển xanh |
| 32 | Chuyển hàng | Cửa phụ mở, xe và cần trục đang di chuyển. So tiếp với giây 34 |
| 40 | Đóng khóa | Cửa phụ đang khép, cổ nối còn giữ |
| 50 | Rời bến | Con thoi rút ra và nâng dần |

**Thử chặn tuyến.** Bấm **Về đầu** → bật **Giữ tuyến ở lần kiểm tra tới** → **Chạy**. Khi dòng trạng thái dừng tại `5.0 s · Tuyến bận`, bỏ chọn để đi tiếp. Nếu nút đang ghi **Chạy**, bấm nó. Lặp lại từ giây 18 để thấy lệnh chặn chờ tới lượt sau. Kéo thủ công tới 32 giây vẫn được vì thanh này cho phép xem trước. Kết thúc bằng cách bỏ giữ tuyến và bấm **Về đầu**.

[↑ Mục lục](#muc-luc)

<a name="phim"></a>
## 8. Phim thử · 3 phút 50 giây

Mở **Phim thử · 3 phút 50 giây** ở đầu bảng điều khiển. Bấm **Về đầu** trong bảng này để vào khung 0. Chọn tỷ lệ rồi bấm **Phát**. Phim được dựng ngay trong trình xem từ chuyển động đã lập trình. Tốc độ mục tiêu là 24 khung/giây. Nếu máy chậm, đồng hồ vẫn tiến và bạn có thể thấy nhảy khung.

### Bảng tra cảnh

Thời gian tính từ đầu phim. Cột cuối là số khung bắt đầu nếu bạn mở dự án Blender. Xem [27 hình đầu, giữa và cuối của chín cảnh](reference/c10/storyboard.webp) để chọn bố cục trước khi tua.

| Cảnh | Bắt đầu → kết thúc | Khung web | Blender | Điểm quan sát |
|---|---|---:|---:|---|
| 1 · Xuất hiện | 00:00 → 00:15 | #0 | 1 | Tàu dần hiện rõ trong nền tối |
| 2 · Lướt mũi | 00:15 → 00:35 | #360 | 361 | Mép mũi và các tầng phía trước |
| 3 · Chỉ huy | 00:35 → 00:55 | #840 | 841 | Vòm lớn, đài quan sát và ăng-ten |
| 4 · Đô thị | 00:55 → 01:25 | #1320 | 1321 | Cụm công trình, mái và tuyến kỹ thuật trên lưng |
| 5 · Cập bến | 01:25 → 01:55 | #2040 | 2041 | Camera theo con thoi vào sân |
| 6 · Bảo trì | 01:55 → 02:15 | #2760 | 2761 | Tiến tới sàn và phi hành gia |
| 7 · Khởi động | 02:15 → 02:35 | #3240 | 3241 | Các cụm động cơ từ tắt tới tăng lực |
| 8 · Từ người ra toàn tàu | 02:35 → 03:20 | #3720 | 3721 | Lùi từ cận mặt ra toàn cảnh |
| 9 · Quỹ đạo | 03:20 → 03:50 | #4800 | 4801 | Vòng qua đuôi và mặt dưới |

**Quy tắc đổi khung.** Lấy số giây nhân 24 để ra số khung web, rồi cộng 1 để ra khung Blender. Ví dụ 2 phút 35 giây bằng 155 giây, tương ứng `#3720` trên web và `3721` trong Blender. Thanh web có thể dừng ở mốc kết thúc `#5520`. Chuỗi xuất gồm đúng 5.520 ảnh, từ `#0` đến `#5519`, tương ứng Blender 1–5.520.

### Điều khiển phát

| Nút | Kết quả |
|---|---|
| **Cảnh phim** | Chọn tên để nhảy tới đầu cảnh và dừng tại đó. Muốn xem lại cảnh đầu khi đang chọn đúng tên này, bấm **Về đầu** |
| **Khung phim** | Kéo thanh để tìm thời điểm và tạm dừng. Ví dụ `155.00 / 230 s · #3720` là giây 155 của tổng 230 giây |
| **Phát** / **Tạm dừng** | Chạy tiếp hoặc giữ nguyên hình. Khi đã đến cuối, bấm **Phát** để xem lại từ đầu |
| **−1** / **+1** | Lùi hoặc tiến đúng một khung và dừng. Mỗi bước khoảng 0,0417 giây |
| **Về đầu** | Đưa phim về 0 giây và dừng. Đồng hồ sân đỗ riêng không bị đặt lại |
| **Thoát phim** | Giữ góc máy hiện tại để điều khiển tự do, trả mô phỏng về thiết lập của bạn. Dùng **Về đầu** nếu muốn xóa vị trí phát cũ |
| **16:9**, **21:9**, **2,39:1** | Lần lượt là khung phổ thông, khung siêu rộng và khung điện ảnh rộng hơn một chút. Đổi tỷ lệ sẽ vào hoặc tạm dừng phim. Khoảng đen ngoài ảnh là phần dư của khung xem |
| **Ẩn giao diện** | Phóng khung phim phủ vùng trang và giấu các nút. Khi đang ẩn, nhấn phím cách để tạm dừng hoặc tiếp tục |
| **Hiện điều khiển** / `Esc` | Lấy lại các nút mà vẫn giữ chế độ phim. Trên điện thoại, chạm nút mờ ở góc dưới phải |
| **PNG phơi sáng 8 mẫu** | Chỉ đổi cách lưu ảnh trong phim, xem [mục 9](#png) |

**Ai đang điều khiển tàu?** Trong phim, kịch bản điều khiển camera, lực đẩy và chuyển động sân đỗ. Phim dừng bay tự động và hành trình ngắn. Đồng hồ sân và vận hành động cơ thủ công tạm ngưng, có thể chạy tiếp sau khi thoát phim. Sửa thanh lực, đổi trạng thái vận hành, chỉnh sân đỗ, chọn góc khác hoặc kéo camera sẽ thoát phim. Muốn xem lại đúng một khung, hãy dùng thanh phim và hai nút bước khung.

### Bài 8 · So cảnh quay với đồng hồ sân đỗ

1. Chọn cảnh **Cập bến**. Ở `#2040`, phim đã qua 85 giây, còn kịch bản sân bắt đầu từ giây 3.
2. Kéo gần cuối cảnh, dùng **−1** hoặc **+1** để đến `#2736`. Đó là giây 114 của phim. Sân ở thời điểm 114 − 85 + 3 = 32 giây.
3. Lưu một ảnh bằng nút máy ảnh. Chọn **Thoát phim** → **Khoang tiếp nhận** → mở **Sân đỗ 07**, kéo đến 32 giây.
4. So vị trí con thoi và thiết bị vận chuyển giữa hai góc. Trạng thái sân cùng là **Chuyển hàng** dù camera khác nhau.

<a name="png"></a>
## 9. Lưu ảnh PNG từ trình xem

- **Chụp một góc tự do.** Chọn góc, chỉnh ánh sáng, đợi camera đứng yên rồi bấm biểu tượng máy ảnh. Trình duyệt tải một PNG không kèm giao diện, ví dụ `T-HUni-overview.png`.
- **Chụp trong phim.** Nút máy ảnh tạm dừng phim và đưa số khung vào tên. Ví dụ `T-HUni-mk2-03720.png`. Bấm **Phát** khi muốn tiếp tục.
- **Chụp lớn hơn.** Chọn **Đầy đủ · C10**, bỏ **Máy yếu** nếu máy đáp ứng, mở rộng cửa sổ hoặc bật **Toàn màn hình** trước khi chụp. Độ phân giải phụ thuộc kích thước vùng vẽ và mật độ điểm ảnh. Để xuất chính xác 3840 × 2160, dùng [bước hero](#xuat).
- **Nếu đang ẩn giao diện**, bấm **Hiện điều khiển** trước. Dùng nút máy ảnh vẫn lấy được ảnh sạch ngay cả khi màn hình đang có các nút.

### Bài 9 · Chụp hai phiên bản cùng một khuôn hình

1. Trong **Phim thử**, chọn **16:9** → **Từ người ra toàn tàu**. Kiểm tra `#3720`, bấm **+1** để tới `#3721` rồi **−1** để trở lại.
2. Bỏ **PNG phơi sáng 8 mẫu**, bấm máy ảnh, đổi tên tệp đã tải thành `mat-net.png`.
3. Giữ nguyên góc, tích **PNG phơi sáng 8 mẫu**, chụp lần nữa và đặt tên `mat-8-mau.png`. Tùy máy, thao tác này có thể lâu hơn.
4. Phóng ảnh tới 100%, nhìn cạnh mũ và đường nối phía sau đầu. Ảnh 8 mẫu cộng nhiều lần vẽ gần cùng thời điểm và mặt phẳng lấy nét. Hậu cảnh có thể mềm hơn, cạnh tương phản có thể để vệt. Bỏ tùy chọn khi cần đọc chữ hoặc soi chi tiết kỹ thuật.

![Khung 3720 trước và sau tích lũy tám mẫu](reference/c10/lens.webp)

*Trái là ảnh một lần vẽ, phải là ảnh tám mẫu. Cả hai cùng kích thước. Tám mẫu không làm độ phân giải tăng tám lần.*

[↑ Mục lục](#muc-luc)

<a name="blender"></a>
## 10. Tệp sản xuất và Blender

Nếu mục tiêu chỉ là xem tàu hoặc chụp PNG trên web, bạn đã có đủ công cụ ở các mục trên. Phần này dành cho người muốn chỉnh camera, dựng ảnh lớn hoặc làm hậu kỳ.

### Mở đúng tệp

| Tệp | Cách dùng |
|---|---|
| `THUni-Offline.html` | Trình xem có tương tác, dùng độc lập |
| `THUni-4K.png` | Ảnh màu 3840 × 2160, RGB 16 bit. Có thể xem [bản WebP trong kho mã](reference/c12/THUni-4K.webp) |
| `THUni-Orbit.mp4` | Phim mẫu đã dựng, 72 khung, 960 × 540, 24 khung/giây, dài 3 giây. Có [bản MP4 gọn](reference/c12/preview.mp4) trong kho mã |
| `THUni-MkII.blend` | Mở bằng Blender để chỉnh sửa cảnh đóng gói, có vật liệu, camera và chuyển động theo chín cảnh |
| `station.glb` | Mô hình tĩnh dùng để nhập vào phần mềm 3D khác. Muốn xem camera chuyển động, mở BLEND |
| `THUni-4K.exr` | Ảnh nhiều lớp lưu dữ liệu tuyến tính để hậu kỳ. Trình xem ảnh phổ thông có thể không đọc được |
| `frames/` | Chuỗi 72 PNG gốc của đoạn phim thử, từ `THU_05040.png` tới `THU_05111.png` |
| `track.json` và `brush.png` | Dữ liệu camera và chuyển động từng khung, cùng ô vân kim loại dùng khi lắp cảnh |
| `scale.json`, `bounds.json`, `full.json`, `verified.json`, `media.json` | Báo cáo tỷ lệ, kích thước, hình học, bản nhập và dữ liệu đầu ra |

Các tệp sản xuất lớn được tạo ở `artifacts/c12/` bằng [mục 11](#xuat). Nếu đã có `THUni-MkII-C12.zip`, hãy giải nén và tìm BLEND, GLB, EXR, chuỗi PNG cùng các báo cáo ở đó. HTML, ảnh PNG 4K và MP4 là ba tệp xem riêng. Kho mã chứa các mẫu gọn và công cụ tạo lại.

![Đầu, giữa và cuối đoạn phim quỹ đạo](reference/c12/sequence.webp)

### Bài 10 · Dựng một ảnh từ dự án có sẵn

1. Mở **Blender 4.3.2** → **File → Open** → chọn `THUni-MkII.blend` đã giải nén. Dùng **Save As** nếu muốn chỉnh trên bản sao.
2. Nếu chưa nhìn qua camera, đặt con trỏ trong cửa sổ 3D rồi bấm `NumPad 0` hoặc chọn **View → Cameras → Active Camera**. Phím này bật hoặc tắt góc camera.
3. Đặt khung hiện tại trên dòng thời gian thành **331**. Đây là `#330` trên web, tức giây 13,75 của cảnh **Xuất hiện**. Thử **3721** để xem mặt hoặc **5041** để xem đầu đoạn quỹ đạo đã xuất.
4. Để thử nhanh, dùng thiết lập mở sẵn 1920 × 1080 và giảm tỷ lệ xuống 50%. Trong **Output Properties**, đặt 3840 × 2160 ở 100% khi muốn ảnh UHD.
5. Nhấn `F12` hoặc **Render → Render Image**. Sau khi dựng xong, trong cửa sổ ảnh chọn **Image → Save As** và lưu PNG vào thư mục riêng. Dựng một ảnh bằng F12 chưa tự tạo cặp EXR và PNG như lệnh `hero`.
6. Kiểm tra viền tàu, đèn khoang và nhiễu ở vùng tối. Khung hình trong Blender có thể khác màu trên web do Cycles, đường ánh sáng và cách xử lý màu AgX.

**Đọc EXR.** Dùng **Combined** để xem ảnh tổng, **Depth** để lấy khoảng cách, **Normal** để biết hướng bề mặt, **Emit** để tách vùng phát sáng, **DiffCol** và **GlossCol** để lấy màu khuếch tán và màu phản xạ. Hai lớp màu cuối chưa chứa đầy đủ ánh sáng để tự cộng thành ảnh hoàn chỉnh. EXR có 17 kênh thuộc sáu lớp trên.

**Lưu ý khi nhập GLB.** Tệp đã dùng mét. Không nhân kích thước thêm 1.000 lần. Tàu dài gần 25.068 m. Dùng [cụm mẫu](reference/c12/pilot.glb) nếu muốn kiểm tra đơn vị trước. Khối **Reference_1m** phải có cạnh 1 m và con thoi **Tender** dài khoảng 59,56 m. GLB giữ dạng tĩnh, còn BLEND có chuyển động camera, phát sáng động cơ và thiết bị sân. Các nút mô phỏng tương tác vẫn thuộc trình xem web.

<a name="xuat"></a>
## 11. Tạo lại từ mã nguồn

Chạy lệnh từ thư mục có `package.json` của nhánh Mk.II. Nếu chưa dùng Terminal, làm theo [mục 1](#mo) đến hết `npm ci`. Để nhập lệnh mới khi đang chạy máy chủ phát triển, mở thêm một cửa sổ Terminal tại cùng thư mục.

### Chọn đúng công cụ cho việc cần làm

| Mục tiêu | Công cụ bổ sung sau khi cài gói | Lệnh |
|---|---|---|
| Mở web để phát triển | Trình duyệt WebGL 2 | `npm run dev` |
| Đóng gói web nhiều tệp | Vite đã được cài bởi npm | `npm run build` rồi `npm run preview` để xem thư mục `dist/` |
| Mang một tệp HTML sang máy khác | Trình duyệt WebGL 2 trên máy xem | `npm run offline` |
| Kiểm tra bản ngoại tuyến | Chromium cho Playwright | `npm run test:offline` sau khi tạo HTML |
| Xuất mô hình GLB | Chromium cho Playwright và Blender | `npm run film:export` |
| Lắp cảnh và dựng ảnh | Blender 4.3.2 có Cycles | Các bước `assemble`, `check`, `proof`, `noise`, `hero`, `clip` |
| Ghép phim và kiểm tra | FFmpeg có libx264 cùng FFprobe | Các bước `encode` và `verify` |

Để cài Chromium phục vụ các lệnh tự động, chạy `npx playwright-core install chromium`. Nếu đã có trình duyệt phù hợp, có thể đặt `CHROMIUM_PATH` trỏ đến tệp thực thi. Khi dùng lệnh xuất, hãy kiểm tra công cụ bằng `blender --version`, `ffmpeg -version` và `ffprobe -version`. Nếu Terminal không tìm thấy chúng, thêm vào PATH hoặc đặt các biến `BLENDER`, `FFMPEG`, `FFPROBE` bằng đường dẫn thực tế. Không cần cài các công cụ dựng phim để dùng bản HTML.

### Bài 11 · Từ mô hình web đến một ảnh 4K

> **Trước khi chạy.** Các lệnh xuất dùng lại tên tệp trong `artifacts/c12/`. Hãy sao lưu thư mục này nếu có kết quả muốn giữ. Chỉnh camera trong BLEND xong nên lưu một bản riêng trước khi chạy lại `assemble`.

1. Chạy `npm run film:export -- --pilot`. Mở `artifacts/c12/scale.json` và tìm `cubeMetres`. Ba cạnh đạt 1 m cho thấy phép đổi đơn vị đúng.
2. Chạy `npm run film:export`. Lệnh kiểm lại cụm mẫu rồi xuất toàn tàu, đường máy và vân. Kết quả chính gồm `station.glb`, `track.json` và `brush.png`. Lệnh tái tạo từ mã nguồn, độc lập với góc và cấu hình đang xem trong trình duyệt.
3. Chạy `npm run film:render -- assemble check`. Kiểm tra sự xuất hiện của `THUni-MkII.blend` và `verified.json`. Bản chuẩn có 20 ảnh đóng gói và 5.520 khung camera.
4. Chạy `npm run film:render -- proof noise`. Xem [ảnh thử](reference/c12/proofs.webp) để đối chiếu bản xám, bản vật liệu, đuôi, sân và khuôn mặt. Bước `noise` giữ camera cố định, thay hạt ngẫu nhiên để kiểm tra nhiễu.
5. Chạy `npm run film:render -- hero`. Mở `THUni-4K.png` để xem màu cuối và giữ `THUni-4K.exr` cho hậu kỳ. Kiểm tra kích thước 3840 × 2160.

**Muốn dựng trọn bộ mẫu?** Sau `npm run film:export`, lệnh `npm run film:render` lần lượt lắp cảnh, kiểm tra, dựng thử, đo nhiễu, dựng ảnh 4K, dựng 72 khung phim, mã hóa và xác minh. Nếu đã làm năm bước trên, chỉ cần `npm run film:render -- clip encode verify` để hoàn tất phần còn lại. Lệnh `verify` cần đủ dữ liệu trung gian của quy trình. Bản mặc định chỉ dựng đoạn quỹ đạo 3 giây dù dự án có đủ 230 giây chuyển động.

### Bài 12 · Tự dựng một giây chuyển hàng

Thực hiện sau khi có `artifacts/c12/THUni-MkII.blend`. Giữ một bản sao đầu ra mặc định trước khi chạy. Ví dụ lấy khung 2736–2759, ngay trước khi chuyển từ **Cập bến** sang **Bảo trì**. Chỉ dựng 24 khung ở 640 × 360, mỗi điểm ảnh 3 mẫu để thử bố cục.

**Windows PowerShell** · Dùng một cửa sổ mới để các biến chỉ áp dụng cho lần thử này.

```powershell
$env:FIRST_FRAME = "2736"
$env:FRAME_COUNT = "24"
$env:CLIP_WIDTH = "640"
$env:CLIP_SAMPLES = "3"
npm run film:render -- clip encode
```

**Linux hoặc macOS**

```sh
FIRST_FRAME=2736 FRAME_COUNT=24 CLIP_WIDTH=640 CLIP_SAMPLES=3 npm run film:render -- clip encode
```

**Tự kiểm tra.** Mở `artifacts/c12/THUni-Orbit.mp4`. Tên tệp vẫn ghi Orbit dù nội dung là sân đỗ. Phim dài một giây, có 24 hình ở 24 hình/giây. Sao chép ra ngoài với tên `Cap-ben-1s.mp4`. Đóng cửa sổ PowerShell vừa dùng hoặc xóa các biến trước khi dựng lại phim mặc định.

| Biến | Ý nghĩa | Giá trị mặc định |
|---|---|---:|
| `FIRST_FRAME` | Khung đầu theo số web, từ 0 đến 5519 | 5040 |
| `FRAME_COUNT` | Số ảnh liên tiếp. Khung đầu cộng số lượng không vượt 5520 | 72 |
| `CLIP_WIDTH` | Chiều rộng ảnh. Chiều cao tính theo 16:9. Chọn bội số của 32 để hai cạnh đều chẵn | 960 |
| `CLIP_SAMPLES` | Số mẫu trên mỗi điểm ảnh video. Nhiều mẫu thường giảm nhiễu và kéo dài thời gian | 4 |
| `HERO_SAMPLES` | Số mẫu trên mỗi điểm ảnh cho bước `hero` | 16 |
| `THREADS` | Giới hạn số luồng Blender, hữu ích khi cần dùng máy cho việc khác | 0, tự chọn |

Nếu chỉ chạy lại `encode`, cần giữ cùng số khung bắt đầu và số lượng đã dựng. Khi thay đổi dự án, nên xuất sạch sang một bản sao thư mục để tránh ghép nhầm ảnh cũ. Bộ lọc giảm nhiễu khi mã hóa MP4 không làm thay đổi chuỗi PNG gốc.

[↑ Mục lục](#muc-luc)

<a name="loi"></a>
## 12. Khắc phục và đặt lại

### Trở về trạng thái dễ đối chiếu

1. Bấm `Esc` hoặc **Hiện điều khiển**, thoát toàn màn hình nếu cần. Trong bảng phim, chọn **16:9**, bỏ **PNG phơi sáng 8 mẫu**, bấm **Về đầu** rồi **Thoát phim**.
2. Ở **Sân đỗ 07**, bỏ giữ tuyến và bấm **Về đầu** trong đúng bảng sân.
3. Trong **Vận hành thử**, bỏ chạy theo thời gian và các lỗi, chọn **Đủ 8 cụm**, đưa **Lực đẩy** về 42%.
4. Chọn **Tự động**, **Điện ảnh**, bỏ **Máy yếu** và **Vỏ xám**. Nếu nút đang ghi **Ẩn mốc người trên tàu**, bấm để tắt mốc.
5. Chọn **Toàn cảnh**. Kiểm tra **3,62 mm/s** và sân ở **0.0 s · Chờ**. Đây cũng là cấu hình đầu vào cho các bài so sánh.

### Tra nhanh theo triệu chứng

| Triệu chứng | Nên thử |
|---|---|
| Màn hình trống hoặc báo không thể mở mô hình 3D | Kiểm tra đã mở đúng bản HTML độc lập hoặc địa chỉ Vite. Thử trình duyệt hỗ trợ WebGL 2, kiểm tra tăng tốc đồ họa và tải lại |
| Báo kết nối đồ họa bị gián đoạn | Chờ trình duyệt khôi phục. Nếu chưa phục hồi, đóng bớt thẻ nặng, tải lại, thử **Tiết kiệm** và **Máy yếu** |
| Không thấy các nút phía dưới | Cuộn bảng bên phải hoặc cuộn trang trên điện thoại. Nếu phim đang phủ trang, bấm `Esc` hoặc **Hiện điều khiển** |
| Không thấy nút toàn màn hình | Trình duyệt có thể không hỗ trợ toàn màn hình ở ngữ cảnh hiện tại. Thử mở tệp hoặc trang trong cửa sổ trình duyệt riêng |
| Nút **Cận khuôn mặt** bị mờ | Chờ hết tải. Nếu có cảnh báo thiếu mẫu, bản chạy từ mã cần `LeePerrySmith.glb`, `LeePerrySmith-color.jpg` và `LeePerrySmith-normal.jpg` trong `public/assets/`. Có thể tiếp tục từ **Tầm người** |
| Mất mốc người, zoom không tới sàn | Chọn **Toàn cảnh**, bật lại mốc, bấm đúng nhãn **Người làm mốc** rồi mới cuộn. Hoặc chọn hẳn **Tầm người** |
| Tàu không đổi màu khi tăng lực | Thoát phim, tắt **Vỏ xám** và **Máy yếu**, kiểm tra các ô lỗi và chờ tăng lực nếu đang chạy theo thời gian |
| Phim tự dừng hoặc thoát | Đổi cảnh, tỷ lệ, tua và chụp sẽ tạm dừng. Kéo mô hình hoặc thay điều khiển sân, động cơ sẽ thoát phim |
| Sân dừng ở giây 5 | Bỏ **Giữ tuyến ở lần kiểm tra tới** rồi bấm **Chạy** nếu đang dừng |
| Ảnh lưu không đủ 4K | Nút máy ảnh lưu theo vùng vẽ hiện tại. Dùng bước `hero` để lấy đúng UHD |
| Hình trong Blender khác màu hoặc còn hạt | So cùng khung, cùng tỷ lệ 16:9. Kiểm tra AgX, tăng mẫu ở một ảnh thử và xem vùng tối trước khi dựng dài |
| Lệnh báo thiếu tệp hoặc phần mềm | Kiểm tra thư mục chứa `package.json`, cài gói bằng `npm ci`, kiểm tra đường dẫn công cụ và chạy lại bước tạo đầu vào còn thiếu |

**Giới hạn cần biết.** Chưa xác minh mục tiêu FPS trên điện thoại, GPU tích hợp và GPU rời. Bản BLEND đã được kiểm tra khi mở riêng trong thư mục tạm trên máy dựng. Việc xác nhận trên máy thứ hai vẫn còn mở. Bộ xuất chưa dựng toàn phim 230 giây hoặc 8K. Xem [danh sách vấn đề](TECHNICAL_LIMITATIONS.md) trước khi lên lịch dựng dài.

[↑ Mục lục](#muc-luc)

<a name="tong-hop"></a>
## 13. Bài tổng hợp · Làm bộ ảnh giới thiệu con tàu

**Bài 13 · Thể hiện quy mô tàu qua bốn ảnh.** Tạo một thư mục riêng, chọn **Đầy đủ · C10** nếu máy đáp ứng và đổi tên sau mỗi lần tải ảnh.

| Tên ảnh gợi ý | Cách làm | Dấu hiệu đạt |
|---|---|---|
| `01-ngoai-that.png` | **Toàn cảnh** → **Điện ảnh** → chụp | Nhìn trọn mũi, ăng-ten và đuôi |
| `02-cap-ben.png` | **Khoang tiếp nhận** → **Công nghiệp** → sân ở 32 giây | Thấy con thoi và khu chuyển hàng |
| `03-con-nguoi.png` | Đổi về **Điện ảnh** → cảnh **Từ người ra toàn tàu** → `#3720` → bật tám mẫu → chụp | Thấy mặt qua kính mũ, hậu cảnh dịu hơn |
| `04-dong-co.png` | **Thoát phim** → **Đuôi & động cơ** → **Không gian sâu** → đủ tám cụm, 100%, không lỗi → chụp | Phân biệt được các nhóm vòi sáng với lớp giáp xung quanh |

Kết thúc bằng [quy trình đặt lại](#loi). Khi chia sẻ hình có khuôn mặt, giữ ghi công **Infinite, 3D Head Scan by Lee Perry-Smith / Infinite Realities**, [nguồn Triplegangers](https://www.triplegangers.com/), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Bản quét đã được thu phóng, đặt trong mũ và điều chỉnh vật liệu. Xem [ghi công gốc](../public/assets/LeePerrySmith-LICENSE.txt).

### Khi cần tìm hiểu sâu hơn

- [Thiết kế và cơ sở kỹ thuật](ENGINEERING.md) giải thích giả định khối lượng, lực, nhiệt và vùng chức năng.
- [Các thay đổi C1–C10](MKII.md) giải thích hình học, vật liệu, đèn và đường máy. [Quy trình C11–C12](PRODUCTION.md) đi sâu vào tối ưu và dựng phim.
- [Hướng dẫn kiểm thử](TESTING.md) giải thích `npm test`, `npm run check`, chụp ảnh đối chiếu và đo hiệu năng. [Checklist tiến độ](PROGRESS.md) phân biệt kết quả đã đo và phần cần xác minh.
- [Trở lại mục lục](#muc-luc) · [Mở mã nguồn](../README.md)
