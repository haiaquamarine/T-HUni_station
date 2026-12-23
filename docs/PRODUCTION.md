# T-HUni Mk.II · Hiệu năng và dựng phim C11–C12

[Trình xem C1–C10](MKII.md) · [Checklist](PROGRESS.md) · [Kiểm thử](TESTING.md) · [Giới hạn](TECHNICAL_LIMITATIONS.md)

![Ảnh Cycles ở khung 331, từ ảnh màu UHD](reference/c12/THUni-4K.webp)

Ảnh trên là bản WebP của khung dựng thật từ mô hình. Mở [bộ dựng thử](reference/c12/proofs.webp) để xem bản xám, vật liệu, khu vực cập bến, cận mặt và phía đuôi. Đây là bản dựng thử trong lúc chờ nghiệm thu phần cứng C11.

## C11 · Chọn mức chi tiết

Trong **Chi tiết mô hình**, thử cùng góc toàn cảnh, khoang, sàn và mặt. Điều khiển **Máy yếu** vẫn hoạt động độc lập. Chọn lại **Đầy đủ · C10** để đối chiếu hình học và chụp ảnh chuẩn.

| Chế độ | Quy tắc |
|---|---|
| Tự động, mặc định | LOD 0–6 từ gần ra xa, ngưỡng sai số ước tính lần lượt 0,08 · 0,12 · 0,19 · 0,27 · 0,38 · 0,52 · 0,68 pixel |
| Đầy đủ · C10 | Khôi phục toàn bộ bản thể gốc của ngoại thất |
| Cân bằng | Ngưỡng cố định 0,30 pixel |
| Tiết kiệm | Ngưỡng 1,05 pixel và giới hạn DPR ở 1 |

[Thuật toán](../src/core/detail.js) quy đổi khoảng cách tới điểm nhìn theo chiều cao bộ đệm và góc nhìn dọc. Tại 1080 px và 37°, sáu ranh giới là 10 m, 100 m, 1 km, 5 km, 20 km và 100 km. Vùng trễ ±12% tránh đổi cấp liên tục. LOD hiển thị là dải khoảng cách. Mỗi bản thể còn được xét theo kích thước chiếu riêng. Khi tua phim, trạng thái được tính lại để cùng khung cho cùng kết quả.

Các ô cạnh 2 km giúp loại nhóm ngoài vùng nhìn trước khi xét từng vật. Ma trận còn thấy được ghi vào hai bộ đệm cho lưới gốc và lưới đơn giản dùng chung vật liệu. Hộp bo, hình trụ, cầu và vành tròn có lưới thay thế. Đèn nhỏ được miễn phép loại theo đường kính. Lượt cập nhật bóng dùng hình học gốc. Biển sân được tạo khi đến gần dưới 6 km, thu hồi ngoài 7 km ở các chế độ tối ưu. Khi phát hoặc tua phim, biển hiện ở khoảng cách tối đa 7 km theo cả hai chiều để giữ hình ảnh nhất quán. Khi rời sàn ở 1,6 km, trình xem giải phóng bản đồ màu và pháp tuyến trên GPU, giữ nguồn trong RAM để gọi lại góc mặt. Chưa dịch gốc tọa độ vì chưa tái hiện được rung ở khoảng cách này.

## C12 · Chạy trên máy cá nhân

Để xem ngay, mở **THUni-Offline.html** trong trình duyệt hỗ trợ WebGL 2. Thử tắt mạng rồi chọn góc mặt, trở về toàn cảnh và phát phim. Tệp đã gói mã, CSS, bản quét và hai bản đồ của khuôn mặt. Để chỉnh cảnh, giải nén gói C12, mở **THUni-MkII.blend** trong Blender 4.3.2, nhấn NumPad 0, chọn khung 331 rồi F12. Tệp mở ở 1920 × 1080. Để dựng UHD, đặt 3840 × 2160 ở 100% hoặc dùng bước `hero` bên dưới. Dùng các mốc trên timeline để nhảy giữa chín cảnh.

### Dựng lại từ mã nguồn

Môi trường đã dùng gồm Linux, Node 24.24.0, Three.js 0.183.2, Vite 7.3.1, Playwright Core 1.58.2, pngjs 7.0.0, Chromium 158, Blender 4.3.2 với Cycles CPU và FFmpeg/FFprobe 7.1.6 có libx264. Cài gói theo [hướng dẫn kiểm thử](TESTING.md). Blender, FFmpeg và FFprobe cần có trong PATH hoặc chỉ định đường dẫn qua `BLENDER`, `FFMPEG`, `FFPROBE`. Có thể đặt `THREADS` để giới hạn số luồng Blender.

```sh
npm ci
npx playwright-core install chromium
npm run offline
npm run test:offline
npm run film:export -- --pilot
npm run film:export
npm run film:render
```

Lệnh xuất đầy đủ tự kiểm tra lại cụm mẫu trước khi xuất toàn tàu. Tất cả đầu ra ghi vào `artifacts/c12/`. Sao lưu trước khi chạy lại vì cùng tên tệp sẽ bị thay thế. Chạy từng phần theo thứ tự dưới đây nếu cần xem kết quả trung gian.

| Lệnh sau khi xuất GLB | Kết quả |
|---|---|
| `npm run film:render -- assemble check` | Tạo BLEND, sao chép riêng sang thư mục tạm rồi mở với cấu hình gốc. Kiểm tra ảnh đóng gói, đơn vị và toàn bộ đường máy |
| `npm run film:render -- proof noise` | Ảnh xám, vật liệu 2 và 8 mẫu, sân, mặt, đuôi và hai cặp ảnh thay hạt ngẫu nhiên |
| `npm run film:render -- hero` | Khung C10 số 330, PNG RGB 16 bit và OpenEXR nhiều lớp half ZIP, 3840 × 2160 |
| `npm run film:render -- clip encode` | 72 PNG thô và MP4 H.264 yuv420p ở 24 hình/giây |
| `npm run film:render -- verify` | Đọc GLB, PNG, EXR, thống kê nhiễu, kiểm tra thứ tự ảnh và giải mã toàn bộ phim bằng FFmpeg |

Ví dụ dựng thử đoạn khác trên Linux sau khi đã sao lưu thư mục khung hình. Dùng chiều rộng chia hết cho 32 để cả hai cạnh 16:9 đều chẵn. Số khung bắt đầu cộng số lượng tối đa là 5.520. Giữ nguyên các tham số khi chạy lại bước mã hóa.

```sh
FIRST_FRAME=2040 FRAME_COUNT=48 CLIP_WIDTH=1280 CLIP_SAMPLES=8 npm run film:render -- clip encode
```

### Đối chiếu nguồn và bản nhập

- [Cụm mẫu](reference/c12/pilot.glb) đặt tâm cục bộ **Tender** ở gốc, bên cạnh **Reference_1m**. Sau nhập, [khối chuẩn](reference/c12/scale.json) đo đúng 1 × 1 × 1 m, con thoi dài 59,56 m.
- [Bản xuất](../scripts/film/prepare.js) luôn tạo cảnh đầy đủ từ mã. Trục +X hướng đuôi, +Y lên trên, +Z về phía khoang có sàn bảo trì. Tọa độ thân là km, **Berth_07** và **Maintenance** dùng mét cục bộ với hệ số 0,001. Gốc **T-HUni_metres** nhân 1.000 đúng một lần. Tính camera trước phép đổi này. Với vectơ cột, nhân theo thứ tự `M_gốc × M_cha × M_lưới × M_bản_thể × p`. Chỉ gộp bản thể cùng lô sau khi áp ma trận riêng vào đỉnh, giữ nguyên tâm xoay của các nhóm động. Tên dự phòng dùng Part và mã đối tượng.
- Blender nhận tọa độ thế giới `(x, −z, y)` theo mét. Kích thước dài × rộng × cao là 25.068,000 × 14.996,095 × 7.478,205 m. [Đo trên đỉnh thực](reference/c12/bounds.json) và [bản nhập](reference/c12/verified.json) khớp dưới 2 cm. Số liệu C10 dùng hộp bao từng bản thể nên rộng và cao hơn vài mét.
- [GLB tĩnh](reference/c12/full.json) có 851.642 tam giác gồm sân và sàn, 24.661 bản thể đã gộp, 88 vật liệu và 19 ảnh nhúng. Sân ở tư thế đầu, động cơ ở mức phát sáng tối đa làm chuẩn. Chuyển động nằm trong `track.json` và BLEND. Mỗi khung Blender bằng số nguồn cộng 1. Chín cảnh trải từ 1 đến 5.520 ở 24 hình/giây, tổng cộng 230 giây. Tiêu cự theo mm bằng `12 / tan(FOV_dọc / 2)` trên cảm biến cao 24 mm. Camera, khoảng lấy nét, phơi sáng, phát xạ động cơ và chuyển động ở sân được ghi theo khung.

| Thành phần | Cách chuyển và phạm vi kiểm chứng |
|---|---|
| UV, vật liệu và màu | 219/219 phần lưới có UV và pháp tuyến. Giữ màu sRGB và bản đồ dữ liệu tuyến tính. Hai bản đồ độ cao được đổi sang pháp tuyến bằng sai phân. Có 11 vật liệu gắn bản đồ pháp tuyến, 2 gắn bản đồ che khuất và 37 có phát sáng |
| Vân nhiều lớp | Nướng ô vân thành brush.png, chiếu theo ba trục chu kỳ 32 m và nối vào đầu vào pháp tuyến của vật liệu thân trong Cycles. BLEND đóng gói 20 ảnh |
| Đèn và nền | Dựng lại đèn chính, bù, viền, đèn sân và sao. Giữ cường độ phát sáng qua KHR_materials_emissive_strength. Bỏ 43 sprite quầng. Màu AgX Medium High Contrast và phản xạ khác trình xem |
| Hiệu ứng | Tắt độ sâu trường ảnh, nhòe chuyển động, lấy mẫu thích ứng và khử nhiễu Cycles. Chưa chuyển toàn bộ hiệu ứng màn hình và logic tương tác sang Blender |

### Ngân sách dựng thử

[Ảnh xám và vật liệu](reference/c12/proof-timings.json) ở 960 × 540 mất 2,56 giây với 2 mẫu và 4,31 giây với 8 mẫu cho bản vật liệu. Ở khung 5080, giữ camera cố định và thay hạt ngẫu nhiên, đo RMS chênh lệch RGB trên vùng giữa 240 × 120 của ảnh 640 × 360. [Kết quả](reference/c12/media.json) giảm từ 31,38 xuống 19,82 trên thang 255. Đây là một vùng thử, chưa đủ để kết luận về mọi cảnh.

Chọn 16 mẫu cho [ảnh UHD](reference/c12/hero-timings.json), mất 98,12 giây. EXR có 17 kênh thuộc Combined, Depth, Normal, Emit, DiffCol và GlossCol. Giữ EXR tuyến tính để hậu kỳ, dùng PNG đã biến đổi màu để xem. [Đoạn thử](reference/c12/clip-timings.json) dùng 4 mẫu ở 960 × 540, khung 5040–5111, tổng 152,61 giây dựng trên CPU. Bản Blender này thiếu OpenImageDenoise. Bộ lọc hqdn3d chỉ áp dụng khi mã hóa MP4. Kiểm tra lại hạt ở vùng tối, chi tiết mặt và vệt chuyển động trước khi tăng độ phân giải hay dựng dài hơn. Có thể tăng `HERO_SAMPLES` sau khi đo lại.

[Xem bản MP4 nhỏ trong kho mã](reference/c12/preview.mp4). Bản này nén ở CRF 23 từ cùng 72 khung gốc. Lệnh dựng mặc định dùng CRF 16.

![Ba khung đầu, giữa và cuối cảnh quỹ đạo](reference/c12/sequence.webp)

### Nguồn và giấy phép

Mô hình, vân sinh bằng mã và đường máy xuất từ nhánh hiện tại. Three.js dùng MIT, xem `node_modules/three/LICENSE`. Vite và pngjs dùng MIT, Playwright Core dùng Apache-2.0. Chromium, Blender và FFmpeg là công cụ cài riêng. Kiểm tra giấy phép của từng bản phân phối khi đóng gói công cụ.

**Infinite, 3D Head Scan by Lee Perry-Smith / Infinite Realities** · [Nguồn](https://www.triplegangers.com/) · [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) · [Ghi công gốc](../public/assets/LeePerrySmith-LICENSE.txt). Bản quét và bản đồ đi kèm được thu phóng, đặt trong mũ và điều chỉnh vật liệu. Giữ ghi công này khi chia sẻ mô hình hoặc hình ảnh có dùng tài sản. Giấy phép của từng thành phần không tự cấp quyền phát hành toàn bộ dự án.
