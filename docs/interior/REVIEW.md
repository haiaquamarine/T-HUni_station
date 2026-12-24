# 06 · Quyết định, kiểm tra và vấn đề mở

[Hồ sơ I0](README.md) · [Lộ trình](ROADMAP.md) · [Giới hạn kế thừa](../TECHNICAL_LIMITATIONS.md)

## Nhật ký I11–I12 · 24/12/2026

Đầu vào [3487430](https://github.com/haiaquamarine/T-HUni_station/commit/3487430a5070c59661fddf42cd0cf2891aa8efa0), nhánh `feature/thuni-mkiii-interior`. Phạm vi nghiệm thu là bản thử trên Chromium 158.0.8127.0, Linux, Node 24.24.0, Three.js 0.183.2. [Hướng dẫn và bảng tính năng](RELEASE.md) · [Checklist theo bằng chứng](ROADMAP.md). Chưa gộp vào nhánh gốc.

### I11 · So hình và kết xuất

- Đã đối chiếu [ba kiểu sáng và ảnh xám](evidence/release/lighting.webp) ở [sáu vị trí](evidence/release/manifest.json). Tại F01 thấy mã 07, chữ DỪNG và phân cách hai cánh. Ga K10, K04 có hướng ±X và ký hiệu tuyến. G13 đọc được R04. A1P thấy hàng cây sau vách kính. C01 có bàn, vị trí trực và màn hình. Đã chỉnh hướng ngắm ở ngưỡng khóa và ô ngủ, đưa biển ca C01 ra khỏi mặt bàn.
- [PNG xám 390 × 430](evidence/release/phone.webp) còn đọc được mã chính và DỪNG. Dòng phụ của biển ở xa và chữ nhỏ trên màn cảm biến khó đọc. Cần tới gần hoặc tra mã trong atlas. Chưa nhập mô hình người chi tiết, chưa có cảnh nhìn xuyên xuống tầng hàng F01 hoặc mọi lối nối thực.
- Mỗi góc điện ảnh chụp lại hai lần tại cùng vị trí cho cùng dữ liệu JPEG trước khi thêm hạt. Thử 2.160 mốc thời gian, kiểm tra đường máy bên trong bằng vùng trống bán kính theo trục 0,25 m, bước dưới 0,16 m trong một đoạn, cấm qua cánh kín. Đây là phép thử cho camera, nhân vật đi bộ dùng bán kính 0,34 m. Kiểm tra tuyến hành khách cả hai chiều. Không suy ra mọi va chạm trong tàu đều đã được kiểm tra.
- [Khung biên của 16 đoạn](evidence/release/cuts.webp) bao gồm con thoi gốc trong sân dựng cục bộ, hai sơ đồ và toàn cảnh cố định C10. Máy quay dùng vai kíp trực và thời gian riêng. Các vị trí xa nối bằng cắt cảnh. Mũi tàu ở bên trái cảnh kết. Hạt nhẹ được thêm khi mã hóa. [Kiểm tra giải mã](evidence/release/decoded.json) so 32 khung biên và một khung kề trong đoạn cách ly. Chênh lệch tuyệt đối trung bình hai khung giữ yên là 0,1083/255 ở mẫu xám 240 × 135. Chưa đánh giá trên màn chiếu lớn.
- Sáu GLB cục bộ qua kiểm tra đầu tệp, kích thước, ảnh nhúng, số đối tượng và màu khi nhập lại bằng GLTFLoader. Kiểm tra này không bảo đảm mọi trình nhập glTF đọc đúng màu từng bản sao. Dữ liệu nội thất, ký hiệu và hình học được tạo từ mã dự án. Tên tệp, đường camera và nơi xuất tách khỏi C12.

### I11 · Hiệu năng

[Nhật ký từng vòng](evidence/release/performance.json). WebGL 2 ANGLE Vulkan SwiftShader, DPR 1, trình duyệt ngoại tuyến. CPU dùng chung với việc dựng phim và kiểm thử khác. Mỗi cấu hình có ba lượt xoay bằng phím, mỗi lượt nhìn một vùng trong ít nhất 30 giây. FPS tính từ số khoảng thời gian giữa các lần gọi lại khung hình. p95 là thời gian mà 95% khoảng đo không vượt quá. Lệnh vẽ, tam giác, texture và heap JS lấy ở khung cuối nên phụ thuộc hướng nhìn. Không so trực tiếp với GPU rời.

| Cửa sổ / canvas | Vùng | Giây | FPS | p95 ms | Lệnh vẽ | Tam giác | Texture | Heap JS MB |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| 1100 × 650 / 784 × 528 | F01 | 30,068 | 3,33 | 594,5 | 10 | 19.844 | 15 | 5,94 |
| Như trên | K10 | 30,110 | 2,66 | 599,7 | 11 | 21.610 | 11 | 8,02 |
| Như trên | A1P | 30,572 | 1,60 | 1399,9 | 14 | 101.268 | 12 | 6,97 |
| 390 × 844 / 390 × 430 | F01 | 30,066 | 5,59 | 436,1 | 17 | 11.202 | 13 | 5,92 |
| Như trên | K10 | 30,018 | 6,43 | 281,0 | 11 | 10.426 | 9 | 6,19 |
| Như trên | A1P | 30,123 | 2,72 | 920,8 | 12 | 91.082 | 10 | 7,31 |

- Tải đầu đến lúc tìm thấy canvas lần lượt 3.072 và 2.129 ms. Sau đó mỗi cấu hình thử thêm 10 vòng K10 → F01. Trung vị mở K10 và F01 trên cửa sổ rộng lần lượt 1.405 và 1.648 ms. Trên cửa sổ hẹp là 1.145 và 1.473,5 ms.
- Cùng hướng khởi tạo, mỗi lần trở lại K10 và F01 ghi 5 bộ hình học. Texture lần lượt 9 và 15 trên cửa sổ rộng, 7 và 13 trên cửa sổ hẹp, không tăng qua 10 vòng. Heap JS ở K10 trên cửa sổ rộng tăng từ 8,11 lên 14,93 MB từ vòng đầu tới cuối. Không ép thu gom rác. Cần chạy lâu hơn và đo VRAM trước khi kết luận về rò bộ nhớ.
- [Lượt thử riêng](evidence/release/release.json) ghi thời gian chờ hai khung khi đứng yên, định tâm trước cửa đóng và đổi bước đoàn tàu. Web rộng lần lượt 28, 1.189, 1.437 ms. HTML hẹp ngoại tuyến lần lượt 24, 721, 1.473 ms. Esc từ bản đồ sau khi thiếu mô-đun tới lúc trả tiêu điểm cho Mk.II mất 74 ms. Đây là các mẫu đơn. Cảnh tĩnh chỉ vẽ lại theo sự kiện.
- A1P có nhiều lá, là cảnh chậm nhất. Dùng mức Tiết kiệm hoặc atlas 2D khi cần. Chưa có cơ sở chốt cấu hình đích hoặc tuyên bố 24 FPS tương tác. Tốc độ phim là tốc độ phát sau kết xuất.

### I12 · Kiểm thử và quyết định bàn giao

| Kiểm tra | Kết quả |
|---|---|
| `npm test`, `npm run audit:interior` | 38/38 đạt, giữ 36 bài cũ, thêm đường máy và kiểm tra kính cùng tuyến ngược. Dữ liệu I1 và 10 tình huống S01–S10 khớp |
| `npm run check` | Bản dựng web, [9 góc C10](evidence/release/mkii.json) lệch 0 pixel, điều khiển desktop và hành trình cảm ứng. Không thay ngưỡng, phim nền, camera hoặc ảnh chuẩn |
| `npm run offline`, `test:offline`, `test:interior`, `test:walk` | Năm tổ hợp LOD và góc, atlas 1.366/390 px, 10 lượt mở lại, khóa, tuyến, S08, quyền, camera robot, hàng hóa, phím Esc, đọc trạng thái và trả điều khiển cho Mk.II |
| `npm run test:release` | Dựng Vite trong thư mục sạch, phục vụ HTTP cục bộ và mở HTML độc lập khi ngắt mạng. Thử kéo chuột, W, giữ nút bằng cảm ứng mô phỏng, giảm chuyển động, đổi đèn, PNG xám 784 × 528 và 390 × 430. Địa chỉ sai giữ vị trí, mất WebGL quay lại atlas và mở lại được. Chặn tải mô-đun 3D vẫn dùng được atlas và trở về Mk.II |
| `interior:proof`, `interior:assets`, `interior:film` và kiểm tra gói | 48 ảnh khảo sát, 24 ảnh so, 6 GLB và [MP4](evidence/release/video.json) 960 × 540, 24 fps, 90 giây, 2.160 khung giải mã. ZIP kèm hướng dẫn, tài sản, thông báo MIT của Three.js và ghi công Lee Perry-Smith CC BY 3.0 cho Mk.II. Đọc lại ZIP và kiểm tra tệp |

Đợt hồi quy tích hợp bắt đầu trước khi chỉnh vị trí biển ca. Sau chỉnh sửa đã dựng lại web và HTML, kiểm tra 38 bài Node, kiểm thử bàn giao, xuất lại GLB và đoạn C01. Không thay hành vi mô phỏng. Vite còn cảnh báo gói chính trên 500 kB.

**Quyết định** cho phép bàn giao bản thử. Chưa duyệt phát hành rộng. `npm ci --offline` gặp `ENOTCACHED` ở Vite 7.3.1. Thư mục sạch được dựng lại từ nguồn với bộ phụ thuộc đã có, bỏ cache Vite và chạy `npm ls --all`. Chưa xác minh tải phụ thuộc mới từ registry, máy sạch vật lý, mạng triển khai thật, Safari/Firefox, GPU đích hoặc cảm ứng thật. Cần cài mới từ lockfile, đo lại trên máy độc lập và đọc thử biển trước khi đóng các mục này.

**Các vấn đề tiếp tục theo dõi**. Q01–Q07 vẫn mở về công suất, kết cấu, đường xuyên vỏ, thoát hiểm, sinh tồn và vận tải. Q08 đã có số đo phần mềm, còn thiếu thử dài hạn trên GPU và độ rung ở chi tiết sát mắt. Q09 dùng màn cảm biến mô phỏng và cảnh cắt riêng, chưa xác nhận hướng nhìn từ cửa sổ. Q10 đạt các ca chuyển ngữ cảnh đã thử, chưa kiểm tra đồng thời mất thiết bị và thay đổi trạng thái trong mọi bước của phim. Khi gặp lỗi chặn, dùng [cách quay về I10](RELEASE.md#khi-gặp-sự-cố).

## Nhật ký 3D I4–I10 · 24/12/2026

Đầu vào [ac88659](https://github.com/haiaquamarine/T-HUni_station/commit/ac886590fd8cce87f42481463db846f1a1749c4c), nhánh `feature/thuni-mkiii-interior`. Xem [cách dùng và ảnh tham chiếu](WALK.md), [phép đo gốc](evidence/walk/metrics.json), [kiểm thử hình học](../../tests/walk.test.js) và [thử trên trình duyệt](../../tests/integration/walk.js). Mốc này dựng mẫu theo khu, giữ atlas và trình xem ban đầu. Tại mốc I4–I10 chưa triển khai I11–I12.

### Kết quả

- `npm test` đạt 36/36, gồm 20 bài Mk.II, 11 bài atlas và 5 bài 3D. Kiểm tra phần tạo vùng va chạm của 403 tầng hoặc nhịp bằng vai tương ứng. Đây là kiểm tra một điểm vào mỗi tầng. Chưa xem từng phòng bằng mắt.
- `npm run audit:interior` khớp dữ liệu I1 và [10 tình huống](evidence/scenarios.json). Không thay đổi sổ người, lô hàng, đồ thị hoặc bộ sinh mặt bằng. Thử khóa S01/S02/S08, đóng ga, mất A, khói, cô lập A2M và phân quyền. Tình huống chạy qua cùng mô hình trạng thái, không có 10 phim diễn lại sự cố.
- `npm run check` đạt. Chín ảnh C10 chênh 0 pixel, giữ ngưỡng cũ. Các bài thử trình xem desktop, toàn màn hình, vận hành máy, phim, cảm ứng và hành trình đạt. Sau chỉnh sửa nhãn khóa và chi tiết nội thất, đã dựng lại web, chạy riêng kiểm thử Node, kiểm tra dữ liệu, hai chế độ ngoại tuyến và luồng tích hợp. Không sửa vỏ, tài sản, camera và trình xuất phim Mk.II.
- `npm run test:walk` đạt trên tệp ngoại tuyến. Thử F01 → K10 → sảnh, sáu chặng K10 → K04, R04 → lớp → R04, khách bị từ chối, camera robot, tín hiệu cụm 5 của Mk.II, chuyển lô, giữ người S08, thao tác chạm, mặt cắt và Esc. Đã thử luồng web 3D → atlas → tuyến → ngoại thất → atlas.
- `npm run test:interior` và `npm run test:offline` đạt. Thử tệp atlas riêng tại 1.366 và 390 px, 10 lượt ra vào, mở lại liên tiếp và 5 cặp mức chi tiết, góc nhìn. Vite vẫn cảnh báo dung lượng gói chính trên 500 kB.
- Phát hiện và sửa bàn chung chắn trục đi từ R04, điểm vào mặc định của F02-L02 trỏ tới khóa chưa hoạt động, biển K10 bị thanh chắn che và nhãn F01 không đổi khi vào buồng. Bài thử hiện xác nhận R01 → R02 → R03. Các góc F01, khóa, sảnh và ga được lưu trong [thư mục tham chiếu](evidence/walk/).

### Số đo mẫu I4 và I10

Linux x86-64, Node 24.24.0, Chromium 158.0.8127.0 với SwiftShader, không kết nối mạng. Trang độc lập 1.216 × 768 px, thêm một lượt cảm ứng 390 × 844 px. Tệp HTML độc lập có cả atlas và Three.js, 601.134 byte, thời điểm thử thấy canvas ở khoảng 1.424 ms từ lúc điều hướng. Đo trong môi trường có bài kiểm thử khác chạy đồng thời.

| Góc | Mắt cục bộ X / Y / Z (m) | Lệnh vẽ | Tam giác | Texture |
|---|---|---:|---:|---:|
| Cửa 07 | 0 / 1,62 / 6 | 17 | 21.010 | 15 |
| Buồng A | 0 / 1,62 / −4 | 16 | 21.008 | 14 |
| Sảnh | 0 / 1,62 / −11 | 12 | 20.994 | 10 |
| Ga K10 | 0 / 1,62 / 11 | 11 | 22.760 | 9 |
| Ô R04 | 3,2 / 1,55 / −4,85 | 16 | 18.188 | 15 |

Đổi K10 ↔ R04 mười lần mất 935–1.402 ms/lần tính cả thao tác Playwright và khung chờ. Khi quay lại K10, bộ đếm Three.js giữ 5 hình học và 9 texture. R04 giữ 4 và 15. Có ghi heap JavaScript trong tệp đo. Chưa đủ để loại trừ rò rỉ khi chạy dài. 20 bước xoay bằng phím, mỗi bước đợi hai nhịp trình duyệt, có p95 553 ms. Tốc độ phản hồi phần mềm khoảng 2,27 bước/giây. Không quy đổi thành FPS phần cứng. Chưa đo riêng thời gian CPU, GPU, VRAM, FPS liên tục hoặc tải trên điện thoại thật.

### Vấn đề còn mở sau lần dựng 3D

| Mã | Đã làm rõ | Phần cần xác minh tiếp |
|---|---|---|
| Q01, Q05 · I6/I10 | Mẫu cư dân theo ca, sức chứa và điểm trú vẫn dùng số liệu atlas | Chưa theo dõi từng người di tản, tải cứu hộ hoặc tình huống mất đồng thời cả tầng |
| Q02, Q03 · I4 | Buồng 10 × 8 m. Cửa 2,4 m. Cáng 2,4 × 0,9 m thử dọc trục và quay 0–90° tại tâm. Camera có giới hạn và không đi qua cánh đóng | Chưa khảo sát cầu xuyên vỏ, nhánh B, góc nhìn xuống kho dưới, khoang nâng thực hay chu kỳ áp suất. Không suy rộng phép thử cáng ra tàu |
| Q04 · I6 | Hai lõi được biểu thị ở hai đầu G13. Ô riêng dùng một cửa. Tầng khác được tạo theo địa chỉ | Lõi và hành lang dài là chuyển cảnh, chưa đi bộ liên tục hoặc chứng minh tính độc lập vật lý. Một số phòng dùng chung bố cục thiết bị |
| Q06 · I7/I9 | Có giá trồng, nước, kho, xưởng, tủ nguồn, đường cấp/hồi, ray kỹ thuật và các chỉ báo máy | Chưa nối ống xuyên khu, kiểm chứng cân bằng nhiệt, khoảng tháo lắp thật, kho dự trữ hay tránh va chạm của robot. Tín hiệu đẩy chỉ đọc |
| Q07 · I5 | Ga có biển hướng, rào và đoàn minh họa theo bước. Tuyến chuyển nhanh dùng đồ thị và báo chặng hỏng | Vị trí đoàn cục bộ không đồng bộ từng toa với biểu đồ toàn tàu. Chưa mô phỏng tăng tốc, hành khách lên xuống và tắc nghẽn thật |
| Q08 · I4–I10 | Đã đo tải và đếm tài nguyên qua 10 lần đổi cảnh. Có bản nhẹ theo kích thước màn hình hoặc cấu hình tiết kiệm của Mk.II | Cần đo thiết bị đích. Va chạm theo tiết diện sàn, chưa tính tầm với, bám tay vịn hay mọi chi tiết nhô ra |
| Q09 · I8 | Màn hình mô phỏng có nhãn nguồn và ảnh lưu. Không thêm lỗ nhìn thật | Chưa đối chiếu góc quan sát với từng vòm. Ký hiệu độ trễ robot chỉ là giả định |
| Q10 · I10 | Đổi lớp không mở cửa, trở về Mk.II giữ tham số trong ca thử và không tự thay đổi sổ lượt | Chưa có lưu sau khi tải lại, điều khiển máy hai chiều, kiểm thử mọi trạng thái mất ngữ cảnh đồ họa hoặc phối hợp nhiều người |

## Nhật ký I1–I10 · giai đoạn 2D trước đó · 24/12/2026

Đầu vào [c9d4879](https://github.com/haiaquamarine/T-HUni_station/commit/c9d48792ac458585a360f2ca692154f6eb82a2dc), nhánh `feature/thuni-mkiii-interior`. Xem [phạm vi chạy thực tế](IMPLEMENTATION.md), [số đo I1](evidence/audit.json) và [tuyến, tải, nhật ký S01–S10](evidence/scenarios.json). Các mục dưới đây cập nhật đánh giá I0, cùng ngày và cùng mốc đầu vào. Không nghiệm thu 3D hoặc chuyển I11–I12.

| Mã | Đã kiểm tra trong phạm vi 2D | Còn mở và điều kiện kiểm tra lại |
|---|---|---|
| Q01 · I1/I6 | Tạm dùng 12.000 người gồm cả kíp. Thử 9.600 và 15.000. Mức cao thiếu 3.000 chỗ | Chốt số khách, thời hạn hành trình, vi trọng lực, tải giáo dục và y tế trước khi cố định công suất |
| Q02 · I1 | Dự phòng đồng nhất 240 m. Phần nhỏ nhất còn 81,5 m trên các tiết diện mẫu. Giữ tâm C2 | Đo chiều dày từng vùng, gối đỡ và mạng ống. Chạy lại kiểm tra sau khi có tải phòng và hình học thật |
| Q03 · I2/I4 | Không tạo cạnh bệ ngoài → sảnh. F01-L02-R01 bị chặn. R03 và R07 là điểm sau khóa | Cần thiết kế đoạn xuyên vỏ, kiểm tra bán kính cong, áp suất và bến F02. Khóa mô phỏng hiện chỉ có nhánh A, một chiều |
| Q04 · I2/I6 | Hai lối từ G13, một cửa tại R04. Chặn D148 khóa cả hai đường ra. K04 mất vẫn có cầu sang H2P | Chưa chứng minh độc lập của giếng, vách, điện, hồi khí và hành lang. Đồ thị cho chuyển nhánh tại ga, không mô phỏng mọi vách trung gian |
| Q05 · I6/I10 | Mất nơi trú A và thêm khói là hai phép thử riêng và kết hợp. Khi H3P cô lập, vẫn thiếu 400 chỗ | Cần thử mất tầng, công suất chuyển người, bức xạ, thời gian tới nơi và năng lực cứu sinh. Chưa mô phỏng từng người |
| Q06 · I7–I9 | Đã tách nước dịch vụ, tải đẩy và số liệu chưa biết. Chuyển hàng theo từng lần xác nhận | Chưa có khẩu phần, kho, phân phối điện, tổn thất nhiệt, tuyến tháo máy và bù mô-men. Các liên hệ máy là sơ đồ. Điểm chờ và khả năng quay cáng cần đo |
| Q07 · I5/I10 | K10 → K04 mất 450 giây theo giả định. Lấy mẫu tải đến giây 960 khi bình thường, hỏng A hoặc đóng K04 | Đổi tàu và đi nội bộ chưa tính thời gian. Đoàn mẫu và sổ lượt lên tàu tách riêng. Cần thử công suất thật, nhánh ngắn, quay đầu và chuyến nối |
| Q08 · I3/I4 | Chỉ tạo sơ đồ tầng đang dùng. Có bản chạy riêng không cần WebGL | Chờ yêu cầu 3D để đo tài nguyên, va chạm, tầm với và ba góc F01. Chưa kiểm tra thiết bị thật, GPU rời hoặc mọi trình duyệt |
| Q09 · I8 | BRG/COM và các đầu dò dùng dữ liệu, không chèn cửa sổ | Cần đối chiếu hướng nhìn, vật liệu và giấy phép nếu bổ sung tài sản |
| Q10 · I3/I10 | Tách trạng thái, chỉ đọc Mk.II khi mở, khóa thay đổi lúc vào từ phim. Không ghi ngược động cơ hay đồng hồ sân | Chưa có đồng bộ hai chiều, lưu lượt sau tải lại hay khôi phục khi mất ngữ cảnh đồ họa. Kiểm tra lại nếu thay quyền ghi hoặc trạng thái phim |

### Bằng chứng chạy thử

Linux x86-64, Node 24.24.0, Chromium 158.0.8127.0, SwiftShader cho WebGL. Không dùng kết quả này để cam kết tốc độ. [Cách tái hiện](IMPLEMENTATION.md) và [mã kiểm thử nội thất](../../tests/interior.test.js).

- `npm run audit:interior` đối chiếu các tệp đã ghi. Có 66 khối, 403 tầng hoặc nhịp, 13.749 ô và 17.000 cửa. Không phát hiện xung đột ở các mẫu.
- `npm test` đạt 31/31, gồm 20 bài cũ và 11 bài nội thất. Bản build giữ cảnh báo dung lượng gói chính của Vite. Atlas web nạp riêng khi yêu cầu.
- `npm run test:visual` khớp 9/9 ảnh C10 ở ngưỡng gốc, chênh 0 pixel. Giữ nguyên tệp chuẩn, camera và quy trình dựng phim. Không xuất lại phim Blender.
- [Kiểm thử atlas](../../tests/integration/interior.js) ở 1.366 và 390 px khi ngắt mạng. Kiểm tra mặt cắt, tìm kiếm, tải JSON, đổi tuyến, S01–S10 và giữ trạng thái khi đổi lớp. Ảnh đối chiếu R04 được sinh khi chạy thử. Lần đầu thử chọn cụm đẩy trong bảng đang thu gọn gây hết giờ. Đã sửa thao tác kiểm thử để mở bảng trước.
- `npm run check` đạt cả giao diện desktop, toàn màn hình, vận hành, phim và hành trình cảm ứng. Sau chỉnh sửa cơ chế đóng, đã tạo lại bản web, kiểm tra mở, thoát bằng Esc và ẩn nút với `?interior=0`. Kiểm tra liên kết tương đối trong hồ sơ không phát hiện tệp thiếu.
- Phát hiện lỗi mở lại rất nhanh khi trình duyệt đã trả tiêu điểm nhưng sự kiện đóng chưa đến. Đã xử lý kết thúc lượt cũ trước khi mở lại và bỏ qua sự kiện đóng cũ khi cửa sổ mới đang hiện. Bản cuối qua 10 vòng, thử đóng và mở trong cùng tác vụ, kiểm tra tiêu điểm, nhãn góc, khoảng cách, sân, cụm 4, khóa và phim tại khung 120. Chưa so mọi ma trận camera lúc đang kéo.
- `npm run offline` và `npm run test:offline` kiểm tra 5 cặp mức chi tiết và góc nhìn trong tệp Mk.II tích hợp. Chạy độc lập với bản HTML chỉ chứa atlas. Hai tệp được sinh vào `artifacts/`, không đưa đầu ra biên dịch vào lịch sử mã nguồn.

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
