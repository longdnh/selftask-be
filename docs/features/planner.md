# Planner · Lịch tháng

[Trạng thái triển khai](../README.md) · [Phạm vi sản phẩm](../../PRODUCT.md)

## Đã triển khai

Tại `/planner`, chọn ngày từ hôm nay, mục tiêu đang theo dõi và mức Cam kết hoặc Linh hoạt. Mặc định là Cam kết. Mỗi buổi độc lập, kể cả nhiều buổi cùng mục tiêu và ngày. Sửa để đổi ngày, mục tiêu, mức cam kết hoặc xác nhận gỡ. Trước khi lưu, xem phân bổ dự kiến cho cả mục tiêu và tháng bị ảnh hưởng. Hủy giữ nguyên lịch. Chỉ tiêu lấy riêng từng tháng. Bảng phân bổ đếm số buổi đã xếp, hiển thị riêng số buổi đã hoàn thành.

Ngày tính theo Asia/Ho_Chi_Minh. Buổi đã qua hoặc hoàn thành bị khóa sửa lịch. Xem [Today](today.md) để ghi nhận muộn và hoàn tác. Lưu trữ mục tiêu giữ các buổi cũ. Buổi tương lai của mục tiêu đã lưu trữ có thể gỡ hoặc chuyển sang mục tiêu đang theo dõi. Chưa có lịch lặp hoặc buổi bù.

### API nội bộ

Web gọi qua tiền tố `/api`, không yêu cầu đăng nhập.

| NestJS | Dữ liệu và phản hồi |
| --- | --- |
| `GET /activities?month=2027-02` | 200 trả `{today, month, goals, activities}`. Bỏ month lấy tháng hiện tại. Mỗi mục tiêu có id, name, archived và targetSessions. |
| `POST /activities` | Gửi id và goalId dạng UUID, scheduledOn dạng YYYY-MM-DD, commitment là committed hoặc flexible. Trả 201 với dữ liệu trên và checkedAt ban đầu null. Thử lại cùng ID và dữ liệu tránh tạo trùng. |
| `PUT /activities/:id` | Gửi đủ goalId, scheduledOn, commitment. Trả 200 với buổi sau thay đổi. |
| `DELETE /activities/:id` | Gỡ một buổi còn được phép sửa. Trả 200 với id. |

400 cho dữ liệu sai định dạng, 404 khi thiếu buổi hoặc mục tiêu, 409 khi trùng ID khác dữ liệu, chọn mục tiêu đã lưu trữ, ngày đã qua hoặc buổi đã hoàn thành.

Code ở `selftask-be/src/planner/`, `selftask-be/src/database/schema.ts`, `selftask-fe/app/planner/` và `selftask-fe/next.config.ts`. Test tại `selftask-be/src/planner/planner.service.spec.ts` và `selftask-be/test/app.e2e-spec.ts`.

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
