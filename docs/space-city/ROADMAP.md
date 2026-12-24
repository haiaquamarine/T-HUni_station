# Hướng dẫn triển khai T-HUni Mk.IV · S0–S16

[Tổng quan](README.md) · [Đánh giá Mk.III](BASELINE.md) · [Tiến độ và kiểm thử](PROGRESS.md)

**Chỉ S0 đã thực hiện.** Các mục S1–S16 là hướng dẫn cho lần triển khai sau. Ví dụ, ca thử và tiêu chí nghiệm thu bên dưới đều là đề xuất. Chưa chạy thí nghiệm trọng lực hay thiết kế cấu trúc cư trú mới.

## Cách dùng

1. Đọc dòng tương ứng trong [checklist](PROGRESS.md), kiểm tra nhánh, commit đầu vào, thay đổi chưa lưu và bằng chứng của mốc phụ thuộc. Ghi vấn đề nào có thể làm kết quả sai.
2. Mỗi mốc cần trả lời một câu hỏi cụ thể bằng sản phẩm có thể mở, phép thử lặp lại được và ghi chú về giới hạn. Nếu thiếu dữ liệu, ghi rõ đại lượng, đơn vị, nguồn dự kiến và hệ quả. Trạng thái **chưa biết** khác với giá trị bằng 0.
3. Chạy nhóm kiểm thử phù hợp trong [quy trình hồi quy](PROGRESS.md#kiem-thu). Với mã chạy trong ứng dụng, đo tác động lên cả ngoại thất, atlas và nội thất cũ. Tách cảnh, cấu hình, ảnh chuẩn và tệp xuất Mk.IV khỏi Mk.II–III.
4. Cập nhật checklist từng tiêu chí. Ghi lệnh, đầu vào, kết quả quan sát, phần không đạt, tác động và cách quay lui. Dừng ở mốc cuối được giao. Không mở rộng sang mốc kế tiếp chỉ vì một phép thử đã đạt.

### Bốn hành trình dùng xuyên suốt

| Hành trình | Câu chuyện kiểm tra | Bằng chứng cần tích lũy |
|---|---|---|
| Một ngày của cư dân | Rời chỗ ở, đưa trẻ tới lớp, đi làm, nhận bữa, thư giãn và trở về | Địa chỉ, đường đi, giờ, hoạt động, dịch vụ còn chỗ và trạng thái khi về |
| Một lô thực phẩm | Vườn → kiểm tra → chế biến → ga hàng → bếp → thu hồi | Mã lô, khối lượng, chất lượng, lượng cấp, hàng trả, hao hụt và tồn |
| Một khu bị cô lập | Mất nguồn hoặc đóng lối trong giờ cao điểm | Ai còn trong khu, ai di chuyển được, điểm nghẽn, thời gian và mức dịch vụ còn lại |
| Một chuyến dài | Cùng điều kiện đầu, so 1, 10 và 30 năm | Số dư tài nguyên, hỏng hóc, sửa chữa, biến động dân số, lần vi phạm đầu và độ tin cậy dữ liệu |

Mốc tham chiếu hiện có là H3P, K04, ô `H3P-L03-G13-R04` và các tuyến trong [atlas](../interior/IMPLEMENTATION.md). Nếu quy hoạch sau này dời một địa điểm, giữ bảng đối chiếu để chạy lại hành trình cũ.

## Phần I · Mục tiêu và giới hạn

<a id="s0"></a>
### S0 · Đánh giá và khóa phạm vi

**Đầu vào.** Mk.III tại [e5c4028](https://github.com/haiaquamarine/T-HUni_station/commit/e5c4028dcf4c36b8105474d1c6ab03fa9002bd0e), hồ sơ I0–I12 và C0–C12.

1. Tạo nhánh từ commit đã đối chiếu với GitHub. Ghi rõ giao diện, dữ liệu, phim, tài sản và tệp xuất phải giữ.
2. Kiểm kê khối, tầng, cửa, ô ở, dịch vụ và ba kịch bản dân số. Thử tuyến hai chiều, mất một lõi và chặn cửa ô.
3. So chức năng ghi trên mặt bằng với lệnh dựng đồ đạc. Ghi rõ mẫu đo, phần loại trừ và giới hạn của từng phép kiểm.
4. Chạy các bài thử kế thừa, kiểm tra chênh lệch Git và ghi các vấn đề Q01–Q10 chưa giải quyết.

**Bàn giao và điều kiện đạt.** [Hồ sơ S0](BASELINE.md), [dữ liệu](evidence/s0.json), [nhật ký](PROGRESS.md) và hướng dẫn này. Có thể chạy lại phép đo, chỉ ra đường dẫn bằng chứng và xác nhận mã vận hành cũ nguyên vẹn. Dừng trước S1.

<a id="s1"></a>
### S1 · Trọng lực và kết cấu cư trú

**Sau S0, chỉ thực hiện khi được giao.** Cần xác định giả định vật lý nào có thể dùng để quy hoạch và những quyết định nào vẫn phải để mở.

1. Thu thập ràng buộc về vỏ, vùng cấm, khối lượng, chiều trục và chế độ hoạt động. Ghi nguồn, hệ tọa độ, đơn vị và mức chắc chắn.
2. Đối chiếu các phương án trên cùng bộ tiêu chí về diện tích khả dụng, vận động, kết cấu, chuyển vùng, năng lượng, bảo trì và chế độ hỏng. Ghi rõ giới hạn của công nghệ giả định nếu đưa vào so sánh.
3. Với mỗi phương án còn xét, lập phép kiểm hình học và tải có thể tái lập. Thử trường hợp hoạt động bình thường, chuyển trạng thái và mất một phần chức năng. Đánh dấu phần chưa có mô hình kiểm chứng.

**Bàn giao và điều kiện đạt.** Hồ sơ lựa chọn, dữ liệu đầu vào, phép kiểm, kết luận và điều kiện phải xem lại. Người khác tái lập được kết quả và biết phần nào của S2 phụ thuộc giả định nào. Nếu chưa đủ căn cứ, giữ S1 mở và nêu rõ phần quy hoạch chưa thể cố định.

<a id="s2"></a>
### S2 · Quy hoạch thành phố và công suất dịch vụ

**Phụ thuộc S1.** Cần biết dân cư ở đâu, tới đâu và dùng chung dịch vụ nào.

1. Lập danh mục địa điểm theo khu, tầng, công năng, diện tích gộp/hữu dụng, công suất mỗi lượt, giờ mở và kết nối người, hàng, kỹ thuật. Gắn mã Mk.III hoặc ghi địa điểm mới.
2. Phân bổ ba kịch bản 9.600, 12.000 và 15.000 người. Tách số giường, số ghế, số lượt trong ngày và công suất cao điểm. Trừ diện tích dành cho hạ tầng trước khi phân chỗ.
3. Trên sơ đồ 2D, truy tuyến từ các khu tới dịch vụ thiết yếu và liên khu. So thời gian đi, đổi tuyến và năng lực thay thế khi mất điểm dịch vụ gần nhất.

**Bàn giao và điều kiện đạt.** Sơ đồ, bảng công suất, ánh xạ địa chỉ và danh sách thiếu hụt. Tổng người khớp các khu cộng người chưa phân chỗ. Không đếm hai lần phòng đa năng có lịch trùng. Mẫu quá tải phải hiện phần thiếu. Thử dời một dịch vụ và xác minh các tuyến liên quan thay đổi theo.

<a id="s3"></a>
### S3 · Kiến trúc, vật liệu và bản sắc khu phố

**Sau S1–S2.** Người xem có nhận ra khu và chức năng mà không cần đọc mã?

1. Đặt quy ước kích thước, hướng, mối ghép, bề mặt, chiếu sáng, biển chữ và ký hiệu. Đối chiếu sáu cặp khu trong [HABITAT](../interior/HABITAT.md) với quy hoạch được duyệt.
2. Làm mẫu một giao điểm, một mặt tiền, một ngưỡng cửa và đồ dùng ở tầm tay. Tận dụng chi tiết đã có khi cùng công năng. Ghi nguồn và giấy phép tài sản mới.
3. So cùng góc dưới ba kiểu sáng, ảnh xám và màn hình hẹp. Che biển tên, yêu cầu người xem tìm đúng lối và mô tả dấu hiệu đã dùng. Theo dõi tam giác, lệnh vẽ và texture.

**Bàn giao và điều kiện đạt.** Bộ chi tiết, ảnh cùng vị trí/FOV và hướng dẫn lắp ghép. Có thể lắp lại hai khu khác nhau và phân biệt chức năng bằng hình dáng, mốc không gian hoặc trang thiết bị. Ghi số lượt nhận nhầm và điều chỉnh biển hoặc bố cục trước khi nhân rộng.

## Phần II · Không gian sống

<a id="s4"></a>
### S4 · Quảng trường, đại lộ và trung tâm đô thị

**Sau S2–S3.** Dựng trước một tuyến công cộng có thể đi trọn ở tầm người.

1. Chọn điểm đến và lối ra theo bản quy hoạch. Dựng khối thô từ sảnh ga qua quảng trường tới mặt tiền dịch vụ. Bố trí điểm nghỉ, biển định hướng và lối kỹ thuật.
2. Cho phép đi và quay lại trong đoạn mẫu. Phân biệt đường thực, chuyển nhanh và khu chưa mở. Chỉ nạp chi tiết của vùng đang quan sát, giới hạn lượng tài sản giữ lại khi rời khu.
3. Thử giờ vắng, nhóm người đại diện, đường bị chặn và khung hình hẹp. Kiểm tra góc khuất, khe hở, xuyên vật, sai độ cao và nhảy camera ở ranh giới.

**Bàn giao và điều kiện đạt.** Tuyến mẫu, bản đồ cạnh đi được và video hoặc chuỗi ảnh hai chiều. Có thể quay đầu, tìm lối về, phục hồi khi tải lỗi và ra Mk.III. Ghi tải đầu, đỉnh bộ nhớ và số liệu sau 10 vòng đổi vùng.

<a id="s5"></a>
### S5 · Nhà ở và không gian riêng

**Sau S2–S4.** Kiểm tra một ngày sinh hoạt từ chỗ ở đến đường phố.

1. Làm mẫu chỗ ở cá nhân và hộ gia đình. Xét nhu cầu cặp đôi, ở tập thể, nhiều thế hệ, nghỉ trái ca và người cần hỗ trợ. Liệt kê tiện nghi riêng, dùng chung và số người phục vụ.
2. Bố trí ngủ, vệ sinh, lưu trữ, làm việc, ăn uống, giặt và liên lạc. Kiểm tra vùng mở của cửa, đồ gấp, khoảng tiếp cận sửa chữa và riêng tư khi có người qua.
3. Thử về nhà với hành lý, dùng thiết bị, rời phòng khi mất một lối và đổi hộ. Kiểm tra lại tuyến R04 qua hai lõi và tình huống chặn cửa duy nhất.

**Bàn giao và điều kiện đạt.** Mặt bằng, mô hình, danh mục thiết bị và sổ người–chỗ. Một người không giữ đồng thời hai chỗ ngoài quy tắc đã công bố. Địa chỉ truy ngược được. Khi không còn lối khả dụng, hệ thống phải chỉ rõ người mắc kẹt và vị trí.

<a id="s6"></a>
### S6 · Công viên, thiên nhiên và bầu trời nhân tạo

**Sau S1, S3–S4.** Tách nơi nghỉ ngơi khỏi vùng sản xuất thực phẩm.

1. Dựng tuyến từ quảng trường vào một không gian xanh, có điểm nghỉ, vận động và tiếp cận bảo trì. Chọn cách giữ cây, nước và vật liệu theo điều kiện đã được xác minh ở S1.
2. Đồng bộ bình minh, ban ngày, hoàng hôn và ban đêm theo giờ tàu. Ghi nguồn ánh sáng, trạng thái khi mất điện và cách nhận biết màn chiếu so với cửa nhìn ngoài.
3. Ghi nhu cầu nước, điện, nhiệt và bảo trì để bàn giao cho S13. Thử vị trí cố định ở bốn thời điểm và chế độ giảm chuyển động.

**Bàn giao và điều kiện đạt.** Cảnh xanh, lịch sáng, bảng nhu cầu và ảnh so sánh. Giờ tàu được khôi phục đúng sau đổi cảnh. Lối ra vẫn nhận biết được khi tắt hiệu ứng. Diện tích trang trí không tự tăng lượng thực phẩm.

<a id="s7"></a>
### S7 · Chợ, ẩm thực và dịch vụ

**Sau S4–S5.** Thử một giao dịch ở phía cư dân và một lượt tiếp tế ở phía hậu cần.

1. Chọn cửa hàng, quán ăn và dịch vụ sửa chữa. Dựng quầy, bếp, chỗ chờ, kho, nhận hàng, trả khay và lối nhân viên theo từng nghiệp vụ.
2. Liên kết địa chỉ tầng nhận hàng với điểm sử dụng. Theo dấu một lô mẫu như AG-01, tách kiện sạch với hàng trả. Dùng dữ liệu mẫu có nhãn tới khi S12 có sổ giao dịch.
3. Thử mở cửa, hết hàng, quá tải, giao chậm và điểm đóng cửa. So bếp, chỗ ăn và khu vận động H3P-L07 sau khi che biển.

**Bàn giao và điều kiện đạt.** Mẫu phục vụ từ hai phía, nhật ký lô và ảnh bố trí. Thấy được hàng vào, nơi chờ, nhận và thu hồi. Không giao hàng lỗi, tự sinh hàng bù hoặc cho người đi qua kho bị khóa.

<a id="s8"></a>
### S8 · Giáo dục, y tế và hành chính

**Sau S2–S5.** Đối chiếu nhu cầu khu dân cư với dịch vụ cấp thành phố.

1. Làm mẫu nhà trẻ, lớp học, điểm khám, tiếp nhận bệnh viện và quầy hành chính. Phân biệt nơi chờ, phòng riêng, khu nhân viên và lối giao vật tư.
2. Dùng dữ liệu hư cấu cho lịch học, ca trực, lượt tiếp nhận, chuyển tuyến và hồ sơ. Đếm chỗ theo khung giờ, tách chỗ học, giường theo dõi và giường điều trị.
3. Thử đưa đón, đổi lớp, quá tải phòng khám, chuyển cáng H4M → H70 và đóng K05. Kiểm tra quyền khách, nhân viên, hàng hóa và đường thay thế.

**Bàn giao và điều kiện đạt.** Mẫu phòng, lịch và báo cáo nhu cầu được phục vụ, chờ hoặc từ chối. Không nhận một người ở hai nơi cùng lúc. Ghi riêng đoạn chưa kiểm tra bề rộng, quay cáng hoặc phân luồng.

<a id="s9"></a>
### S9 · Văn hóa, thể thao và giải trí

**Sau S3–S4 và S8.** Tạo hoạt động có lịch và thể hiện thay đổi trong ngày.

1. Phát triển các điểm H71, H73 hoặc địa chỉ tương ứng đã duyệt. Làm mẫu thư viện, sân tập và nơi tổ chức sự kiện. Phân biệt không gian yên tĩnh với luồng tụ tập.
2. Đặt lịch sử dụng, sức chứa, vận chuyển thiết bị, tiếp cận của người cần hỗ trợ và thời gian đổi công năng.
3. Thử một buổi sinh hoạt trước giờ mở, lúc đầy chỗ, khi kết thúc và khi một cửa đóng. Ghi lại người phải chờ, rời sớm hoặc chuyển nơi.

**Bàn giao và điều kiện đạt.** Cảnh đặc trưng, lịch, sơ đồ vào ra và thống kê từng lượt. Số người vào trừ số đã ra khớp số còn lại. Hai sự kiện trùng chỗ phải báo xung đột. Thử tắt màu, che biển và so với mẫu phòng chung S0.

## Phần III · Một thành phố hoạt động theo thời gian

<a id="s10"></a>
### S10 · Giao thông công cộng và hành lang liên tục

**Sau S2 và các điểm đến S4–S9.** Từ cửa nhà tới dịch vụ có thể đi bằng cách nào, mất bao lâu và đoạn nào còn bị lược?

1. Gắn từng cạnh đồ thị với loại di chuyển, hai đầu nối, điều kiện mở, hệ tọa độ và thời gian. Phân biệt đi bộ, hỗ trợ di chuyển, thang, tàu, chuyển nhanh và đoạn chưa dựng.
2. Thử trước R04 → lõi → L06 và một hành trình qua K04. Đồng bộ vị trí toa, giờ đến, thời gian mở cửa, sức chứa, lên xuống, đổi tuyến và hàng chờ. Tách A/B khỏi G, giữ ranh giới quyền truy cập.
3. Chạy lại mẫu S0 hai chiều. Thử mất A, đứt đoạn K04–K05, đóng ga đích, kẹt cửa và quay lại khi đang đổi khu. Ghi thời gian chờ, di chuyển, trung chuyển và tổng thời gian.
4. Chỉ gỡ nhãn chuyển cảnh khi có hình học, kiểm tra qua ngưỡng và đường ngược. Giữ tách Sân 07 và F01 khi chưa giải quyết Q03.

**Bàn giao và điều kiện đạt.** Bản đồ cạnh có phân loại, nhật ký đi lại và ảnh các điểm nối. Số khách trên toa tăng giảm đúng số người lên xuống. Kiểm tra việc trả vị trí khi gián đoạn giữa chặng. Công bố số đoạn liên tục trên tổng số đoạn và liệt kê phần lược.

<a id="s11"></a>
### S11 · Cư dân, hộ gia đình và lịch sinh hoạt

**Sau S5, S7–S10.** Chuyển từ người đại diện theo ca sang cư dân có trạng thái xuyên suốt.

1. Tạo dân số hư cấu theo bộ tham số có thể tái lập. Mỗi người có mã, nhóm tuổi, hộ, nơi ở hoặc tình trạng chờ, công việc hoặc học tập, nhu cầu và lịch. Tách thông tin mô phỏng khỏi mô hình người đang được vẽ.
2. Liên kết giờ tàu, giờ dịch vụ, thời gian đi lại và khả năng đổi kế hoạch khi bị từ chối. Chỉ dựng người gần camera. Khi chuyển giữa mô phỏng tổng hợp và cá nhân, đối soát danh sách để tránh đếm trùng.
3. Theo một hộ lúc 07:00, giữa ngày và 22:00. Thử một người làm ca đêm, một lượt đưa đón, một hành trình bị hủy. Tạm dừng, rời khu, mở phim cũ, quay lại rồi lưu và tải lại.
4. Thử đủ ba quy mô đầu vào. Kiểm tra tổng số người theo vị trí, đang trên đường, ở nơi trú và chưa được phân bổ. Xử lý vị trí và tình trạng nhà ở như hai thuộc tính riêng.

**Bàn giao và điều kiện đạt.** Hồ sơ dữ liệu có phiên bản, nhật trình mẫu 24 giờ và báo cáo tổng dân số. Cùng tham số, hạt ngẫu nhiên và thời điểm cho cùng trạng thái logic. Camera, FPS và số nhân vật hiển thị không thay đổi kết quả. Không có người cùng lúc ở hai nơi hoặc mất khỏi sổ khi đổi khu.

<a id="s12"></a>
### S12 · Nghề nghiệp, phân phối và chuỗi cung ứng

**Sau S7, S10–S11.** Ai làm việc, sản phẩm chuyển tới đâu và chuyện gì xảy ra khi thiếu nguồn?

1. Xác định ca trực, kỹ năng, năng lực sản xuất và cơ chế cấp phát hoặc trao đổi. Ghi rõ đâu là giả định. Theo dõi nhu cầu tối thiểu, đơn yêu cầu, mức ưu tiên và hàng đợi.
2. Gắn mỗi lô với nguồn, thời gian, số lượng, đơn vị, chất lượng, đích và người chịu trách nhiệm. Tách giữ chỗ, xuất kho, vận chuyển, nhận, sử dụng, trả, hủy và thu hồi.
3. Theo AG-01 từ A2M qua A51 tới bếp và dòng hàng trả. Thử mất G, lô bị từ chối, thiếu người trực, giao trùng và khôi phục giữa lệnh. Chạy một ngày thường rồi so với ngày có sự kiện đông người.

**Bàn giao và điều kiện đạt.** Sổ giao dịch và báo cáo nhu cầu theo khu. Tổng tồn đầu cộng đầu vào trừ đầu ra bằng tồn cuối cho từng tài khoản, kể cả hàng đang vận chuyển. Chuyển nội bộ không làm tăng tổng toàn tàu. Lệnh lặp không ghi nhận hai lần. Tách lượng thiếu khỏi tồn thực.

<a id="s13"></a>
### S13 · Hệ sinh thái và cân bằng tài nguyên

**Sau S1–S2, S6, S11–S12.** Kiểm tra các nguồn cung có khép được vòng sử dụng hay không.

1. Chọn ranh giới hệ và bước thời gian. Lập bảng nước, khí, lương thực, chất dinh dưỡng, điện, nhiệt, chất thải, phụ tùng và kho dự phòng. Ghi đơn vị, nguồn tham số, hiệu suất, dải bất định và phần chưa biết.
2. Nối từng nơi tiêu thụ với nguồn và nơi xử lý. Tách lượng tồn, công suất, lưu lượng và tổn thất. Ghi riêng tiếp tế ngoài tàu, xả bỏ và các biến đổi qua quá trình sản xuất. Không lấy công suất đẩy làm điện khu ở khi chưa có căn cứ.
3. Kiểm từng mạng riêng trước khi ghép. Tái hiện phép thử nước dịch vụ của Mk.III rồi thay một tham số mỗi lượt. Thử mất một khu trồng, suy giảm thu hồi, bảo trì đồng thời và thiếu nguồn dân dụng.
4. Chốt dung sai theo đơn vị, độ chính xác và thời gian tích phân trước khi xem kết quả. So sổ từng khu với số tổng toàn tàu. Giữ riêng báo cáo chất lượng dịch vụ và sai số tính toán.

**Bàn giao và điều kiện đạt.** Sơ đồ dòng, bảng tham số truy xuất được, sổ theo thời gian và ca đối chứng tính tay. Giải thích được phần chênh lệch trong từng mạng. Nếu thiếu đầu vào quyết định, kết quả phải ghi **chưa đủ dữ liệu**. Không suy thời gian tự chủ từ diện tích gieo trồng.

<a id="s14"></a>
### S14 · Thử hành trình 1, 10 và 30 năm

**Sau S11–S13.** Thời điểm nào là lần đầu một nhu cầu không được đáp ứng, nguyên nhân gì và có phục hồi được không?

1. Chốt quy ước năm, lịch, đơn vị, trạng thái đầu, quy tắc dân số, điều kiện tiếp tế và nguồn bất định. Ghi phiên bản mã, dữ liệu và hạt ngẫu nhiên. Đồng hồ mô phỏng chạy độc lập với dựng ảnh.
2. Kiểm ngày và tháng trước. So chạy liên tục với lưu, tắt và nạp lại đúng thời điểm. Giảm bước thời gian ở một đoạn mẫu để đo sai lệch. Xác nhận tăng tốc không bỏ qua lịch hỏng, bảo trì hoặc giao nhận.
3. Lập ma trận ba quy mô dân số với ba mốc năm. Dùng cùng điều kiện đầu để đối chiếu kịch bản cơ sở, thiếu nguồn, gián đoạn kéo dài và phục hồi. Ghi biến động nhân lực, vật tư, sức chứa, lượng dự trữ thấp nhất và số giờ dịch vụ bị gián đoạn.
4. Nếu vi phạm xảy ra sớm, lưu trạng thái ngay trước và sau sự kiện. Phân biệt kết quả thất bại, kết quả chưa xác định và lần chạy bị dừng do lỗi phần mềm.

**Bàn giao và điều kiện đạt.** Ma trận có nhật ký tái lập, lý do của từng ô chưa chạy và phân tích độ nhạy. Mẫu cùng điều kiện cho kết quả khớp trong dung sai đã công bố. Thành công của phép thử có thể là phát hiện một điểm thiếu hụt. Không đồng nhất chạy hết lịch với đủ nguồn sống.

## Phần IV · Hình ảnh và bàn giao

<a id="s15"></a>
### S15 · Hình ảnh điện ảnh, vật liệu và hoạt cảnh

**Sau S3–S11.** Dùng dữ liệu S12–S14 cho cảnh thể hiện tiêu thụ, hỏng hóc hoặc diễn biến nhiều năm. Nếu dữ liệu chưa có, ghi rõ cảnh dàn dựng.

1. Lập danh sách cảnh dựa trên một ngày của cư dân. Chọn cảnh rộng để đọc quy mô, tầm mắt để định hướng, cận tay để đọc chất liệu và điểm chạm. Ghi thế giới, vị trí, FOV, nguồn sáng, giờ tàu và số người.
2. Thử cùng địa điểm sáng, tối, xám và khi mất một nguồn sáng. Kiểm tra tỷ lệ người, hoạt động đúng công năng, bóng tiếp xúc, phản xạ, độ lặp, xuyên vật và rung ở ranh giới vùng.
3. Dựng ngắn từng cảnh trước khi ghép. So khung đầu, giữa, cuối, chuyển động trên thiết bị yếu và chế độ giảm chuyển động. Khi lược bỏ quãng đường, cho người xem thấy mã ga hoặc dấu hiệu đổi nơi.
4. Tách phim, camera, ảnh chuẩn, nguồn tài sản và thông báo giấy phép của Mk.IV. Dùng lại bài thử che biển ở H3P. Lưu cả kết quả nhận diện và trường hợp nhầm.

**Bàn giao và điều kiện đạt.** Ảnh so có thông số, đoạn phim thử, bảng đánh giá từng cảnh và danh sách sai lệch. Kiểm tra file giải mã và thời lượng. Chứng minh trình xem trở về đúng trạng thái trước khi bật phim. Giữ nguyên hai đường máy cũ và ngưỡng hồi quy C10.

<a id="s16"></a>
### S16 · Tối ưu, nghiệm thu và bàn giao

**Sau S0–S15.** Tổng hợp kết quả theo phạm vi thực sự chạy được. Tách nghiệm thu mô phỏng, mỹ thuật, hiệu năng và phát hành.

1. So chi phí mở trang, tải đầu, vào quảng trường, ra ga giờ cao điểm, đổi khu đông người, mô phỏng tăng tốc, lưu và khôi phục. Trên từng cấu hình chốt, đo tối thiểu ba lượt 30 giây kèm mười vòng đổi vùng. Ghi FPS, p95, số lệnh vẽ, tam giác, texture, heap, VRAM khi đo được và thời gian mỗi bước mô phỏng.
2. Chọn kỹ thuật tối ưu theo số đo. Sau mỗi thay đổi mức chi tiết hoặc gom nhóm cư dân, so số dư tài nguyên, dân số và hành trình mẫu với bản chưa tối ưu. Tách số đo dựng hình khỏi số bước mô phỏng mỗi giây.
3. Chạy lại bộ cũ, toàn bộ ca Mk.IV, thao tác chuột, bàn phím, cảm ứng thật, giảm chuyển động, ngoại tuyến, thiếu tài sản, lỗi lưu và mất ngữ cảnh đồ họa. Cài lại từ lockfile ở máy riêng. Kiểm tra tệp xuất sau khi chuyển máy.
4. Đóng gói kèm hướng dẫn theo chức năng có thật, dữ liệu mẫu, phiên bản, nguồn tài sản, mã kiểm tra toàn vẹn tệp, lỗi còn mở và cách quay lui. Dùng tên riêng cho Mk.IV.

**Bàn giao và điều kiện đạt.** Bảng bằng chứng S0–S16 liệt kê rõ các thiết bị đã thử, mức bảo toàn chức năng cũ, mặt còn thiếu và quyết định xử lý lỗi chặn. Thử khôi phục phiên bản ổn định trước khi phát hành. Không tự gộp nhánh hay phát hành công khai.

## Mẫu giao việc cho lần sau

> Trên nhánh `feature/thuni-mkiv-space-city`, thực hiện riêng S1 theo `docs/space-city/ROADMAP.md`. Đọc BASELINE.md, kiểm tra commit đầu vào và các mục mở trong PROGRESS.md. Giữ nguyên Mk.II và Mk.III, ghi giả định, phương án, phép kiểm, kết quả và giới hạn. Cập nhật checklist, dừng trước S2.
