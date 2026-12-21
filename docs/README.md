# Selftask · Mục lục cho người phát triển và agent

Selftask là ứng dụng cá nhân giúp tự xếp lịch tháng, đánh dấu hoạt động theo ngày và xem lại việc giữ cam kết. Học tập, thể thao và dự án cá nhân dùng chung lịch. Không yêu cầu đăng nhập. Xem [định hướng sản phẩm](../PRODUCT.md) khi cần hiểu phạm vi hoặc lý do.

## Tìm đúng tài liệu

| Việc cần làm | Đọc trước | Trạng thái triển khai |
| --- | --- | --- |
| Tạo và sửa mục tiêu, đặt số buổi, ghi kết quả, lưu trữ và khôi phục | [Goals · Mục tiêu](features/goals.md) · [API](architecture/goals-api.md) | Đã triển khai quản lý mục tiêu. Số buổi thực tế hiển thị trong Planner và Today |
| Phân bổ hoạt động, đổi ngày, cam kết hay linh hoạt | [Planner · Lịch tháng](features/planner.md) | Một phần, xếp từng buổi và xem phân bổ. Chưa có lịch lặp |
| Đánh dấu một hoạt động, bỏ qua, xử lý cuối ngày | [Today · Hôm nay](features/today.md) | Đã triển khai đánh dấu, hoàn tác, tiến độ tháng và ghi nhận muộn |
| Tính tỷ lệ giữ cam kết, đếm buổi và ngày | [Insights · Thống kê](features/insights.md) | Chưa triển khai |
| Tra ERD, khóa, chỉ tiêu theo tháng, ngày địa phương và buổi bù | [Thiết kế cơ sở dữ liệu](architecture/database.md) · [SQL thử nghiệm](architecture/database-check.sql) | Đã chạy 5 bảng trên PostgreSQL. Lịch lặp và buổi bù còn ở thiết kế |
| Tìm thay đổi đã làm, lý do, commit và kiểm chứng | [Lịch sử triển khai](implementation-history.md) | Theo từng thay đổi |
| Tiếp tục phát triển MVP | [Luồng đầu tiên và những quyết định còn mở](first-flow.md) | Đề xuất |

## Điểm vào code hiện tại

- **Backend** xử lý nhóm, mục tiêu, lưu trữ và lịch sử kết quả tại `selftask-be/src/goals/` trong `goals.controller.ts`, `goals.schemas.ts` và `goals.service.ts`. Test HTTP tại `selftask-be/test/app.e2e-spec.ts`.
- **Frontend** ở `selftask-fe/app/`. Từ `page.tsx` xem danh sách và bộ lọc trong `goal-board.tsx`, tạo và sửa trong `goal-form.tsx`, kết quả và xác nhận trong `goal-dialog.tsx`. Xem cách gọi API tại `goals-api.ts` và rewrite tại `selftask-fe/next.config.ts`.
- **Planner và Today** dùng chung API ở `selftask-be/src/planner/`, giao diện ở `selftask-fe/app/planner/`, `selftask-fe/app/today/` và `selftask-fe/app/activities.tsx`.
- **Dữ liệu** dùng Drizzle trong `selftask-be/src/database/` và migration ở `selftask-be/drizzle/`. Từ workspace chạy `make dev` để chuẩn bị PostgreSQL và khởi động hai app. `make db-stop` dừng database và giữ volume.

## Cách dùng và cập nhật

1. Chọn dòng khớp với yêu cầu. Đọc tài liệu đó và mở các file code, test hoặc nơi gọi API liên quan. Chỉ tra lịch sử khi cần bối cảnh, chẳng hạn tìm `Planner` trong lịch sử khi sửa lỗi dời lịch.
2. Dùng code và test để xác minh hành vi hiện tại. Nếu khác yêu cầu đã chốt, ghi rõ chênh lệch. Không biến ví dụ hay đề xuất thành yêu cầu ngầm.
3. Khi hành vi thay đổi, sửa tài liệu tính năng tương ứng. Ghi đường dẫn BE, FE, test, API thật và giới hạn còn lại khi chúng xuất hiện. Chuyển trạng thái trong bảng trên thành **Một phần** hoặc **Đã triển khai** theo những gì đã kiểm chứng.
4. Ghi một mục ngắn trong [lịch sử](implementation-history.md) cho thay đổi có ý nghĩa. Giữ quyết định sản phẩm trong `PRODUCT.md`, chi tiết nghiệp vụ trong từng tính năng, sự kiện đã xảy ra trong lịch sử. Sửa chính tả không cần ghi nhật ký.
