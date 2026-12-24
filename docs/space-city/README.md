# T-HUni Mk.IV · Space City

**[Hướng dẫn sử dụng toàn bộ Mk.IV](HUONG_DAN_SU_DUNG.md)** · Mở S16, tham quan phố trong 5 phút, thử đi tàu, giao hàng và đọc sổ 30 năm.

**S1–S16 · 24/12/2026 · Nhánh `feature/thuni-mkiv-space-city`**

Mục tiêu của Mk.IV là để người xem theo chân một cư dân qua một ngày bình thường, rồi kiểm tra thành phố sẽ thay đổi thế nào sau nhiều năm du hành. Hai câu hỏi cần hai loại bằng chứng. Một chuyến đi từ nhà đến trường phải xem được ở tầm người. Khả năng duy trì trường học, bếp ăn và nguồn nước qua nhiều năm cần số liệu theo thời gian.

**[Hành trình và phim S16](S16.md)** nằm ở `/voyage.html`. Dựng HTML bằng `node scripts/space-city/build.js --s16`. [Ma trận 36 kết quả](evidence/s16/matrix.csv) gồm ba quy mô dân số, ba thời hạn và bốn kịch bản. Xem [giới hạn nghiệm thu](PROGRESS.md#s16).

**Mở [hướng dẫn S1–S12](S12.md)** để đi thử từ ga tới khu ở, kiểm tra lớp học, đổi ga và theo lô AG-01. Chạy `npm run dev` và vào `/city.html`. Có thể dựng HTML ngoại tuyến bằng `node scripts/space-city/build.js`. Trang chính, atlas, phim và trình đi bộ cũ giữ nguyên.

![Phố H3P](evidence/city.webp)

| Nhu cầu | Tài liệu |
|---|---|
| Xem những gì đã có và phần còn thiếu | [S0 · Đánh giá hiện trạng, điều kiện bảo toàn và rủi ro](BASELINE.md) |
| Triển khai từng giai đoạn | [Hướng dẫn S0–S16](ROADMAP.md) |
| Kiểm tra tiến độ, kết quả và việc còn mở | [Checklist và nhật ký](PROGRESS.md) |
| Mở lại phiên bản đang chạy | [Ngoại thất Mk.II](../HUONG_DAN_SU_DUNG.md) · [Atlas](../interior/IMPLEMENTATION.md) · [Đi bộ 3D](../interior/WALK.md) · [Gói I12](../interior/RELEASE.md) |

## Đối chiếu Mk.III trong 5 phút

1. Trên trang chính, chọn **Nội thất 2D**. Tra `H3P-L03-G13-R04`, xem đường từ cửa phòng đến hai lõi. Thử chặn cửa D148 rồi mở lại. Ghi nhận nơi bắt đầu có hai lối ra.
2. Với vai **Cư dân**, tìm tuyến từ R04 tới `H3P-L06-R01`. Đảo chiều, thử mất nguồn A. Đọc lõi được chọn. Số mét liên khối bằng 0 khi hai phòng ở cùng khối, kể cả khi khác tầng.
3. Vào **Khám phá 3D**. Dùng ô **Địa chỉ 3D** để xem lần lượt `H3P-L07-R01`, `H3P-L07-R02` và `H3P-L07-R03`. Thử nhận ra bếp, nhà ăn và khu thể thao khi che biển tên. [Đo trên 38 địa chỉ](evidence/s0.json) giải thích vì sao việc này khó.
4. Quay lại atlas, so sánh tuyến đi trường với tuyến tới `H70-L01-R01`. Ghi chỗ phải đổi cảnh. Nhấn Esc trong bản tích hợp để quay lại ngoại thất.

## Khi đọc kế hoạch

- **Đã đo** có đầu vào và kết quả kiểm tra. **Đã mô tả** nghĩa là hồ sơ có ý định thiết kế. **Dự kiến** là việc thuộc giai đoạn tương lai.
- 12.000 cư dân là quy mô thử kế thừa. Mốc 1, 10 và 30 năm đã được thử với tham số giả định. Chưa xác nhận tải dân số tối đa hoặc thời gian tự chủ.
- Tên **S01–S10** trong atlas cũ chỉ mười tình huống sự cố của Mk.III. Trong hồ sơ này **S0–S16** là các giai đoạn Mk.IV. Khi ghi lỗi dùng tiền tố phiên bản, chẳng hạn `Mk.III/S01` và `Mk.IV/S1`.
- Các mục còn mở được theo dõi theo [S1–S12](PROGRESS.md#s12) và [S13–S16](PROGRESS.md#s16).
