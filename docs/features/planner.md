# Planner · Lịch tháng

[Trạng thái triển khai](../README.md) · [Phạm vi sản phẩm](../../PRODUCT.md)

## Đã thống nhất

Người dùng tự phân bổ mục tiêu trong tháng và tự điều chỉnh. Ứng dụng phân tích ảnh hưởng, không tự dời hoạt động. Ưu tiên một mục tiêu cần tập trung sâu mỗi ngày.

## Cách xếp lịch đề xuất

Chọn một ngày, một mục tiêu và mức cam kết. Có thể để trống ngày nghỉ, xếp hoạt động lặp lại hoặc thêm một buổi phát sinh. Trước khi lưu thay đổi, hiển thị số buổi cam kết và linh hoạt của từng mục tiêu bị ảnh hưởng. Chỉ cảnh báo thiếu buổi nếu người dùng đã đặt số buổi mong muốn.

Gắn mức cam kết cho từng hoạt động để một ngày có thể vừa chơi thể thao vừa học nhẹ. Người dùng có thể cam kết một buổi học nhẹ hoặc để buổi đó linh hoạt. Ứng dụng không tự đổi mức cam kết vì có lịch thể thao.

| Ví dụ trong tháng | Mục tiêu | Mức cam kết |
| --- | --- | --- |
| Thứ Hai | AWS | Cam kết |
| Thứ Ba | Cầu lông | Cam kết |
| Thứ Ba | IELTS | Linh hoạt |
| Thứ Bảy | Dự án drone | Cam kết |
| Chủ nhật | Chạy bộ | Linh hoạt |

## Tình huống nghiệm thu đề xuất

| Tình huống | Kết quả mong đợi |
| --- | --- |
| Tự dời một buổi AWS trước hạn sang ngày trống cùng tháng | Tổng số buổi AWS đã xếp trong tháng giữ nguyên |
| Chuyển một buổi cam kết từ AWS sang IELTS | Xem trước AWS giảm một buổi và IELTS tăng một buổi. Hủy thay đổi thì giữ lịch cũ |
| Xếp cầu lông và IELTS cùng ngày | [Hôm nay](today.md) hiện hai hoạt động riêng, mỗi hoạt động giữ mức cam kết đã chọn |
| Thêm một buổi chạy phát sinh | Các hoạt động khác giữ nguyên lịch và mức cam kết |

**Cần làm rõ** khi đổi một buổi lặp lại, người dùng muốn sửa riêng lần đó hay cả các lần sau? Cách lưu lịch sử buổi đã quá hạn cũng còn mở.
