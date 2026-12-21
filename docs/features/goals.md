# Goals · Mục tiêu

[Trạng thái triển khai](../README.md) · [Phạm vi sản phẩm](../../PRODUCT.md)

## Đã triển khai

Đặt trước số buổi tháng sau trong [Lịch tháng](planner.md). Trang chủ có hai danh sách **Đang theo dõi** và **Đã lưu trữ**. Có thể lọc theo ba nhóm tạo sẵn hoặc để mục tiêu chưa phân nhóm khi tạo và sửa. Xem [API và quy tắc thử lại](../architecture/goals-api.md).

- **Thêm mục tiêu** mở hộp thoại, chỉ cần nhập tên. Số buổi và thời hạn nằm riêng với kết quả đo được. Có thể để trống số buổi khi chưa biết nhịp học. Với IELTS, có thể đặt kết quả mong muốn 7 điểm và bổ sung điểm thi thử sau. Số buổi hoàn thành được đếm tự động từ lịch tháng, kể cả khi chưa có chỉ tiêu.
- **Chỉnh sửa** cho phép đổi tên, nhóm, số buổi tháng này, đích, đơn vị và hạn. Xóa hoặc đổi số buổi chỉ tác động đến tháng hiện tại theo giờ Việt Nam. Các tháng khác giữ nguyên.
- **Kết quả** cho phép ghi một số đo mới và xem lịch sử theo thời gian, mới nhất trước. Kết quả ban đầu khi tạo cũng xuất hiện trong lịch sử. Có thể bổ sung đơn vị còn thiếu. Khi đã có cả đơn vị và số đo, đơn vị được khóa để các lần đo vẫn so sánh được.
- **Lưu trữ** cần xác nhận. Mục tiêu vẫn giữ chỉ tiêu và lịch sử. Trong **Đã lưu trữ**, có thể xem lại kết quả và **Khôi phục** để tiếp tục sửa hoặc ghi thêm.

Chưa có xóa vĩnh viễn, sửa số đo cũ, thêm nhóm hay tự sao chép chỉ tiêu sang tháng khác. Có thể xem số buổi trong [Today](today.md) và [Planner](planner.md).

## Đã thống nhất

Chỉ cần tên để bắt đầu. Số buổi mỗi tháng, kết quả hiện tại, đích cần đạt và hạn hoàn thành đều tùy chọn. Tần suất và kết quả độc lập với nhau.

## Cách theo dõi đề xuất

| Cách theo dõi | Ví dụ minh họa | Thông tin hiển thị |
| --- | --- | --- |
| Cả hai | IELTS | Đã học 8/12 buổi tháng này. Điểm thi thử gần nhất 5.5, đích 7.0 |
| Chỉ tần suất | Cầu lông | Đã tập 5/8 buổi tháng này |
| Chỉ kết quả | Chạy bộ | Lần chạy gần nhất 3 km, đích 5 km trong một lần chạy |
| Chưa đặt chỉ tiêu | Dự án drone | Lịch và các buổi đã thực hiện |

Tần suất tính cả buổi cam kết và buổi linh hoạt đã hoàn thành trong tháng. Khi sang tháng mới, bắt đầu đếm lại số buổi và giữ lịch sử tháng trước. Nếu chưa đặt chỉ tiêu, chỉ hiển thị số buổi thực tế.

Người dùng cập nhật kết quả khi có số liệu mới. Kết quả gần nhất được giữ qua các tháng. Có thể đánh dấu hoàn thành buổi tập hoặc buổi học mà không nhập kết quả. Nếu chưa đo, hiển thị “Chưa ghi nhận” thay vì mặc định bằng 0.

## Tình huống nghiệm thu đề xuất

| Tình huống | Kết quả mong đợi |
| --- | --- |
| Hoàn thành 10 buổi IELTS cam kết và 2 buổi linh hoạt, chỉ tiêu 12 buổi | Đạt 12/12 buổi trong tháng. Điểm gần nhất giữ nguyên cho đến khi người dùng cập nhật |
| Chỉ đặt đích chạy 5 km, chưa đặt số buổi | Vẫn xếp lịch và ghi kết quả được, không cảnh báo thiếu buổi |
| Tạo mục tiêu chỉ có tên rồi tải lại trang | Mục tiêu vẫn còn, có thể chọn trong [lịch tháng](planner.md) |
| Nhập tên toàn khoảng trắng | Không tạo mục tiêu, giữ dữ liệu đã nhập để sửa |
| Sang tháng mới sau khi ghi kết quả | Bắt đầu đếm buổi của tháng mới, vẫn thấy kết quả gần nhất |

**Còn mở** khi có Planner, người dùng sẽ đặt chỉ tiêu từng tháng hay có thêm tùy chọn sao chép từ tháng trước?
