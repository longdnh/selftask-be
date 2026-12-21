# Luồng đầu tiên của Selftask

[Mục lục](README.md) · Đề xuất thứ tự phát triển. Bước 1 đã chạy được trên web và API. Các bước liên quan đến hoạt động chưa triển khai.

## Trải nghiệm cần kiểm chứng

Một người dùng mới có thể tạo mục tiêu, xếp lịch cho hôm nay, đánh dấu hoàn thành và xem lại kết quả sau khi tải lại trang.

1. Tạo hai [mục tiêu](features/goals.md) chỉ với tên “Cầu lông” và “IELTS”.
2. Trong [lịch tháng](features/planner.md), chọn hôm nay. Xếp cầu lông là Cam kết và IELTS là Linh hoạt.
3. Mở [Hôm nay](features/today.md) và đánh dấu đã chơi cầu lông. Tải lại trang. Cầu lông vẫn hoàn thành, IELTS vẫn chưa đánh dấu.
4. Hoàn thành thêm IELTS. [Thống kê](features/insights.md) ghi nhận hai buổi trong một ngày. Cam kết duy nhất là cầu lông. Buổi IELTS không làm thay đổi điểm thi.
5. Thử khi lưu thất bại. Giao diện cần cho biết thay đổi chưa được lưu và cho phép thử lại mà không nhân đôi hoạt động.

## Bước kỹ thuật tiếp theo

Đã có [bản thiết kế dữ liệu và ERD](architecture/database.md). Bước tiếp theo là duyệt các quy tắc ngày, chỉ tiêu tháng và buổi bù, rồi thiết kế thao tác xếp lịch cho một mục tiêu đã lưu. Xem [API Goals hiện tại](architecture/goals-api.md). Ba khái niệm có vai trò khác nhau.

| Khái niệm | Dữ liệu cần phân biệt | Lý do |
| --- | --- | --- |
| Mục tiêu | Tên, chỉ tiêu tần suất, đích kết quả và hạn tùy chọn | Một mục tiêu có thể dùng qua nhiều tháng |
| Hoạt động | Mục tiêu, ngày, mức cam kết, trạng thái thực hiện | Cùng một ngày có thể có nhiều hoạt động độc lập |
| Kết quả đo được | Mục tiêu, giá trị, đơn vị, thời điểm ghi nhận | Điểm thi hoặc quãng đường thay đổi độc lập với số buổi |

Hai migration Goals đã chạy trên PostgreSQL. Bản SQL thử nghiệm 5 bảng chỉ dùng bảng tạm và độc lập với migration.

## Thứ tự đề xuất

1. Đã kiểm tra tạo, sửa, ghi kết quả, lưu trữ, khôi phục mục tiêu qua API và giao diện, gồm cả tên rỗng, lỗi lưu và tải lại trang.
2. Bổ sung xếp một hoạt động theo ngày và cập nhật trạng thái. Kiểm tra hai hoạt động cùng ngày và việc gửi lại yêu cầu.
3. Thêm thống kê cơ bản theo các ví dụ nghiệm thu. Sau đó mở rộng lịch lặp lại và cảnh báo phân bổ.

Việc tích hợp đăng nhập, tự động xếp lịch và soạn lộ trình học nằm ngoài luồng này.
