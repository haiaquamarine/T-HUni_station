# T-HUni Mk.IV Space City · Hướng dẫn sử dụng

**Bản S16 · 24/12/2026** · [Nhánh feature/thuni-mkiv-space-city](https://github.com/haiaquamarine/T-HUni_station/tree/feature/thuni-mkiv-space-city) · [Phiên bản đã đối chiếu 8aa1214](https://github.com/haiaquamarine/T-HUni_station/commit/8aa12143bd22ebfa9d575461d48d19cc566d4b84)

Bạn đang đứng ở quảng trường Thiên Hà lúc 09:00. Phía trước là mô hình quỹ đạo màu vàng. Từ đây bạn có thể đi bộ đến trường, theo một gia đình qua ba thời điểm trong ngày, hoặc thử xem điều gì xảy ra nếu cả thành phố phải sống với nguồn điện bị cắt giảm.

**Lần đầu sử dụng**, hãy mở `THUni-MkIV-S16.html` rồi làm [bài tham quan 5 phút](#tham-quan). Nếu chỉ muốn xem phim, mở `THUni-MkIV-S16.mp4` trong gói đã giải nén.

![Quảng trường Thiên Hà nhìn từ tầm mắt, với biểu tượng quỹ đạo ở giữa đại lộ](evidence/city.webp)

<a id="danh-muc"></a>
## Chọn việc bạn muốn làm

| Tôi muốn… | Mở mục |
|---|---|
| Biết nên bấm vào tệp nào | [1. Chọn phiên bản và mở chương trình](#mo) |
| Xem ngay thành phố | [2. Chuyến tham quan 5 phút](#tham-quan) |
| Đi, quay đầu, đổi khu và đổi giờ | [3. Điều khiển và thời gian](#dieu-khien) |
| Đọc mã địa chỉ, tìm nhà, chợ hoặc trường | [4. Bản đồ và danh bạ 19 điểm](#ban-do) |
| Theo chân một gia đình, đổi chỗ ở, tăng dân số | [5. Cư dân](#cu-dan) |
| Đặt chỗ, mở bàn, chuyển bệnh nhân | [6. Dịch vụ](#dich-vu) |
| Đổi tàu, tính giờ đến và thử lỗi ga | [7. Đi tàu](#di-tau) |
| Giao thực phẩm, nhận phần ăn và thử thiếu người | [8. Hàng hóa](#hang-hoa) |
| Đổi ánh sáng, lưu phố, mở Mk.II–III | [9. Tùy chọn](#tuy-chon) |
| Thử sống trên tàu trong 1, 10 hoặc 30 năm | [10. Hành trình](#hanh-trinh) |
| Đọc sổ và giải thích vì sao thiếu nguồn | [11. Tám tài khoản](#so) · [12. Ba thí nghiệm](#thi-nghiem) |
| Tua phim, xem từng khung | [13. Phim](#phim) |
| Tìm lại bản lưu, xử lý lỗi, chạy từ GitHub | [14. Khắc phục](#loi) · [15. Mã nguồn](#ma-nguon) |

<a id="mo"></a>
## 1. Chọn phiên bản và mở chương trình

Nếu có tệp ZIP, hãy **giải nén toàn bộ** vào một thư mục trước khi mở. Trên Windows, bấm chuột phải vào tệp ZIP, chọn **Extract All… / Giải nén tất cả…**. Mở tệp HTML bằng Chrome hoặc Edge có WebGL 2. Nếu ứng dụng xem trước chỉ hiện mã, hãy tải tệp về rồi mở bằng trình duyệt.

| Tệp trong gói S16 | Dùng khi nào |
|---|---|
| **THUni-MkIV-S16.html** | Điểm bắt đầu đầy đủ. Có phố 3D, sáu bảng dưới màn hình, Hành trình và Phim |
| THUni-MkIV-S16.mp4 | Xem phim 18 giây bằng trình phát video, kể cả khi trình duyệt dựng 3D chậm |
| THUni-MkIV-S12.html | Mở lại bản phố trước khi có mô phỏng dài hạn và phim Mk.IV |
| THUni-Offline.html | Trở về ngoại thất Mk.II và các lối vào nội thất Mk.III |
| THUni-Interior-2D.html | Tra sơ đồ tầng, cửa, phòng và tuyến trong atlas Mk.III |
| THUni-Interior-3D.html | Đi bộ trong các khu nội thất mẫu Mk.III |
| inspection/matrix.csv | Mở bằng ứng dụng bảng tính để so 36 kết quả có sẵn |
| inspection/checkpoints/ | Xem dữ liệu từng mốc và các cặp tệp trước/sau sự cố |
| source/ | Mã nguồn và tài liệu. Người chỉ muốn trải nghiệm có thể bỏ qua |

**Chỉ có một tệp HTML S16?** Thành phố, bảng dài hạn và phim dựng trực tiếp vẫn dùng được ngoại tuyến. Muốn mở các liên kết sang phiên bản cũ, cần đặt các HTML tương ứng cạnh nhau. Khi chạy từ repo, xem [mục 15](#ma-nguon).

### Ba cách quan sát cùng một con tàu

| Chế độ | Bạn điều khiển gì? | Điều cần nhớ |
|---|---|---|
| Phố 3D | Camera, giờ trong ngày, dịch vụ, tàu và lô hàng | Bạn là người quan sát. Đi camera vào lớp không tự đăng ký học cho ai |
| Hành trình | Nhu cầu và tồn kho của 12 khu qua nhiều năm | Chạy bằng ngày thử nghiệm riêng. Bấm +30 ngày không làm đồng hồ phố nhảy một tháng |
| Phim | Sáu cảnh đã dàn dựng | Phim có đồng hồ và camera riêng. Tua phim không giao hàng hay đổi nhà |

**Phạm vi mô hình.** Mỗi khu có một đoạn phố đại diện. Sức chứa lấy từ sổ mô phỏng. Không thể đếm giường bằng số căn nhìn thấy, hay suy ra dân số từ số người trên đường. Vành quay 1,25 vòng/phút là giả định thiết kế. Chương trình chưa xác nhận điều kiện sống thực tế cho con người.

<a id="tham-quan"></a>
## 2. Chuyến tham quan 5 phút

Bắt đầu từ một lần mở mới, chọn **H3P · Thiên Hà** và giữ đồng hồ ở 09:00. Nếu đã có phiên muốn giữ, xem [cách lưu](#tuy-chon) trước. Các bài sau có thể làm riêng, không bắt buộc theo thứ tự.

1. **Nhìn quanh.** Giữ chuột trái và kéo ngang. Tìm biểu tượng quỹ đạo màu vàng ở trung tâm. Nhấn **M** để mở **Bản đồ**.
2. **Thử đến trường.** Chọn **Học viện**. Bạn xuất hiện trước cửa. Giữ **W** để đi vào, tìm các dãy bàn và màn hình lớn. Lùi bằng **S**.
3. **Tìm cư dân.** Mở **Cư dân**, chọn **07:00**. Vì đã qua 07:00 hôm nay, đồng hồ tiến đến sáng hôm sau. Trong hộ H3P-373, trẻ 0374 ở Học viện, người 0375 đang đưa đón.
4. **Thử đi xa.** Mở **Đi tàu**, chọn H4M, bấm **Đi nhóm 15 người** rồi **Tiếp chặng** vài lần. Xem số khách đang trên phương tiện. Chọn **Tới đích** để đến ga H4M.
5. **Thử một sự cố.** Vào **Dịch vụ → Phòng khám**. Dưới **Chuyển tuyến H70**, ghi lại tuyến dài 3.600 m. Bấm **Khóa K05**. Phần mềm báo không có tuyến. Bấm lại để mở.
6. **Trở về.** Chọn H3P ở trên cùng. Mở **Tùy chọn → Về quảng trường**. Muốn xem một ngày ở góc nhìn điện ảnh, mở **Phim → Phát**.

**Bạn vừa dùng ba cách di chuyển.** W đi qua hình học thực của phố. Bản đồ và danh sách khu chuyển nhanh. Đi tàu mô phỏng thời gian, số chỗ và đổi tuyến, rồi chuyển cảnh khi tới nơi.

<a id="dieu-khien"></a>
## 3. Điều khiển và thời gian

Thanh trên cùng chứa mã khu và giờ tàu. Hai nút **Hành trình** và **Phim** nằm phía trên bên trái ở bản S16. Dưới cùng là sáu bảng chức năng. Trên điện thoại, đóng bảng đang mở bằng **×** để thấy lại các nút bị che.

| Thao tác | Máy tính | Màn hình cảm ứng |
|---|---|---|
| Tiến và lùi | W để tiến, S để lùi | Giữ ↑ hoặc ↓ trên cụm nút |
| Bước ngang | A sang trái, D sang phải | Giữ ← hoặc → |
| Quay người | Q/E hoặc phím mũi tên trái/phải | Giữ ↶ hoặc ↷ |
| Nhìn lên, xuống | Kéo chuột hoặc phím mũi tên lên/xuống | Vuốt dọc trên cảnh |
| Nhìn quanh | Giữ và kéo chuột trên cảnh | Kéo ngón tay trên cảnh |
| Mở và đóng bản đồ | M hoặc bấm Bản đồ | Chạm Bản đồ |
| Đóng bảng | Esc, × hoặc bấm lại tên bảng | × hoặc chạm lại tên bảng |

**Lưu ý về mũi tên.** Phím ↑ trên bàn phím ngẩng camera. Nút ↑ vẽ bên dưới trên màn hình giúp tiến lên. Nếu W không phản hồi ngay sau khi chọn khu, bấm vào cảnh để rời ô lựa chọn. Đang giữa hành trình tàu thì cần kết thúc hoặc hủy chuyến trước khi đi bộ.

### Điều khiển giờ tàu

| Nút | Tác dụng | Ví dụ từ 09:00 |
|---|---|---|
| ▶ và Ⅱ | Chạy khoảng một phút mô phỏng mỗi giây, bấm lần nữa để dừng | Đợi khoảng 10 giây thấy gần 09:10 |
| +1 h | Tiến đúng một giờ | 10:00 |
| Đổi sáng | Nhảy đến mốc tiếp theo trong vòng 06:00 → 12:00 → 18:00 → 22:00 | 12:00, rồi 18:00, 22:00, 06:00 hôm sau |
| Cư dân → 07:00, 12:00, 22:00 | Đi tới giờ đã chọn ở hiện tại hoặc tương lai | Chọn 07:00 sẽ sang ngày 2 |

Bình minh kéo dài từ 05:00 đến trước 08:00, ban ngày tới trước 17:00, hoàng hôn tới trước 20:00, sau đó là đêm. Chuyển giờ cũng thay đổi lịch cư dân, thời gian chờ tàu và cửa dịch vụ. Muốn so hai phép thử cùng giờ, dừng đồng hồ trước.

![So sánh tại quảng trường ở bốn thời điểm, nguồn dự phòng và chế độ ảnh xám](evidence/light.webp)

*Đọc theo hàng từ trái sang phải. Hàng đầu là bình minh và trưa. Hàng giữa là hoàng hôn và đêm. Hàng cuối là dự phòng và ảnh xám.*

<a id="ban-do"></a>
## 4. Bản đồ và danh bạ 19 điểm

### Địa chỉ có ý nghĩa gì?

Mã `H3P-L03-G13-R04` chỉ **khu H3P → tầng 03 → cụm 13 → ô 04** trong atlas Mk.III. P và M phân biệt hai mạn. K04 là ga phục vụ H3P và H3M. Địa chỉ `H3P-0374` lại là **mã cư dân**. Đây là người gắn với ô R04 trong ví dụ.

| Cặp khu | Tên | Ga | Chủ đề |
|---|---|---|---|
| H1P, H1M | Tín hiệu | K02 | Liên lạc |
| H2P, H2M | Đồng Tâm | K03 | Chế tạo |
| H3P, H3M | Thiên Hà | K04 | Học tập |
| H4P, H4M | An Nhiên | K05 | Phục hồi |
| H5P, H5M | Mầm Xanh | K06 | Ẩm thực |
| H6P, H6M | Hải Đăng | K07 | Điều phối |

Mỗi cặp có màu và biểu tượng riêng. Cùng một mặt bằng mẫu được dùng lại cho các khu. Dòng **Đối chiếu** trong Dịch vụ giúp tìm tầng có chức năng tương ứng ở Mk.III. Trên phố Mk.IV bạn không phải đi thang tới từng tầng đó.

### Đọc phố từ ga vào

**Ga trung chuyển** nằm ở đáy bản đồ. Ra khỏi ga, nhìn dọc đường giữa về hướng −Z. Hai bên là tám hàng mặt tiền. **Quảng trường** là nơi định hướng bằng biểu tượng quỹ đạo. **Vườn trên vành** nằm xa hơn về phía đầu kỹ thuật. Bản đồ đặt đầu −Z ở trên, nên bảng dưới đọc theo chiều từ dưới lên của bản đồ.

| Hàng từ ga | Bên trái khi nhìn từ ga | Bên phải khi nhìn từ ga |
|---|---|---|
| 1 | Căn cá nhân | Căn gia đình |
| 2 | Nhà trẻ | Học viện |
| 3 | Chợ quỹ đạo | Nhà ăn |
| 4 | Bếp trung tâm | Xưởng sửa |
| 5 | Phòng khám | Tư vấn |
| 6 | Hành chính | Thư viện |
| 7 | Nhà thể thao | Nhà hát |
| 8 | Tiếp nhận y tế | Kho giao nhận |

Danh sách có **16 mặt bằng và 3 điểm công cộng**. Bấm tên để đến cửa. Bếp trung tâm và Kho giao nhận giới hạn người vào. Phần mềm vẫn cho bạn đứng ngoài quan sát. Không có nút đổi sang vai nhân viên trong trình xem phố.

**Bài tập tìm đường.** Từ Ga trung chuyển, đi về quảng trường. Khi gặp bồn cây lớn, đi vòng qua dải trống bên phải. Chọn **Bản đồ → Chặn nửa đường**. Rào xuất hiện ở một phần đại lộ. Tìm lối còn mở, quay đầu, dò biển K04 để về ga. Bấm **Mở đường** để khôi phục, hoặc **Về quảng trường** nếu mất phương hướng.

![Góc nhìn khi rời ga, rào chắn, đường quay về và sơ đồ phố](evidence/path.webp)

[Trở lại mục lục](#danh-muc)

<a id="cu-dan"></a>
## 5. Cư dân · Theo một hộ qua một ngày

Mở **Cư dân**. Đọc từ trên xuống. Hai dòng đầu tính trên toàn tàu. Các dòng ghi **/ khu** chỉ tính một khu. Tiếp theo là hộ mẫu tại khu đang chọn, rồi bảng đếm cư dân theo hoạt động. Ví dụ, **Ca trực · Học viện** là người làm việc tại trường, còn **Học viện** là người đang sử dụng dịch vụ.

### Bài tập A · Ba người trong hộ H3P-373

Chọn H3P và 12.000 người. Tắt sự cố, dùng phiên chưa có lượt đặt. Lần lượt bấm ba mốc giờ trong bảng.

| Giờ | 0374 · Học sinh | 0375 · Người lớn | 0376 · Người lớn |
|---|---|---|---|
| 07:00 | Học viện | Đưa đón | Căn gia đình |
| 12:00 | Học viện | Ca trực tại Học viện | Ca trực tại Tiếp nhận y tế |
| 22:00 | Căn gia đình | Căn gia đình | Căn gia đình |

Lúc 07:00, riêng H3P có 140 học sinh ở Học viện và 30 trẻ ở Nhà trẻ. Chỉ tối đa 20 nhân vật đại diện được dựng gần góc nhìn. Khi bạn quay camera, sổ cư dân giữ nguyên.

### Bài tập B · Tăng dân số

| Dân số | Có giường toàn tàu | Thiếu giường toàn tàu | Thiếu ghế học mỗi khu | Thiếu chỗ nhà trẻ mỗi khu | Thiếu suất trưa mỗi khu |
|---:|---:|---:|---:|---:|---:|
| 9.600 | 9.600 | 0 | 0 | 0 | 0 |
| 12.000 | 12.000 | 0 | 0 | 0 | 0 |
| 15.000 | 12.000 | 3.000 | 31 | 6 | 250 |

1. Chọn **15.000 người**. Mỗi khu nhận 1.250 người trên sổ, nhưng chỉ có 1.000 chỗ ngủ. 250 người còn lại mỗi khu ở trạng thái chưa có nhà.
2. Bấm **Cô lập khu**. Trong H3P, 1.000 người đã có chỗ được ghi là trú tạm, 250 người chưa phân chỗ vẫn nằm riêng. Đây là giả định của sổ. Chương trình chưa đo sức chứa nơi trú hoặc dựng toàn bộ cuộc sơ tán.
3. Bấm lại **Cô lập khu** để gỡ, rồi trở về 12.000. Thử **Đổi hai ô đơn** và xem dòng cuối. 0007 và 0008 đổi R07 với R08. Bấm lần nữa để đổi lại. Hộ 0374–0376 không đổi.

**Vì sao thiếu 250 suất trưa dù có bếp?** Có 250 ghế ăn mỗi lượt, dự trù bốn lượt trưa. 1.250 người trừ 1.000 chỗ theo lượt còn 250 người. Không cộng thêm công suất bếp vào số ghế.

<a id="dich-vu"></a>
## 6. Dịch vụ · Giờ hoạt động, quyền vào và đặt chỗ

Danh sách **Dịch vụ** chọn cơ sở muốn xem. **Đến cửa** mới đưa camera tới đó. Dòng **Đang ở đây** cho biết số người theo lịch tại địa điểm, không phải số vé còn bán. **Mỗi lượt** và **Thời lượng** cho biết một lượt sử dụng phục vụ được bao nhiêu người và trong bao lâu.

| Cơ sở | Đối chiếu | Giờ mở | Sức chứa mỗi lượt | Phút/lượt |
|---|---|---|---:|---:|
| Căn cá nhân | L02 | Cả ngày | 400 giường | 1.440 |
| Căn gia đình | L03 | Cả ngày | 600 giường | 1.440 |
| Nhà trẻ | L06 | 07:00–17:00 | 32 chỗ | 600 |
| Học viện | L06 | 07:00–17:00 | 144 ghế | 600 |
| Chợ quỹ đạo | L01 | 06:00–22:00 | 32 lượt | 15 |
| Nhà ăn | L07 | 06:00–22:00 | 250 ghế | 30 |
| Bếp trung tâm | L07 | 05:00–22:00 | 250 suất | 30 |
| Xưởng sửa | L01 | 08:00–18:00 | 6 bàn | 60 |
| Phòng khám | L08 | 06:00–22:00 | 4 chỗ theo dõi | 30 |
| Tư vấn | L08 | 08:00–18:00 | 2 phòng | 30 |
| Hành chính | L01 | 08:00–17:00 | 8 quầy | 15 |
| Thư viện | L06 | 07:00–22:00 | 64 ghế | 60 |
| Nhà thể thao | L07 | 05:00–23:00 | 48 chỗ | 60 |
| Nhà hát | L07 | 09:00–22:00 | 120 ghế | 90 |
| Tiếp nhận y tế | L08 | Cả ngày | 8 lượt | 15 |
| Kho giao nhận | L00 | Cả ngày | 10 kiện | 30 |

### Thử đặt chỗ và đọc phản hồi

**Bài tập lúc 09:00.** Chọn **Phòng khám → Nhận chỗ**. Một lượt của H3P-0375 từ 09:00 đến 09:30 xuất hiện dưới **Lượt vừa ghi**. Bấm lại ngay sẽ thấy **Trùng lịch**. Chọn **Rời sớm**, sau đó chuyển sang **Thư viện → Nhận chỗ**. Lượt mới bắt đầu ngay khi bạn bấm.

| Phản hồi | Nguyên nhân và cách thử tiếp |
|---|---|
| Đã nhận | Lượt vừa ghi được ưu tiên so với lịch tự động. Mở Cư dân để xem 0375 |
| Đóng cửa | Cơ sở bị khóa, khu cô lập, ngoài giờ hoặc không còn đủ thời gian cho cả lượt |
| Từ chối | Quyền cư dân không cho sử dụng bếp hoặc kho như dịch vụ công cộng |
| Trùng lịch | Người đang có lượt khác. Chờ đến cuối lượt hoặc dùng Rời sớm |
| Trùng phòng | Chương trình tại rạp chồng giờ hoặc chưa qua thời gian đổi chương trình 20 phút |
| Chờ | Số chỗ đặt cùng khung giờ đã đầy. Giao diện đặt thử cho một cư dân nên khó tự tạo hàng chờ lớn |

> **Bẫy giờ mở cửa.** Học viện hiển thị Đang mở lúc 09:00 nhưng không thể nhận lượt dài 600 phút trước 17:00. Muốn thử, chọn Cư dân → 07:00, rồi trở lại Học viện → Nhận chỗ. Tương tự, lượt 90 phút cuối cùng của nhà hát phải bắt đầu muộn nhất lúc 20:30.

**Rời sớm** kết thúc lượt đang hoạt động của cư dân 0375 ở khu đang chọn, kể cả khi bạn đã đổi cơ sở trong danh sách. **Lượt vừa ghi** chỉ hiện bốn lượt mới nhất. Nút **Nhận chỗ** dùng người 0375 để thử dịch vụ. Không có màn hình chọn học sinh cụ thể để ghi danh.

### Các nút chỉ xuất hiện khi chọn đúng cơ sở

- **Căn cá nhân hoặc Căn gia đình.** Đứng tại cửa và bấm **Cửa riêng** để đóng hoặc mở màn chắn. **Mở bàn / Gấp bàn** đổi cách bố trí. Đi vòng vách ngăn để nhìn phía sau. Hai thiết lập này áp dụng chung cho các căn mẫu.
- **Khóa dịch vụ.** Giả lập một dịch vụ ngừng hoạt động, bấm lại để mở. Mỗi lần chỉ giữ một loại dịch vụ bị khóa. Cờ này theo loại cơ sở nên có thể còn hiệu lực khi bạn đổi khu. Tên có dấu × trên bản đồ là dấu hiệu cần kiểm tra.
- **Đóng một cửa rạp.** Giảm giới hạn nhận khách nhà hát từ 120 xuống 60, dù dòng công suất thiết kế vẫn ghi 120. Nút này có thể hiện khi đang xem cơ sở khác.
- **Phòng khám, Tư vấn, Tiếp nhận y tế.** Xem đường chuyển tới H70. Từ H4M, tuyến qua K05 dài 3.600 m liên khối. Khóa K05 làm mất đường. Gỡ khóa để khôi phục. Phép thử chưa tính khoảng quay cáng hoặc thời gian chờ giường.
- **Nhà ăn.** Nút **Nhận 1 kg từ AG-01** cần lô đã qua bước Phục vụ ở H3P. Xem [mục 8](#hang-hoa).

![Mười sáu căn và dịch vụ khi che biển, chuyển ảnh xám](evidence/rooms.webp)

*Thử nhận diện trước khi xem đáp án. Từ trái sang phải, hàng 1 gồm căn cá nhân, căn gia đình, nhà trẻ và học viện. Hàng 2 gồm chợ, nhà ăn, bếp và xưởng. Hàng 3 gồm phòng khám, tư vấn, hành chính và thư viện. Hàng 4 gồm sân tập, nhà hát, tiếp nhận y tế và kho.*

<a id="di-tau"></a>
## 7. Đi tàu · Từ ô R04 đến trường hoặc khu khác

Bảng **Đi tàu** tính hành trình từ **ô R04 của khu đang chọn**, dù camera đang đứng ở chợ. Chọn lại chính khu hiện tại để đến Học viện L06. Chọn một khu khác để đến ga đích. A và B là hai tuyến chở người. G dành cho hàng hóa.

### Bài tập · Đưa đoàn 15 người từ H3P đến H4M

1. Chọn H3P lúc 09:00, đồng hồ dừng. Vào **Tùy chọn → Gỡ các sự cố**. Tắt Hỗ trợ nếu đang bật. Vào Đi tàu, chọn H4M.
2. Đọc các dòng **Di chuyển** 714 giây, **Chờ và cửa** 197 giây, **Đổi** 333 giây. Tổng là 1.244 giây, tức **20 phút 44 giây**. Dòng Đổi tính cả thời gian nối trục.
3. Bấm **Đi nhóm 15 người**. Đồng hồ tự dừng. Bấm **+10 s** để tiến tối đa 10 giây trong chặng hiện tại. **Tiếp chặng** đi đến ranh giới kế tiếp. Quan sát các chặng Bộ, Nối, Chờ, Cửa, Thang, Tàu và Đổi.
4. Khi ở trên thang, có **12 người đi được, 3 người chờ** vì thang có 12 chỗ. Tàu có 60 chỗ nhưng nhóm không thể vượt qua giới hạn của thang. Số khách trên phương tiện về 0 trong các bước đi bộ hoặc chờ.
5. **Tới đích** hoàn tất hành trình và đổi cảnh. Nếu đi liền từ 09:00, đồng hồ hiển thị 09:21 do làm tròn lên phút khi đến. **Quay lại** hủy chuyến và trả camera về vị trí xuất phát, giữ phần thời gian đã qua.

Đây là đoàn thử riêng, không cộng 15 người vào dân số tàu. Bạn có thể đóng bảng rồi mở lại để tiếp tục. **Hành trình** hoặc **Phim** giữ chặng đang dở. Đổi khu, thay thông số chuyến, bấm điều khiển giờ phố hoặc lưu phiên phố sẽ hủy chuyến đang thử.

### Thử lần lượt từng điều kiện

Giữ nguyên giờ xuất phát 09:00 và tắt nút cũ trước khi thử nút tiếp theo. Chưa cần bấm Đi nhóm.

| Nút | Điều thay đổi | Kết quả mẫu H3P → H4M |
|---|---|---|
| Mất A | Chỉ dùng B | 1.004 giây. Chuyến này nhanh hơn vì tránh một lần chuyển A sang B |
| Đứt A K04–05 | Chỉ cắt cạnh A giữa hai ga, các đoạn A khác vẫn dùng được | 1.184 giây, đoạn tàu chuyển qua B |
| Khóa đích | Cô lập khu đến đang chọn | Không thể bắt đầu chuyến |
| Kẹt cửa | Dừng di chuyển thử và ảnh hưởng lịch cư dân | Bảng báo cửa khóa hoặc sai tuyến khách |
| Hỗ trợ | Tốc độ đi bộ từ 1,25 xuống 0,8 m/s | 1.454 giây. Giờ chờ tàu cũng có thể thay đổi |

**So sánh tại chỗ.** Chọn đích H3P khi đang ở H3P. Tuyến R04 → lõi → L06 mất 164 giây theo tham số mặc định. Kết quả này gồm cả thời gian đi trong khối. Một tuyến có 0 m liên khối trên atlas vẫn có thể mất thời gian trong phố.

<a id="hang-hoa"></a>
## 8. Hàng hóa · Theo lô AG-01 từ vườn đến bàn ăn

Bảng có hai bài thử độc lập. Phần trên theo **kg của một lô**. Phần dưới tính **suất cấp trong ngày**. Nhận 1 kg không trừ một suất trong bảng phía dưới. Hai bài thử này cũng tách khỏi sổ dài hạn.

### Bài tập A · Giao một lô đạt chất lượng

Bắt đầu ở H3P, 12.000 người, 09:00, đồng hồ dừng, chưa có sự cố. Nếu lô cũ đã kết thúc, bấm **Lô thử mới**. Nút chính sẽ đổi tên theo bước. Sau một lần bấm **Đợi**, đồng hồ tiến tới giờ nhận. Bạn cần bấm **Nhận** ở bước kế tiếp.

| Giờ mẫu | Bấm theo thứ tự từ trái sang phải | Kiểm tra số dư |
|---|---|---|
| 09:00 | Giữ lô → Xuất từ A2M | 100 kg đang trên đường G1 |
| 09:00 → 09:11 | Đợi 11 phút → Nhận tại A51 | 100 kg ở khâu kiểm tra |
| 09:11 | Sơ chế → Tách hao hụt → Xuất sạch | 96 kg đi G2, 4 kg bị loại |
| 09:11 → 09:26 | Đợi 15 phút → Nhận tại L00 | Kho H3P nhận 96 kg |
| 09:26 | Cấp bếp → Phục vụ | 84 kg sẵn dùng, 12 kg còn tại bếp |
| 09:26 | Dịch vụ → Nhà ăn → Nhận 1 kg từ AG-01 | Đã cấp 1 kg, còn 83 kg sẵn dùng. Bấm lại thấy Đã cấp trước đó |
| 09:26 | Trở về Hàng hóa → Tách hàng trả → Chuyển trả | 12 kg đi G3 |
| 09:26 → 09:49 | Đợi 23 phút → Thu hồi tại F04 | Lô kết thúc, xuất hiện Lô thử mới |

**Tự đối chiếu** bằng phép cộng 4 kg loại + 83 kg dùng + 1 kg cấp + 12 kg thu = 100 kg. Nếu bỏ qua bước nhận phần cá nhân thì vẫn còn 84 kg dùng. Nhật ký gần nhất ghi giờ, người phụ trách và tuyến giao. Số G1, G2, G3 chỉ ba chặng kế tiếp của cùng lô trên mạng hàng G.

### Bài tập B · Xem vì sao hàng chưa đến

- **Mất G.** Sau Xuất từ A2M, bật Mất G, bấm Đợi rồi thử nhận tại A51. Hàng vẫn ở G1. Tắt Mất G, bấm nhận lại. Không cần xuất lô thứ hai.
- **Loại lô.** Ngay sau Nhận tại A51, chọn Loại lô thay cho Sơ chế. Cả 100 kg vào cách ly. Không thể cấp cho bếp. Bấm Lô thử mới để làm lại.
- **Thiếu kíp.** Bật nút rồi thử Giữ lô. Khi báo Thiếu người, tắt nút và bảo đảm có người trực kho H3P. Lúc 07:00 có thể chưa có kíp. Thử 09:00. Nếu vẫn kẹt, kiểm tra khóa kho, K05, tình trạng cô lập và Kẹt cửa.
- **Nhà ăn không cấp.** Đến đúng H3P từ 06:00 đến trước 22:00. Kiểm tra đã Phục vụ, nhà ăn mở, khu không cô lập và 0375 chưa nhận phần lần này.

### Bài tập C · Vì sao còn hàng mà người dân vẫn thiếu?

Tại H3P, chọn 12.000 người và xem **Thử cấp suất ngày**. Mỗi khu có sẵn 1.050 suất. Mỗi người trực cấp được 110 suất. Phần ưu tiên được cấp trước, kế đến là nhu cầu thường, cuối cùng mới tới sự kiện.

| Thiết lập | Nhu cầu | Kíp trực | Còn | Thiếu |
|---|---:|---:|---:|---:|
| Bình thường | 1.000 | 10 | 50 | 0 |
| Sự kiện H3P | 1.180 | 10 | 0 | 130 |
| Chỉ Thiếu kíp | 1.000 | 7 | 280 | 230 |
| Thiếu kíp và Sự kiện H3P | 1.180 | 7 | 280 | 410 |

Bảy người chỉ cấp kịp 770 suất. Trong trường hợp này, thêm hàng vào kho chưa giải quyết được việc thiếu người phát. Sự kiện chỉ làm tăng nhu cầu H3P. Hãy tắt cả hai nút sau bài tập.

[Trở lại mục lục](#danh-muc)

<a id="tuy-chon"></a>
## 9. Tùy chọn · Hình ảnh, sự cố và phiên phố

| Nút | Khi nào dùng | Cách hoàn tác |
|---|---|---|
| Dự phòng | Xem đường thoát và vạch sáng trong chế độ giảm ánh sáng. Không làm giảm số dư điện ở Hành trình | Bấm lại hoặc Gỡ các sự cố |
| Che biển | Ẩn tên trên cảnh để nhận diện bằng đồ đạc. Nhìn vào phòng bếp, tìm nồi và chụp hút | Bấm lại |
| Ảnh xám | Bỏ màu trên cảnh để kiểm tra độ tương phản. Giao diện vẫn có màu | Bấm lại |
| Gỡ các sự cố | Bỏ rào, khóa khu, dịch vụ, ga, lỗi nguồn, cửa kẹt, thiếu kíp và dự phòng | Các nút Hỗ trợ, Sự kiện H3P, Cửa riêng, Che biển và Ảnh xám cần tắt riêng |
| Về quảng trường | Đưa camera về góc chuẩn của quảng trường thuộc khu hiện tại | Chọn điểm khác trên Bản đồ |
| Lưu | Ghi phiên phố vào trình duyệt. Đồng hồ dừng | Nạp sẽ gọi lại bản lưu gần nhất |
| Nạp | Khôi phục khu, điểm đến, giờ, dân số, lịch đặt, đổi ô, sự cố và lô hàng đã lưu | Bản nạp thay phiên phố đang mở. Camera trở về góc chuẩn của điểm, không giữ từng bước chân |
| Tải lại 3D | Dựng lại khu khi hình ảnh lỗi. Nếu mất WebGL, ứng dụng thử giữ tạm phiên rồi nạp lại trang | Lưu trước khi dùng nếu còn thao tác được |

**Bài tập kiểm tra bản lưu.** Ở H3P, đến Thư viện, dừng giờ, ghi lại thời điểm rồi bấm **Tùy chọn → Lưu**. Chọn khu khác và bấm +1 h. Vào **Tùy chọn → Nạp**. Khu H3P, mốc giờ và điểm Thư viện phải trở lại. Hãy thử bằng phiên mẫu vì nút Lưu thay bản lưu phố trước đó.

### Mở các phiên bản trước

**Mk.II + III ↗** mở trang ngoại thất tích hợp, **Atlas ↗** mở sơ đồ 2D, **Đi bộ III ↗** mở nội thất 3D. Từ bản dev, dùng liên kết Mk.II + III rồi chọn **Nội thất 2D** hoặc **Nội thất 3D** trên trang chính. Liên kết mở thẻ riêng và tạm dừng đồng hồ phố. Trở về thẻ Mk.IV rồi bấm ▶ nếu muốn tiếp tục.

**Thử đối chiếu địa chỉ.** Vào Atlas, tìm `H3P-L03-G13-R04`, xem đường từ ô ở đến hai lõi. Quay lại Mk.IV, chọn Đi tàu → H3P. Bạn sẽ hiểu vì sao chuyến đến trường vẫn tính thời gian đi bộ và thang. Xem thêm [ngoại thất Mk.II](../HUONG_DAN_SU_DUNG.md), [atlas Mk.III](../interior/IMPLEMENTATION.md) và [đi bộ Mk.III](../interior/WALK.md).

<a id="hanh-trinh"></a>
## 10. Hành trình · Thử 1, 10 và 30 năm

Chọn **Hành trình** ở phía trên bên trái. Khi mở lần đầu, bảng lấy dân số đang chọn trong phố. Sau đó hai màn hình có bộ tham số riêng. Mô phỏng dài hạn chia đều dân số cho 12 khu, giữ số người cố định và tính nhu cầu cả người chưa có nhà. Mỗi năm quy ước 365 ngày.

![Bảng Hành trình trong kịch bản Phục hồi với số dư được tính đến năm thứ 30](evidence/s16/mission.webp)

### Bốn ô cần chọn trước khi chạy

| Ô | Ý nghĩa |
|---|---|
| Dân số | 9.600, 12.000 hoặc 15.000 người. Tương ứng 800, 1.000 hoặc 1.250 người/khu |
| Kịch bản | Cơ sở, Thiếu nguồn, Gián đoạn dài hoặc Phục hồi |
| Đích | Mốc cộng dồn 365, 3.650 hoặc 10.950 ngày |
| Thu hồi nước | 80%, 90% hoặc 95%. Kịch bản Thiếu nguồn cố định 80% nên ô này bị khóa |

**Đổi dân số, kịch bản hoặc tỷ lệ thu hồi sẽ bắt đầu lại từ ngày 0.** Hãy xuất kết quả trước khi thay. Chỉ đổi Đích hoặc phạm vi xem sổ thì giữ ngày đã chạy.

| Kịch bản | Điều gì xảy ra? | Câu hỏi nên thử |
|---|---|---|
| Cơ sở | Điện dân dụng 68 MWh/khu/ngày. Không tiếp tế ngoài tàu | Ở cùng dân số, thay tỷ lệ thu hồi nước có làm thay đổi ngày thiếu đầu tiên? |
| Thiếu nguồn | Chỉ còn 56 MWh/khu/ngày và thu hồi nước 80% | Kho pin đủ bù chênh lệch được bao lâu? |
| Gián đoạn dài | Từ ngày 60, nguồn điện giảm còn 34 MWh/khu/ngày, kíp trực còn 7, dừng giao phụ tùng và dừng nguồn trồng H3P | Khu mất nguồn trồng khác các khu còn lại ở điểm nào? |
| Phục hồi | Cùng sự cố ngày 60, khôi phục từ đầu ngày 120 | Sau khi hết gián đoạn lần đầu, một nguồn khác có thể cạn tiếp không? |

### Chạy, tạm dừng và làm lại

- **+1 ngày** tiến một ngày từ mốc hiện tại. **+30 ngày** cộng đúng 30 ngày. Bấm +1 ngày rồi +30 ngày đưa bạn đến ngày 31.
- **Chạy đến đích** tính tiếp tới năm đã chọn. Đang ở năm 1 mà chọn năm 10 thì chỉ chạy thêm 9 năm. Giới hạn trên là ngày 10.950.
- **Tạm dừng** ngắt sau một nhóm ngày đã tính. Các đợt ngắn có thể hoàn tất trước khi bạn bấm. Muốn xem một ngày cụ thể, dùng +1 ngày hoặc +30 ngày.
- **Từ đầu** xóa kết quả đang xem, đặt lại tồn đầu với tham số hiện tại. Khi đích bằng hoặc nhỏ hơn ngày hiện tại, nút chính đổi thành **Chạy lại**, bắt đầu từ ngày 0 rồi chạy đến đích đó.
- **Đóng ×** hoặc **Esc** dừng lượt tính đang chạy và trở về phố. Mở lại trong cùng trang để xem tiếp. Muốn giữ sau khi đóng trang, dùng Lưu thử nghiệm.
- **Tổng 12 khu / H3P / …** lọc số liệu trong bảng sổ. Các thẻ kết quả phía trên vẫn tổng hợp cả tàu.
- **Quy ước và giới hạn** mở phần giải thích ngay trong bảng. Trên điện thoại, kéo ngang phần sổ để xem hết các cột bên phải.

### Hai nơi lưu, một cách xuất

| Bạn muốn giữ gì? | Ghi | Gọi lại |
|---|---|---|
| Thành phố, hộ, điểm đến và hàng hóa | Tùy chọn → Lưu | Tùy chọn → Nạp |
| Ngày thử nghiệm và toàn bộ sổ dài hạn | Hành trình → Lưu thử nghiệm | Hành trình → Nạp |
| Nhiều kết quả để so sánh hoặc gửi cho người khác | Hành trình → Xuất JSON | Mở tệp bằng trình đọc JSON hoặc trình soạn thảo văn bản |

Mỗi nút lưu dùng một vị trí riêng trong trình duyệt. **Nạp không mở tệp JSON đã tải xuống.** Muốn giữ nhiều kịch bản, hãy xuất từng lần và đặt tên khác nhau. Bản lưu có thể không đi theo bạn khi chuyển trình duyệt, đổi đường dẫn HTML, dùng cửa sổ riêng tư hoặc xóa dữ liệu trang.

Trong tệp xuất, `spec` là tham số, `state` là trạng thái tính đến ngày hiện tại, `report` là kết quả tổng hợp. Ví dụ `THUni-repair-12000-D10950.json` là kịch bản Phục hồi với 12.000 người đến ngày 10.950. Các mã `base`, `scarce`, `outage` và `repair` lần lượt ứng với bốn hàng trong bảng kịch bản.

<a id="so"></a>
## 11. Đọc tám tài khoản và các con số cảnh báo

**Đọc bốn thẻ trước khi đọc sổ.**

| Thông tin | Cách hiểu |
|---|---|
| Vi phạm đầu tiên | Nhu cầu đầu tiên không được đáp ứng, kể cả giường. Với 15.000 người, thiếu giường ngày 1 |
| Thiếu dịch vụ đầu tiên | Chỉ xét tám tài khoản vận hành. Có thể khác nguyên nhân trên thẻ đầu |
| Giờ gián đoạn toàn tàu | Thời gian có ít nhất một dịch vụ gặp vấn đề ở một khu. Đơn vị mặc định 24 giờ cho một ngày có thiếu |
| Lần đầu hết gián đoạn | Mốc đầu không còn sự cố sau đợt thiếu đầu tiên. Vẫn có thể xuất hiện đợt mới về sau |

Dòng **Lần đầu từng dịch vụ gặp sự cố** giúp tìm các đợt thiếu muộn. **Kíp nhỏ nhất** là số người trực ít nhất từng ghi nhận trong một khu. **Bảo trì** cho biết lượt làm được trên tổng lượt đến hạn. **Giao lỡ** đếm đợt phụ tùng không đến. Kho trung tâm khởi đầu 3.000 linh kiện, tách khỏi số linh kiện tại 12 khu.

### Các cột trong sổ

**Đầu + Vào − Ra = Còn**. Các dòng vào và ra cộng dồn từ ngày 0. Ví dụ nhập 100 kg rồi xuất 100 kg thì tồn không đổi, dù cả hai cột đều tăng.

**Giờ-khu** cộng số giờ riêng của từng khu trên từng dòng. Nếu 12 khu đều thiếu điện trong một ngày, dòng Điện ghi 288 giờ-khu ở phạm vi Tổng 12 khu. Thẻ Giờ gián đoạn toàn tàu chỉ tăng 24 giờ. Nếu cùng ngày còn thiếu thực phẩm, thẻ đó vẫn chỉ tăng 24 giờ.

| Dòng | Đơn vị hiển thị | Nên đọc như thế nào? |
|---|---|---|
| Nước dịch vụ | L | Lượng cấp cho cư dân và tưới vườn. Nước thu hồi đi vào lại kho |
| Khí quy đổi | kg | Sổ khối lượng khí gộp. Không có kết quả đo riêng oxy, CO₂ hay áp suất |
| Khẩu phần | kg | Nhập từ sản xuất, xuất theo nhu cầu và năng lực phát. Kho còn dương vẫn có thể phát thiếu |
| Dinh dưỡng | kg | Đầu vào cho khâu trồng, một phần lấy từ xử lý chất thải. Đây là vật tư trồng trọt, không phải bảng calo |
| Điện | MWh | Cột Còn là điện dự trữ trong pin. Cột Vào và Ra là năng lượng sản xuất và sử dụng tích lũy |
| Nhiệt tích | MWh | Nhiệt đang chờ thải. Còn 0 nghĩa là đã xử lý được tải nhiệt |
| Chất thải | kg | Khối lượng chờ xử lý. Dòng này tăng kéo dài là dấu hiệu cần xem năng lực xử lý |
| Phụ tùng | cái | Nhận từ kho trung tâm, xuất cho bảo trì. Khi linh kiện đến khu, kho trung tâm giảm tương ứng |

Trong JSON, các lượng dùng mL, g, Wh và cái. Chia mL hoặc g cho 1.000 để đổi sang L hoặc kg. Chia Wh cho 1.000.000 để ra MWh. Giao diện làm tròn khi hiển thị. Ví dụ `23.997.952` trên giao diện tiếng Việt là hơn 23 triệu, không phải số thập phân.

> **“Sai số sổ bằng 0”** chỉ xác nhận phép cộng trừ khớp. Hãy đọc thêm số giờ thiếu, lượng tồn và giả định của kịch bản. Nhiên liệu, khí thành phần, nhu cầu y tế và nhiều dòng vật chất vẫn chưa được xác minh.

<a id="thi-nghiem"></a>
## 12. Ba thí nghiệm có đáp án

### Thí nghiệm 1 · Tự tính một ngày nước

1. Chọn **12.000 người → Cơ sở → 90%**, bấm **Từ đầu**, rồi **+1 ngày**.
2. Chọn phạm vi **H3P**. Tồn đầu 24.000.000 L. Một nghìn người dùng 20.000 L. Thu lại 18.000 L. Vườn dùng thêm 48 L.
3. Kiểm tra **24.000.000 + 18.000 − 20.048 = 23.997.952 L**. Cả tàu phải bù 24.576 L trong ngày nếu tính cả vườn.
4. Chỉ đổi thu hồi sang **80%**, giữ Cơ sở, bấm +1 ngày. H3P còn **23.995.952 L**. Mỗi khu mất thêm 2.000 L. Nếu đổi cả kịch bản sang Thiếu nguồn thì điện cũng thay đổi và phép so sẽ không còn riêng về nước.

### Thí nghiệm 2 · Tìm ngày hết pin

Chọn **12.000 người → Thiếu nguồn** rồi bấm **+1 ngày** ba lần. Chọn H3P và đọc dòng Điện. Mỗi ngày khu cần 60,0576 MWh, trong khi nguồn chỉ cấp 56 MWh. Pin đầu kỳ có 12 MWh.

| Mốc | Điện dự trữ của H3P | Điều dự kiến |
|---|---:|---|
| Ngày 1 | 7,9424 MWh | Pin bù đủ |
| Ngày 2 | 3,8848 MWh | Vẫn chưa ghi nhận thiếu |
| Ngày 3 | 0 MWh | Còn thiếu 0,1728 MWh trong ngày |

Bảng có thể hiện 7,94 và 3,88 do làm tròn. **Ngày 3** là độ phân giải của phép thử. Không dùng số này để kết luận chính xác giờ mất điện.

### Thí nghiệm 3 · Phục hồi rồi lại thiếu

1. Chọn **12.000 người → Phục hồi → 90% → 1 năm**. Bấm **Chạy đến đích**. Lần đầu thiếu ngày 60 do kíp trực không đủ để phát. Từ đầu ngày 120 hệ thống phục hồi. Tổng 60 ngày × 24 = **1.440 giờ**.
2. Bấm **Lưu thử nghiệm**. Chọn đích **10 năm**, chạy tiếp. Số giờ gián đoạn vẫn là 1.440.
3. Chọn **30 năm**, chạy đến ngày 10.950. Dòng Khí quy đổi bắt đầu thiếu ngày **10.672**. Có thêm 279 ngày gián đoạn. Kết quả là **8.136 giờ** toàn tàu. Riêng dòng Khí ở Tổng 12 khu ghi **80.352 giờ-khu**.
4. **Xuất JSON** để giữ kết quả 30 năm, rồi **Nạp** để quay lại ngày 365. Kiểm tra cả ngày hiện tại lẫn Đích trước khi chạy tiếp. Đích là lựa chọn riêng trên màn hình.

### Bảng tra nhanh cuối năm 30

| Dân số | Cơ sở | Thiếu nguồn | Gián đoạn dài | Phục hồi |
|---:|---|---|---|---|
| 9.600 | Chưa ghi nhận thiếu | Thiếu nước ngày 7.386 | Thiếu từ ngày 60 | Hết gián đoạn ngày 120 |
| 12.000 | Chưa ghi nhận thiếu | Thiếu điện ngày 3 | Thiếu từ ngày 60 | Hết đợt đầu ngày 120, thiếu khí ngày 10.672 |
| 15.000 | Thiếu ngay ngày 1 | Thiếu ngay ngày 1 | Thiếu ngay ngày 1 | Thiếu ngay ngày 1 |

Bảng dùng thu hồi 90%, trừ kịch bản Thiếu nguồn cố định 80%. Xem [36 kết quả cho cả ba thời hạn](evidence/s16/matrix.csv). Tất cả mốc đều dựa trên giả định. “Chưa ghi nhận thiếu” chỉ có nghĩa là chưa vượt ngưỡng đã lập trong các tài khoản đang theo dõi.

[Trở lại mục lục](#danh-muc)

<a id="phim"></a>
## 13. Phim · Một ngày ở Thiên Hà

Bấm **Phim → Phát**. Đây là phim thử không âm thanh, dài 18 giây, 24 khung hình/giây, độ phân giải 960 × 540. Số giây cạnh thanh tua là **thời lượng phim**. Giờ ở góc khung hình là **giờ tàu trong cảnh**.

![Sáu cảnh từ bình minh ở đại lộ đến đêm trên vành](evidence/s16/film.webp)

| Thời điểm phim | Khung | Giờ tàu | Tên cảnh và chi tiết nên nhìn |
|---|---|---|---|
| 00–03 giây | 0–71 | 06:35 | Thành phố thức giấc · Nhìn vị trí quảng trường giữa hai dãy nhà |
| 03–06 giây | 72–143 | 07:00 | Đường tới lớp · Quan sát người lớn và trẻ em đi về phía Học viện |
| 06–09 giây | 144–215 | 07:01 | Chạm thẻ vào lớp · Theo dõi đèn xác nhận đổi màu |
| 09–12 giây | 216–287 | 12:15 | Giờ nghỉ trưa · Tìm quầy, bàn ăn và khay |
| 12–15 giây | 288–359 | 19:18 | Vườn chiều · Tìm đường giữa các bồn cây |
| 15–18 giây | 360–431 | 22:00 | Đêm trên vành · So ánh sáng với cảnh đầu |

- **Phát / Dừng** tiếp tục hoặc tạm dừng tại khung đang xem. Bấm Phát ở khung cuối để xem lại từ đầu.
- **Chọn cảnh** nhảy về khung đầu của cảnh và dừng. **−1 / +1** lùi hoặc tiến đúng một khung. Kéo thanh tua để tìm chi tiết. Khi bật giảm chuyển động trên thiết bị, bạn có thể dùng các nút này thay cho phát liên tục.
- **Đóng × / Esc** trả về vị trí phố và chặng tàu đang dở. Chuyển sang thẻ trình duyệt khác sẽ tạm dừng phim.

**Bài tập.** Bắt đầu chuyến H3P → H4M, bấm +10 s rồi mở Phim. Chọn **Chạm thẻ vào lớp**. Khung đầu là #144. Bấm +1 thấy #145, kéo đến #180 để xem đầu đọc khi thẻ ở gần. Đóng phim và kiểm tra chuyến đi còn nguyên. Các cảnh là hoạt động dàn dựng. Thẻ trong phim không tạo lượt đặt chỗ ở bảng Dịch vụ.

<a id="loi"></a>
## 14. Khắc phục các tình huống thường gặp

| Bạn thấy gì? | Cách kiểm tra và xử lý |
|---|---|
| Chỉ thấy con tàu nhìn từ ngoài | Bạn đang ở Mk.II. Mở THUni-MkIV-S16.html hoặc trang `/voyage.html` |
| Thấy phố nhưng thiếu Hành trình hoặc Phim | Đóng bảng đang mở trên màn hình nhỏ, kiểm tra tên tệp có S16. Bản S12 chỉ có sáu bảng phố |
| Mở tệp thấy mã hoặc trang trống | Giải nén tệp và chọn mở bằng trình duyệt. Nếu chỉ có bản đồ 2D, thử Tùy chọn → Tải lại 3D và kiểm tra WebGL 2 |
| Không đi qua cửa được | Loại trừ bếp, kho, Cửa riêng, Khóa dịch vụ và rào. Đứng giữa cửa, quay thẳng rồi tiến. Khi đang đi tàu, hoàn tất hoặc hủy chuyến trước |
| Đặt lớp thất bại dù cửa đang mở | Thử lúc 07:00. Cả lượt phải kết thúc trước hoặc đúng giờ đóng cửa |
| Tuyến biến mất sau khi đổi khu | Gỡ các sự cố. Khóa đích, Khóa K05 và Cô lập khu dùng chung lựa chọn khối bị khóa. Mất A và Mất G cũng thay thế nhau |
| Đang thử giao hàng nhưng giờ không tiến | Bấm Đợi rồi xác nhận nhận hàng. Nếu thiếu kíp, thử lại lúc 09:00 và gỡ sự cố |
| Đồng hồ ngoài phố không chạy sau khi nạp | Bấm ▶. Nạp phiên phố sẽ dừng đồng hồ |
| Số liệu Hành trình về ngày 0 | Kiểm tra vừa đổi Dân số, Kịch bản hoặc Thu hồi nước. Dùng Nạp ở đúng bảng nếu trước đó đã lưu |
| Điện, khí hoặc nước trong JSON lớn hơn con số trên màn hình | Đối chiếu đơn vị ở [mục 11](#so) và kiểm tra đang xem một khu hay tổng 12 khu |
| Không tìm thấy phiên cũ | Dùng cùng trình duyệt, đúng tệp hoặc địa chỉ web cũ. Phố và Hành trình lưu riêng. Bản nạp lỗi sẽ giữ phiên hiện tại |
| Bấm liên kết Mk.II–III nhưng trình duyệt báo thiếu tệp | Giải nén toàn bộ gói và giữ nguyên tên các HTML cùng thư mục. Nếu chạy dev, mở phiên bản cũ từ trang chính |
| Hình giật hoặc phim nhảy khung | Giảm kích thước cửa sổ, thử chế độ nhẹ trên web. Để xem đủ 432 khung đã dựng, dùng MP4 riêng |

**Muốn làm lại từ đầu?** Trong Hành trình, chọn Từ đầu. Trong phố, Gỡ các sự cố chỉ dọn tình huống bất thường. Để mở một phiên phố mới, lưu phần muốn giữ rồi tải lại trang bằng trình duyệt. Không bấm Lưu trong phiên mới nếu muốn giữ bản lưu cũ.

<a id="ma-nguon"></a>
## 15. Chạy từ mã nguồn và tìm đúng tài liệu

Phần này dành cho người dùng Git và Node.js. Nếu bạn chỉ mở gói HTML, có thể dừng ở mục 14. Nhánh đã được thử với Node.js 24. Dùng thư mục mới nếu đã có bản làm việc riêng.

### Mở từ GitHub

```sh
git clone --branch feature/thuni-mkiv-space-city --single-branch https://github.com/haiaquamarine/T-HUni_station.git
cd T-HUni_station
npm ci
npm run dev
```

Nếu dùng thư mục `source/` trong ZIP, mở terminal ở đó, bỏ qua hai dòng Git và chạy hai lệnh npm. Mở địa chỉ **Local** do Vite in ra, giữ nguyên cổng thực tế và thêm đường dẫn sau.

| Đường dẫn | Trang mở |
|---|---|
| `/voyage.html` | Mk.IV đầy đủ S16 |
| `/voyage.html?quality=eco` | Mk.IV chế độ nhẹ, giảm độ phân giải và chi phí bóng đổ |
| `/city.html` | Phố S12 |
| `/` | Mk.II và Mk.III |

Ví dụ, nếu Vite in `http://localhost:5173/`, dùng `http://localhost:5173/voyage.html`. Dừng máy chủ bằng Ctrl+C khi dùng xong.

### Dựng tệp mới khi đã chỉnh sửa mã

```sh
node scripts/space-city/build.js --s16
```

Kết quả là `artifacts/space-city/THUni-MkIV-S16.html`. Nếu muốn xem đủ các phiên bản qua máy chủ cục bộ, chạy các bước sau theo thứ tự. Lệnh dựng web tạo lại thư mục đầu ra, vì thế cần thêm hai trang thành phố sau bước đó.

```sh
npm run build
node scripts/space-city/build.js --dist
node scripts/space-city/build.js --s16 --dist
npm run preview
```

Mở đường dẫn `/voyage.html` trên máy chủ preview. Nếu cần các HTML cũ để đặt cạnh tệp ngoại tuyến S16, chạy `npm run offline` và `npm run interior`. Các bản cũ nằm trong `artifacts/c12/` và `artifacts/interior/`.

### Tra cứu thêm

| Tài liệu | Khi nào cần đọc |
|---|---|
| [Hồ sơ S1–S12](S12.md) | Giải thích cách chọn vành quay, lập quy hoạch và tính thời gian tuyến |
| [Hồ sơ S13–S16](S16.md) | Giải thích công thức tài nguyên, chạy kiểm thử và xuất phim bằng FFmpeg |
| [Kết quả chi tiết](evidence/s16/matrix.json) | So từng sổ, dữ liệu đầu vào và độ nhạy khi giảm bước thời gian |
| [Checklist và vấn đề đang mở](PROGRESS.md) | Xem phần đã thử, giới hạn hiệu năng và điều chưa xác nhận |
| [Lộ trình S0–S16](ROADMAP.md) | Đối chiếu từng yêu cầu thiết kế với phiên bản hiện tại |

[Trở lại mục lục](#danh-muc)
