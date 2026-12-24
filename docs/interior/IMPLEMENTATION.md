# 07 · Atlas nội thất T-HUni Mk.III

[Hồ sơ thiết kế](README.md) · [Checklist](ROADMAP.md) · [Vấn đề mở](REVIEW.md) · [Số đo](evidence/audit.json) · [Các lượt thử](evidence/scenarios.json)

**Bản 2D ngày 24/12/2026** trên `feature/thuni-mkiii-interior`, đầu vào [c9d4879](https://github.com/haiaquamarine/T-HUni_station/commit/c9d48792ac458585a360f2ca692154f6eb82a2dc). Phạm vi là bản đồ, dữ liệu và mô phỏng theo bước của I1–I10. Mốc sau bổ sung [chế độ 3D I4–I10](WALK.md) dùng chung trạng thái và dữ liệu. Tệp chỉ có atlas 2D vẫn chạy độc lập. Xem tiếp [hình ảnh và gói I11–I12](RELEASE.md).

## Mở và dùng thử

Sau `npm ci`, chạy một trong ba cách dưới đây từ thư mục gốc.

| Mục đích | Lệnh | Cách mở |
|---|---|---|
| Dùng cùng Mk.II | `npm run dev` | Mở địa chỉ do Vite in ra. Chọn **Nội thất 2D** ở đầu bảng điều khiển. **← Ngoại thất** hoặc Esc để quay lại. Thêm `?interior=0` vào URL để ẩn nút |
| Chỉ dùng atlas, kể cả máy không có WebGL | `npm run interior` | Mở `artifacts/interior/THUni-Interior-2D.html` bằng trình duyệt. Không cần mạng. Lệnh `npm run build` cũng tạo `dist/interior.html` |
| Dùng cả hai khi ngoại tuyến | `npm run offline` | Mở `artifacts/c12/THUni-Offline.html` trên trình duyệt có WebGL 2. Bản phát hành trước khi thêm nội thất cần được tạo lại |

**Lượt đầu tiên.** Chọn **Bản đồ**, lọc vùng **Dân cư**, mạn **+Z**, chọn H3P. Thử hình chiếu X = −3500 m. Năm mặt cắt hiển thị toàn bộ các khối giao mặt phẳng dù bộ lọc đang thu hẹp danh sách. Hình nhìn từ trên dùng tâm khối. Khi nhiều điểm trùng hình chiếu, chọn theo mã trong danh sách. Trên màn hình nhỏ, kéo ngang trong khung bản vẽ. Nút Tab và phím Enter hoặc Space cũng chọn được điểm, cụm và phòng.

### 1. Tìm phòng và xem cửa

Nhập `H3P-L03-G13-R04` rồi **Tra cứu**. Ô màu vàng nằm ở hàng trên, vị trí thứ tư. Tâm mặt sàn có tọa độ X = −3.496,8 m, Y = 638 m, Z = 1.196 m. So với [sơ đồ gốc](DECK.svg) và [lưới địa chỉ](HABITAT.md). Bấm **Toàn tầng** để xem 25 cụm, chọn G13 rồi R04. Đổi sang H3M để so hai mạn. Tầng L bắt đầu từ 00. Trong vùng chân không, S là nhịp máy dọc X.

Bấm **Thử chặn cửa** tại D148. Lối tới cả hai lõi cùng mất vì ô ngủ chỉ có một cửa. Bỏ chặn rồi thử lại. Tắt **Cửa màu cam** chỉ ẩn lớp ký hiệu. **Tải danh mục JSON** tải cả tầng, gồm tọa độ, hai đầu cửa, liên kết ngược, các vai được tới khối và vị trí chờ dự kiến. Một số tầng là mẫu phân ô theo chức năng. Kích thước ô chưa trừ kết cấu.

### 2. Tự lập hành trình

Trong **Tuyến đường**, chọn hành trình mẫu hoặc đổi điểm đầu và cuối rồi bấm **Tìm đường**. Có thể chọn **Đi từ đây** hoặc **Đi tới đây** trên mặt bằng. Chọn **Đảo chiều** để kiểm tra chiều ngược lại. Vai trò lọc cạnh đi được. Xem bản vẽ của khu cấm không cấp quyền đi vào.

| Thử | Kết quả mong đợi |
|---|---|
| **Về nhà** | Bắt đầu ở F01-L02-R03 sau khóa A, đến K10, đi K04, qua lõi và khoang chung tới R04. Sảnh B tương ứng R07. Không nối bệ ngoài qua vỏ |
| **Tàu nhanh** | K10 → K04, 7.000 m theo trục X. 350 giây chạy đều, 100 giây dừng qua năm ga. Đứt A giữa K04 và K05 sẽ đổi sang B ở đoạn đó |
| **Đi học** | L03 → L06 cùng khối. Chọn mất nguồn A rồi đảo chiều để thử lõi B. Số mét liên khối bằng 0 vì chưa tính đoạn nội bộ |
| **Chuyển cáng** | H4M-L08-R09 → K05 → H70-L01-R01. Thử đóng K05. Đoạn quay cáng chưa được chứng minh |
| **Nhập kho**, **Thu hồi** | G dẫn kiện tới F03 và từ F05 tới F04. Tuyến nhận tại nhà dừng ở L00. Thử mất nguồn G |
| **Đổi ca**, **Bảo trì** | Kíp trực đến C01 qua K01 hoặc F06 qua K10. Đổi vai thành Khách để thử giới hạn |
| **Đầu dò**, **Nguồn**, **Két**, **Vành lực** | Robot từ C04, P30 hoặc T30 vào các miền máy. Đổi sang Cư dân sẽ bị từ chối |

### 3. Mô phỏng vận hành

Đồng hồ chỉ đổi khi bấm tăng thời gian. Chọn **Vận hành** để xem bước 60 giây. Hai bước dài ở thanh trên tương ứng 15 phút và 8 giờ. Tạm ngưng khóa thao tác thay đổi lượt, vẫn tra cứu bản đồ được. **Đặt lại lượt** giữ dân số đã chọn. Đổi dân số xóa lượt đang chạy. Đóng atlas trong Mk.II giữ lượt trong bộ nhớ. Tải lại trang bắt đầu lại.

- **Sân 07** mô phỏng riêng khóa người A của F01. Mỗi lần xác nhận chuyển một bước từ nghỉ, chờ nguồn, đón, cách ly, bàn giao rồi trở về nghỉ. Thử mất cảm biến ở bước cách ly. Khôi phục tín hiệu vẫn cần xác nhận tay. Khóa thử không mở cửa Mk.II.
- **Đổi ca và cư trú** cho xem đoàn mẫu, người chờ, đã lên, phân bổ tại 12 khu và số chưa phân khu. Dân số mặc định là 12.000. Mất nơi trú A ở H3P làm thiếu 400 vị trí. H2P và H4P có thể nhận mỗi nơi 200 khi còn đường. Đây là đề xuất phân bổ, chưa chuyển người.
- **Vườn và nước** cho chuyển AG-01 từ A2M qua A51, K08 và K04 tới đầu nhận H3P. Thử gửi RT-01 khi G đang bận. Chỉ sau khi giao lô sạch, xác nhận phân tách G và có tuyến đến F05 mới bàn giao hàng trả. Không tự chuyển tiếp khi bỏ lỗi.
- **Điều hành** cho chọn vai Kíp trực, thử mất dữ liệu chính, tăng 15 phút, xem mốc cuối rồi chuyển C02 và tăng thời gian. C01 và C02 nối ga riêng. Màn BRG và COM là dữ liệu giả lập.
- **Lực đẩy** đọc ảnh chụp trạng thái Mk.II khi mở atlas. Thử cô lập cụm 4 ở Mk.II rồi mở lại. D1P ứng với 1–4, D1M ứng với 5–8. Mỗi cụm có ba vòi, dùng chung mức điều khiển. Bản độc lập báo chưa nối. Không có lệnh ghi vào mô phỏng máy.

### 4. Tái hiện sự cố

Chọn **Sự cố** rồi chọn mã. **Mỗi lần chọn sẽ thay lượt hiện tại** bằng cấu hình thử 12.000 người. Đọc nhật ký và quay về Vận hành để xem trạng thái. Nhật ký trong bộ nhớ giữ 40 mục gần nhất. [Kết quả máy đọc được](evidence/scenarios.json) gồm tình huống, trạng thái lỗi, đồng hồ, kết quả và các bước ghi nhận.

| Mã | Phép thử và kết quả |
|---|---|
| S01 | Bận giây 5, khóa giữ trạng thái nghỉ. Thử lại với ô tuyến bận của Mk.II và đồng hồ sân ở giây 5 |
| S02 | Vật cản khi đón, chưa mở đích |
| S03 | K04 → K05 dùng B thay A. Xem đường đậm trên sơ đồ tuyến |
| S04 | H3P có khói, không dẫn đường vào. Tại đầu ca còn 1.000 người đăng ký tại khu |
| S05 | Thiếu 400 chỗ tại chỗ, phân bổ 200 + 200. Bật thêm khói để thấy số chưa bố trí |
| S06 | A2M bị cô lập, còn 672.000 m² trồng. Nước bù tăng từ 24 lên 48 m³/ngày theo giả định của I0 |
| S07 | Đang giao AG-01 tại A51 thì tạm ngưng. Thử bước 30 giây bị giữ lại. Khi mở từ phim thật, atlas khóa thay đổi vận hành |
| S08 | Cảm biến mất khi đang cách ly. Giữ một người trong buồng, báo hai cửa chưa rõ |
| S09 | Khách bị từ chối tại C01 và D2P |
| S10 | AG-01 tại K08, RT-01 vẫn ở F03. Thử giao nốt lô, xác nhận phân tách rồi gửi lại |

## Phương pháp và giới hạn số liệu

**I1.** [Bảng kiểm](evidence/audit.json) lưu tâm trước và sau của từng khối. Tất cả giữ nguyên. Lấy 315 mặt cắt X qua biên, tâm, chỗ đổi tiết diện, mép hốc và điểm trung gian cách nhau tối đa 50 m trong hộp. Từng đường bao lấy 1.440 mẫu từ hàm vỏ Mk.II. Đo khoảng cách có dấu trong mặt phẳng Y–Z tới đoạn gần nhất ở 22.572 điểm trên biên và đường giữa của tiết diện hộp. Không phát hiện giao hộp hoặc thiếu dự phòng. F01 và F02 cùng sát giới hạn, còn 81,5 m sau khi trừ thử 60 m giáp, 80 m kết cấu, 100 m thiết bị. Đây là giả định bố trí. Sai số ở giữa các mẫu và chướng ngại bên trong chưa được loại trừ. Năm mặt cắt hiển thị đã giảm số điểm và làm tròn theo mét.

Khối lượng C2 giữ 10¹⁴ kg, tâm (1.450, 89,5, 0) m. Khối lượng phòng và điện dân dụng để trống. Không cộng thêm dân cư lần hai hay suy ra mức Δv mới. Với 9.600, 12.000 và 15.000 người, lần lượt trống 2.400, vừa đủ và thiếu 3.000 chỗ ở.

**I2–I3.** [Bộ tạo mặt bằng](../../src/interior/layout.js) đọc [66 địa điểm](LOCATIONS.csv). Duyệt toàn bộ được 403 tầng hoặc nhịp, 13.749 ô chức năng tính cả 12.000 ô ngủ và 17.000 mã cửa. Khi chạy chỉ tạo tầng đang xem và tầng hai đầu tuyến theo yêu cầu. Trong JSON, `u,v` tính từ góc X/Z nhỏ nhất, `w,h` là kích thước theo X/Z, `a,to` là hai nút, `direction` là trục đi qua cửa, `slide` là trục trượt, `wait` là điểm chờ gợi ý, `size` là bề rộng. `mode` P/B/V chỉ miền kín, khóa hoặc robot. Mã H là hành lang, A/B là lõi. Điểm chờ, hướng trượt và bề rộng còn phải thử với vách thật. Lối qua hành lang và giếng là liên kết logic.

**I4–I10.** [Đồ thị](../../src/interior/network.js) dùng tìm kiếm theo chiều rộng trong tầng và Dijkstra giữa khối. Chiều dài theo trục dựa trên tọa độ quy hoạch. Mỗi ga là một nút chuyển, chưa tính thời gian đổi tuyến. Đồng hồ [vận hành](../../src/interior/world.js) chia ba ca 8 giờ. Mỗi tuyến khách cách chuyến 120 giây, hai tuyến lệch 60 giây. Mỗi lượt nhận tối đa 160 người. Hàng chờ chỉ tính chuyến chạy thông suốt. Trong thử nghiệm mất A, hàng chờ lấy mẫu mỗi phút đạt 80 người, còn 0 ở giây 900. Đóng K04 từ đầu làm 1.200 người chưa lên chuyến chạy suốt. Tìm đường từng chặng vẫn có thể đề xuất cầu liên khu. Các đoàn tam giác là minh họa chạy đều, chưa đồng bộ với từng toa và thời gian dừng.

Mỗi lượt khóa là phép thử riêng, chưa ghép người thử vào dân số. Hai kiện cũng được đếm riêng. Mức thu hồi nước, diện tích trồng và chỗ trú là đầu bài thử. Các mạng vật lý và khả năng tự cung cấp cần thẩm định tiếp. Xem [Q01–Q10](REVIEW.md) trước khi dùng số liệu để quyết định thiết kế.

## Tái kiểm tra

```sh
npm ci
npm run audit:interior
npm run check
npm run offline
npm run test:offline
npm run test:interior
```

Đặt biến `CHROMIUM_PATH` nếu máy dùng Chromium cài riêng. Lệnh `check` chạy kiểm thử Node, tạo bản web và atlas, đối chiếu C10 và kiểm tra giao diện Mk.II. Hai bài ngoại tuyến dùng tệp đã tạo ở các bước trước. Ảnh R04 được ghi tại `artifacts/interior/`. Khi chủ ý đổi dữ liệu, chạy `node scripts/interior-audit.js` để tạo lại hai tệp bằng chứng và đường bao, xem chênh lệch rồi chạy lại toàn bộ. Chế độ `--check` chỉ đối chiếu, không cập nhật mốc.
