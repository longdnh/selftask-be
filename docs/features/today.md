# Today · Hôm nay

[Trạng thái triển khai](../README.md) · [Phạm vi sản phẩm](../../PRODUCT.md)

## Đã thống nhất

Theo dõi theo ngày. Người dùng tự đánh giá buổi học, buổi tập hoặc buổi làm dự án đã hoàn thành chưa. Không yêu cầu đồng hồ, lộ trình học hay kết quả đo.

## Đã triển khai

Trang chủ `/` hiển thị các buổi trong ngày cùng danh sách mục tiêu. Trên điện thoại, các buổi nằm trước danh sách. Có thể đánh dấu và hoàn tác trực tiếp, cập nhật số buổi trên thẻ mục tiêu. Mỗi buổi hiển thị tên mục tiêu và mức cam kết. Chưa có nội dung bài học riêng. Nếu tải lịch lỗi vẫn xem được mục tiêu và thử lại riêng phần lịch.

Mở `/today` để xem buổi Cam kết và Linh hoạt riêng. Hoàn thành và Hoàn tác chỉ cập nhật một buổi. Mọi buổi hoàn thành đều tăng tiến độ tháng của mục tiêu, chỉ buổi Cam kết mới tính vào số cam kết đã giữ. Không ghi số đo. Ngày trống có liên kết mở Planner. Ngày chỉ có hoạt động linh hoạt không hiện tỷ lệ 0/0.

Máy chủ lấy ngày theo Asia/Ho_Chi_Minh. Web hẹn tải lại lịch lúc chuyển ngày. Sau ngày đã xếp, buổi chưa hoàn thành hiện **Đã lỡ** hoặc **Đã bỏ qua** tương ứng với Cam kết hoặc Linh hoạt. Trong Planner có thể ghi nhận muộn hoặc hoàn tác nếu nhập nhầm. Số buổi tính theo ngày đã xếp, kể cả qua tháng. Không tự dời lịch. Buổi đã xếp vẫn có thể đánh dấu sau khi lưu trữ mục tiêu.

### API và kiểm tra

- Dùng lại [GET /activities](planner.md) cho tháng hiện tại, lọc theo `today` từ máy chủ. Không cần đăng nhập.
- `PATCH /activities/:id/completion` nhận `goalId`, `scheduledOn`, `commitment` của buổi đang xem và `completed` dạng boolean. Trả 200 với buổi đã cập nhật. Khi hoàn tác, `checkedAt` trở về null. Gửi lại cùng trạng thái giữ nguyên thời điểm. 400 cho dữ liệu sai, 404 nếu buổi không tồn tại, 409 nếu lịch đã đổi hoặc ngày chưa tới.
- Backend ở `selftask-be/src/planner/planner.{controller,schemas,service}.ts`. Test tại `selftask-be/src/planner/planner.service.spec.ts` và `selftask-be/test/app.e2e-spec.ts`.
- Frontend dùng `selftask-fe/app/activities.tsx` cho `selftask-fe/app/today-panel.tsx`, `selftask-fe/app/today/today.tsx` và `selftask-fe/app/planner/planner.tsx`. Thử mất phản hồi sau khi lưu, bấm lại rồi tải lại trang để kiểm tra.

## Trải nghiệm mong muốn

Hiển thị các hoạt động của ngày và cho phép đánh dấu từng hoạt động độc lập. Có thể hoàn thành một buổi AWS ngay trên màn hình này mà không cần chọn bài, tạo việc con hoặc nhập ghi chú. Nếu đổi kế hoạch, người dùng tự chọn ngày mới. Ứng dụng không dồn hoạt động bị lỡ sang ngày hôm sau.

## Tình huống nghiệm thu đề xuất

| Tình huống | Kết quả mong đợi |
| --- | --- |
| Đánh dấu cầu lông, chưa đánh dấu IELTS cùng ngày | Chỉ cầu lông hoàn thành. Sau khi tải lại, hai trạng thái vẫn độc lập |
| Lưu thất bại rồi thử lại | Báo lỗi và cho phép thử lại. Hoàn thành một lần, không tạo thêm buổi |
| Ngày trống | Cho phép mở [lịch tháng](planner.md) để thêm hoạt động. Không hiển thị như đã bỏ lỡ cam kết |
| Bỏ qua IELTS linh hoạt | [Thống kê](insights.md) không giảm tỷ lệ giữ cam kết |

Chưa hỗ trợ liên kết buổi học bù với buổi đã lỡ trong [Insights](insights.md).
