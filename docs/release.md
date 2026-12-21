# Selftask · Bản local đầu tiên

[Mục lục](README.md) · [Luồng nghiệm thu](first-flow.md)

Mục tiêu là chốt bản chạy trên máy cá nhân ngày 31/12/2026 để dùng từ 01/01/2027. Giờ lịch là Asia/Ho_Chi_Minh. Web và API chỉ lắng nghe trên 127.0.0.1. Không cần đăng nhập. Chưa có lịch tự triển khai.

## Chuẩn bị trước 31/12

1. Mở [Mục tiêu](http://127.0.0.1:3000/) và nhập những mục tiêu đã quyết định theo đuổi.
2. Mở [tháng 1](http://127.0.0.1:3000/planner?month=2027-01). Trong Phân bổ, đặt chỉ tiêu riêng cho tháng 1 nếu muốn. Trên trang Mục tiêu, số buổi tháng này vẫn là chỉ tiêu tháng 12.
3. Chọn một ngày, mục tiêu và mức cam kết. Với lịch cố định, chọn lặp hằng tuần và kiểm tra các ngày trước khi lưu. Ví dụ để xếp cầu lông thứ Ba và thứ Năm, bắt đầu hai lượt vào 05/01 và 07/01. Các lịch và mục tiêu ví dụ không được tạo sẵn.
4. Xem lại các cảnh báo thiếu buổi và trùng ngày. Dời hoặc gỡ từng buổi nếu cần. Chỉ tiêu và lịch lặp không tự sao chép sang tháng 2.

## Chạy bản production local

Từ thư mục chứa cả hai repo. Môi trường đã thử dùng Node 26.15, pnpm 12.30 và Docker Compose. Khi clone mới, làm theo [thiết lập workspace](../README.md) và chạy `make install`. Nếu đang chạy bản dev, dừng hai app bằng Ctrl+C trước khi chạy bản production trên cùng cổng. Giữ nguyên volume PostgreSQL và file môi trường.

Trước khi nâng cấp, sao lưu theo [hướng dẫn backend](../README.md#sao-lưu-và-kiểm-tra-khôi-phục). Ghi lại mã commit từng repo của bản đã chọn. Kiểm tra và build lại khi mã nguồn thay đổi.

```sh
make check
make build
make start
```

`make start` chạy database và migration, sau đó API cổng 3001 và web cổng 3000 từ bản đã build. Dùng lại lệnh này khi mở máy. Ctrl+C dừng hai app. `make db-stop` dừng database và giữ volume. Nếu cần quay lại phiên bản trước, dùng đúng cặp phiên bản đã lưu và build lại. Đợt Insights không đổi schema.

## Kiểm tra 31/12 và 01/01

- Mở lịch tháng 1 và tải lại. Kiểm tra chỉ tiêu, ngày và mức cam kết. Xem tháng 12 để xác nhận hai tháng độc lập.
- Mở [Hôm nay](http://127.0.0.1:3000/today) ngày 01/01. Khi hoàn thành một buổi, đánh dấu và tải lại. Kiểm tra số buổi tháng. Có thể hoàn tác nếu bấm nhầm.
- [Thống kê](http://127.0.0.1:3000/insights) tháng 1 cộng buổi và ngày ngay. Tỷ lệ cam kết của ngày 01/01 được chốt từ 02/01. Nếu quên đánh dấu buổi đã thực hiện 31/12, ghi nhận muộn tại lịch tháng 12.
- Khi gặp lỗi, ghi màn hình, ngày đang xem, thao tác, kết quả mong đợi và kết quả thực tế. Không đưa mật khẩu hay nội dung file môi trường vào báo lỗi.

## Kiểm chứng trước phát hành

Đã thử `make start` với database trống và cổng riêng trên bản sao workspace. Đã thử bản production trên PostgreSQL riêng, bằng Chromium, gồm luồng bốn màn hình, mất phản hồi, gửi lại lịch lặp, chuyển tháng, chuyển năm với đồng hồ ứng dụng và trình duyệt giả lập, sao lưu và phục hồi dữ liệu thử. Kiểm tra tự động trong repo chạy bằng `make check`. Kịch bản Chromium chạy riêng. Chưa thử qua thời điểm giao năm thật hoặc bật tự khởi động cùng máy.
