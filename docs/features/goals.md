# Goals · Mục tiêu

[Trạng thái triển khai](../README.md) · [Phạm vi sản phẩm](../../PRODUCT.md)

## Đã triển khai

Tạo, xem và lọc theo nhóm ở trang chủ. Có thể đặt chỉ tiêu tháng hiện tại, kết quả ban đầu, đích, đơn vị và hạn khi tạo. Xem [API và quy tắc thử lại](../architecture/goals-api.md). Ba nhóm ban đầu được tạo sẵn, có thể để mục tiêu chưa phân nhóm. Chưa có sửa, xóa, thêm nhóm, cập nhật kết quả sau khi tạo hoặc đếm buổi từ Planner.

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

**Cần làm rõ** khi đổi chỉ tiêu giữa tháng, có áp dụng cho các tháng sau hay chỉ tháng đang xem?
