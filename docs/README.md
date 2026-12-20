# Selftask · Mục lục cho người phát triển và agent

Selftask là ứng dụng cá nhân giúp tự xếp lịch tháng, đánh dấu hoạt động theo ngày và xem lại việc giữ cam kết. Học tập, thể thao và dự án cá nhân dùng chung lịch. Không yêu cầu đăng nhập. Xem [định hướng sản phẩm](../PRODUCT.md) khi cần hiểu phạm vi hoặc lý do.

## Tìm đúng tài liệu

| Việc cần làm | Đọc trước | Trạng thái triển khai |
| --- | --- | --- |
| Tạo mục tiêu, đặt số buổi, ghi kết quả | [Goals · Mục tiêu](features/goals.md) | Chưa triển khai |
| Phân bổ hoạt động, đổi ngày, cam kết hay linh hoạt | [Planner · Lịch tháng](features/planner.md) | Chưa triển khai |
| Đánh dấu một hoạt động, bỏ qua, xử lý cuối ngày | [Today · Hôm nay](features/today.md) | Chưa triển khai |
| Tính tỷ lệ giữ cam kết, đếm buổi và ngày | [Insights · Thống kê](features/insights.md) | Chưa triển khai |
| Tìm thay đổi đã làm, lý do, commit và kiểm chứng | [Lịch sử triển khai](implementation-history.md) | Theo từng thay đổi |
| Tiếp tục phát triển MVP | [Luồng đầu tiên và những quyết định còn mở](first-flow.md) | Đề xuất |

## Điểm vào code hiện tại

Đường dẫn dưới đây tính từ thư mục chứa hai repo. Backend và frontend còn ở mức ứng dụng mẫu.

- **API** đi từ `selftask-be/src/main.ts` qua `src/app.module.ts` đến `src/app.controller.ts` và `src/app.service.ts` trong repo backend. `GET /` trả về `Hello World!`. Xem `selftask-be/test/app.e2e-spec.ts` để kiểm tra hành vi HTTP.
- **Web** có trang mẫu `selftask-fe/app/page.tsx`, layout ở `selftask-fe/app/layout.tsx` và CSS ở `selftask-fe/app/globals.css`. Chưa có lời gọi API nghiệp vụ hay bộ test UI.
- **Dữ liệu** chưa có schema, migration hoặc cơ chế lưu mục tiêu. Các khái niệm trong tài liệu tính năng chưa phải tên bảng hay endpoint.

## Cách dùng và cập nhật

1. Chọn dòng khớp với yêu cầu. Đọc tài liệu đó và mở các file code, test hoặc nơi gọi API liên quan. Chỉ tra lịch sử khi cần bối cảnh, chẳng hạn tìm `Planner` trong lịch sử khi sửa lỗi dời lịch.
2. Dùng code và test để xác minh hành vi hiện tại. Nếu khác yêu cầu đã chốt, ghi rõ chênh lệch. Không biến ví dụ hay đề xuất thành yêu cầu ngầm.
3. Khi hành vi thay đổi, sửa tài liệu tính năng tương ứng. Ghi đường dẫn BE, FE, test, API thật và giới hạn còn lại khi chúng xuất hiện. Chuyển trạng thái trong bảng trên thành **Một phần** hoặc **Đã triển khai** theo những gì đã kiểm chứng.
4. Ghi một mục ngắn trong [lịch sử](implementation-history.md) cho thay đổi có ý nghĩa. Giữ quyết định sản phẩm trong `PRODUCT.md`, chi tiết nghiệp vụ trong từng tính năng, sự kiện đã xảy ra trong lịch sử. Sửa chính tả không cần ghi nhật ký.
