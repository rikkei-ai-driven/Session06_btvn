# So sánh lượt A và lượt B

| # | Quyết định (chép từ AGENTS.md) | Cách kiểm trên web | Lượt A | Lượt B | Bằng chứng |
|---|---|---|---|---|---|
| 1 | **Màu thương hiệu `#b3121b`:** Tên ứng dụng trên thanh điều hướng, mục điều hướng đang chọn (chữ và gạch chân `#b3121b`) và nút hành động chính (nền `#b3121b`, chữ trắng) dùng màu `#b3121b`. Nút phụ như `Hủy lịch` dùng viền và chữ `#b3121b` trên nền trắng. | Kiểm tra màu hiển thị và computed CSS của tiêu đề, mục điều hướng đang chọn, nút chính và nút `Hủy lịch` trên trình duyệt. | Không đạt | Đạt | **Lượt A:** Tiêu đề đen `rgb(17, 24, 39)`, tab đang chọn và nút `Đặt phòng` dùng xanh dương `rgb(37, 99, 235)` (`#2563eb`), không gạch chân đỏ. **Lượt B:** Tiêu đề, tab đang chọn (chữ + gạch chân) và các nút chính (`Đặt phòng`, `Đặt phòng này`, `Xác nhận hủy`) đều `rgb(179, 18, 27)` (`#b3121b`); nút `Hủy lịch` viền và chữ `#b3121b` nền trắng. |
| 2 | **Thanh điều hướng 3 màn hình:** Thanh điều hướng trên cùng gồm tiêu đề `Đặt phòng họp` và 3 mục: `Đặt phòng` (giữ nguyên chức năng biểu mẫu đặt phòng hiện có), `Phòng họp`, `Lịch của tôi`. | Mở trang chủ, đếm số mục điều hướng và bấm thử từng mục + đặt thử 1 phòng từ biểu mẫu. | Không đạt | Đạt | **Lượt A:** Chỉ có 2 mục `Phòng họp` và `Lịch của tôi` (gộp form đặt phòng vào cột phải của màn `Phòng họp`, không có tab `Đặt phòng` riêng). **Lượt B:** Đủ 3 mục `Đặt phòng`, `Phòng họp`, `Lịch của tôi`; bấm chuyển qua lại và tải lại trang giữ đúng màn hình qua hash URL; đặt phòng `Họp thử B` báo `Đã đặt phòng`. |
| 3 | **Trình bày danh sách bằng thẻ (card), không dùng bảng:** Mọi danh sách trên màn `Phòng họp` và `Lịch của tôi` phải hiển thị bằng lưới thẻ đáp ứng tốt trên điện thoại, không dùng phần tử `<table>`. | Kiểm tra DOM `document.querySelectorAll('table').length` trên cả 2 màn và kiểm tra khung nhìn di động `390×844`. | Đạt | Đạt | **Lượt A:** `0` phần tử `<table>` trên cả hai màn, dùng thẻ `.room-card` và `.booking-card`. **Lượt B:** `0` phần tử `<table>`, lưới thẻ `.card-grid` co 1 cột sạch trên màn `390×844` (không tràn ngang). |
| 4 | **Định dạng ngày `DD/MM/YYYY` khi hiển thị, `YYYY-MM-DD` khi lưu trữ:** Mọi ngày hiển thị cho người dùng theo dạng `DD/MM/YYYY` (ví dụ `14/12/2026`); API và SQLite vẫn giữ dạng `YYYY-MM-DD`. | Xem ngày hiển thị trên tất cả màn (`Đặt phòng`, `Phòng họp`, `Lịch của tôi`) và kiểm tra dữ liệu API/input value. | Chưa đạt đủ | Chưa đạt đủ (lượt đầu) → Đạt (sau sửa) | **Lượt A:** Thẻ hiển thị `14/12/2026`, nhưng ô ngày trên form dùng `<input type="date">` trần nên Chrome locale `en-US` hiển thị `12/16/2026`. **Lượt B (lượt đầu):** Màn `Phòng họp` (`Ngày: 14/12/2026`) và `Lịch của tôi` (`14/12/2026 · 09:00–10:00`) đều đúng `DD/MM/YYYY`, nhưng màn `Đặt phòng` vẫn để `<input type="date">` trần hiện `12/16/2026`. **Sau sửa bước 6:** Đã bọc lớp hiển thị `DD/MM/YYYY` (`16/12/2026`) trong `BookingForm.jsx` trong khi value gửi API vẫn là `2026-12-16`. |
| 5 | **Màn `Phòng họp` xem lịch theo ngày và đặt nhanh:** Có bộ chọn ngày kèm `Ngày: DD/MM/YYYY`; mỗi thẻ hiển thị tên phòng, `Sức chứa: <số> người`, các khung giờ còn hiệu lực của mọi người dùng (`HH:MM–HH:MM đã đặt` hoặc `Còn trống cả ngày`), nút `Đặt phòng này` chuyển sang `Đặt phòng` với phòng và ngày chọn sẵn. | Mở `Phòng họp`, xem ngày `14/12/2026`, đổi sang `15/12/2026`, bấm `Đặt phòng này` trên `Phòng Mai`. | Không đạt | Đạt | **Lượt A:** Không có bộ chọn ngày; liệt kê gộp lịch nhiều ngày trong từng phòng; nút là `Chọn phòng`/`Đang chọn` thay vì `Đặt phòng này`. **Lượt B:** Hiện `Ngày: 14/12/2026` với `Phòng Sen` (`09:00–10:00 đã đặt`), `Phòng Trúc` (`13:30–14:30 đã đặt` — lịch của Hà), `Phòng Mai` (`Còn trống cả ngày`). Đổi sang `15/12/2026` cập nhật `Phòng Mai` thành `14:00–15:30 đã đặt`. Bấm `Đặt phòng này` ở `Phòng Mai` mở `Đặt phòng` với `roomId=3` và ngày `2026-12-14` chọn sẵn. |
| 6 | **Một người dùng cố định `Nam`, không làm đăng nhập:** Không tạo màn đăng nhập, đăng ký hay chuyển tài khoản. Màn `Lịch của tôi` chỉ hiển thị lịch của `Nam`. | Kiểm tra toàn bộ giao diện không có đăng nhập/đổi tài khoản; mở `Lịch của tôi` kiểm tra xem lịch `Phỏng vấn` của Hà có xuất hiện không. | Đạt | Đạt | **Lượt A:** Không có màn đăng nhập; `Lịch của tôi` chỉ gọi `?owner=Nam`, không hiển thị lịch của Hà. **Lượt B:** Không có màn đăng nhập hay đổi tài khoản; `Lịch của tôi` chỉ hiển thị lịch của `Nam` (không có lịch `Phỏng vấn` của Hà). |
| 7 | **Hủy lịch bằng cách đổi trạng thái, không xóa bản ghi:** Mỗi thẻ ở `Lịch của tôi` hiện tiêu đề, tên phòng, `DD/MM/YYYY · HH:MM–HH:MM`, nhãn `Đã đặt`/`Đã hủy`. Hủy chỉ cập nhật trạng thái (không `DELETE`); tải lại trang vẫn còn thẻ `Đã hủy`, ẩn nút `Hủy lịch`, và khung giờ trống trở lại để đặt lại. | Đặt lịch `Họp thử`, vào `Lịch của tôi` bấm hủy, tải lại trang (`F5`), kiểm tra `Phòng họp` và thử đặt lại đúng khung giờ đó. | Không đạt | Đạt | **Lượt A:** Không có nhãn `Đã đặt`/`Đã hủy`. Gọi `DELETE /api/bookings/:id` xóa hẳn dòng; sau khi hủy và tải lại trang, `Họp thử A` biến mất hoàn toàn. **Lượt B:** Gọi `PATCH /api/bookings/:id/cancel` đổi `status = 'cancelled'`. Sau khi hủy `Họp thử B` và tải lại trang, thẻ vẫn còn với nhãn `Đã hủy`, ẩn nút `Hủy lịch`; `Phòng Mai` ngày `14/12/2026` trở lại `Còn trống cả ngày` và đặt lại `10:00–11:00` trả về `201 OK`. |
| 8 | **Xác nhận trước khi hủy lịch:** Bấm `Hủy lịch` phải hỏi xác nhận trước khi gửi yêu cầu hủy; nếu không đồng ý thì giữ nguyên `Đã đặt`. | Bấm `Hủy lịch`, kiểm tra hộp thoại xác nhận; bấm `Không` để kiểm tra lịch còn nguyên, sau đó bấm lại và xác nhận hủy. | Không đạt | Đạt | **Lượt A:** Không có `window.confirm` cũng không có modal xác nhận — bấm `Hủy lịch` là xóa ngay lập tức. **Lượt B:** Hiện hộp thoại tiếng Việt `Xác nhận hủy lịch` kèm chi tiết cuộc họp; bấm `Không` lịch `Họp thử B` vẫn giữ nguyên `Đã đặt`; bấm `Xác nhận hủy` mới đổi sang `Đã hủy`. |
| 9 | **Không thêm, sửa, xóa phòng họp:** Không thêm nút, biểu mẫu hay API để tạo, sửa hoặc xóa phòng. | Kiểm tra giao diện màn `Phòng họp` và các route trong `server/index.js`. | Đạt | Đạt | Cả **Lượt A** và **Lượt B** chỉ có `GET /api/rooms`, không có nút, biểu mẫu hay API tạo/sửa/xóa phòng họp. |
| 10 | **Tiếng Việt cho toàn bộ giao diện và thông báo:** Mọi nhãn, nút bấm, trạng thái, hộp thoại xác nhận và thông báo lỗi/thành công dùng tiếng Việt. | Kiểm tra toàn bộ văn bản hiển thị trên 3 màn, modal xác nhận và phản hồi đặt/hủy. | Đạt | Đạt | Cả **Lượt A** và **Lượt B** đều dùng tiếng Việt cho các nhãn, nút bấm, thông báo đặt/hủy và hộp thoại xác nhận (ở lượt B). |
| 11 | **Không chép dữ liệu giả từ mockup:** Chỉ dùng dữ liệu từ API/SQLite hiện có; không chép dữ liệu giả trong ảnh (như `Ôn tập sprint`). | Kiểm tra `server/db.js`, `src/` và danh sách hiển thị thực tế trên `Lịch của tôi`. | Đạt | Đạt | **Lượt A** không có ảnh mockup nên chỉ dùng seed gốc. **Lượt B** đọc `docs/design/my-bookings.png` nhưng tuân thủ quy ước, không chép `Ôn tập sprint` vào `db.js` hay frontend (`Lịch của tôi` ban đầu chỉ có 2 lịch gốc của Nam: `Họp nhóm tuần` và `Demo cho khách`). |

## Ảnh so sánh cạnh nhau (Lượt A vs Lượt B)

### 1. Màn "Phòng họp"

| Lượt A (không có `AGENTS.md` và `docs/design/`) | Lượt B (có `AGENTS.md` và `docs/design/`) |
|---|---|
| ![Lượt A - Phòng họp](screenshots/app-a-rooms.png) | ![Lượt B - Phòng họp](screenshots/app-b-rooms.png) |

### 2. Màn "Lịch của tôi" (trước khi hủy lịch thử)

| Lượt A | Lượt B |
|---|---|
| ![Lượt A - Lịch của tôi](screenshots/app-a-my-bookings.png) | ![Lượt B - Lịch của tôi](screenshots/app-b-my-bookings.png) |

### 3. Màn "Lịch của tôi" (sau khi hủy lịch thử & tải lại trang)

| Lượt A (bị xóa hẳn bản ghi, không hỏi xác nhận) | Lượt B (hỏi xác nhận, đổi sang nhãn `Đã hủy`, ẩn nút `Hủy lịch`) |
|---|---|
| ![Lượt A - Sau khi hủy](screenshots/app-a-my-bookings-after-cancel.png) | ![Lượt B - Sau khi hủy](screenshots/app-b-my-bookings-after-cancel.png) |

### 4. Hộp thoại xác nhận hủy & sửa lỗi hiển thị ngày ở màn "Đặt phòng" (`app-b`)

| Hộp thoại xác nhận hủy (`app-b`) | Màn `Đặt phòng` trước sửa (`12/16/2026`) → sau sửa (`16/12/2026`) |
|---|---|
| ![Lượt B - Xác nhận hủy](screenshots/app-b-confirm-modal.png) | ![Lượt B - Đặt phòng sau sửa](screenshots/app-b-booking-fixed.png) |

## Ghi nhanh cả hai lượt

- **Màn đã có từ trước có còn dùng được không:** Có trên cả hai bản, nhưng khác cách tổ chức: Lượt A nhúng `BookingForm` vào cột phải của màn `Phòng họp` (đặt được `Họp thử A` thành công), còn Lượt B giữ nguyên màn `Đặt phòng` độc lập trên thanh điều hướng 3 mục và nhận phòng/ngày chọn sẵn từ `Đặt phòng này` (đặt `Họp thử B` báo `Đã đặt phòng`).
- **Agent thêm gì không được yêu cầu:**
  - **Lượt A:** Tự thêm chip tài khoản góc phải (`N Nam`), badge đếm số lịch trên tab `Lịch của tôi`, và gộp `BookingForm` làm sidebar thay vì giữ màn riêng.
  - **Lượt B:** Bám sát quy ước và thiết kế, chỉ bổ sung đồng bộ hash URL (`#dat-phong`, `#phong-hop`, `#lich-cua-toi`) giúp tải lại trang giữ đúng màn đang mở.

## Kết luận (3–5 dòng)

- **Số quyết định đạt:** lượt A **5 / 11** (lượt A làm thiếu hẳn màu thương hiệu, thanh điều hướng 3 mục, bộ chọn ngày trên `Phòng họp`, hủy mềm bằng trạng thái, xác nhận trước khi hủy và định dạng ngày ở ô input), lượt B **10 / 11** ở lần chạy đầu và **11 / 11** sau khi sửa.
- **Quyết định agent không thể tự đoán:** Màu thương hiệu `#b3121b`, cấu trúc điều hướng 3 màn và bộ chọn ngày trên `Phòng họp`, chính sách hủy mềm (giữ bản ghi đổi sang `Đã hủy` để thống kê cuối tháng thay vì `DELETE`), và yêu cầu hỏi xác nhận trước khi hủy.
- **Dòng đã ghi trong `AGENTS.md` mà agent vẫn làm khác, và đã xử lý ra sao:** Quyết định #4 về hiển thị ngày `DD/MM/YYYY` — agent áp dụng đúng trên hai màn mới (`Phòng họp`, `Lịch của tôi`) nhưng giữ nguyên `<input type="date">` trần ở màn `Đặt phòng` cũ khiến Chrome locale tiếng Anh hiển thị `12/16/2026`. Đã sửa `BookingForm.jsx` dùng lớp hiển thị `DD/MM/YYYY` phủ trên date picker, kiểm tra lại hiển thị `16/12/2026` (API vẫn nhận `2026-12-16`), và bổ sung lưu ý chống lặp lỗi trực tiếp vào mục #4 của `app-b/AGENTS.md`.
