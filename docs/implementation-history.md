# Lịch sử triển khai Selftask

Tra theo tên tính năng trong [mục lục](README.md). Đường dẫn mã nguồn tính từ `selftask/`. Mỗi mã commit thuộc repo ghi cùng dòng.

## Đã commit

| Ngày | Repo và commit | Hạng mục | Thay đổi |
| --- | --- | --- | --- |
| 2026-12-21 | `selftask-fe` · `aed4244` | Today | Trang Hôm nay và ghi nhận muộn trong Planner. Đã thử Chromium, kể cả mất phản hồi và hoàn tác. |
| 2026-12-21 | `selftask-be` · `53ecbcc` | Today | PATCH hoàn thành và hoàn tác, kiểm tra ngày, lưu thời điểm trên buổi gốc. Đã thử ghi muộn qua tháng. |
| 2026-12-21 | `selftask-be` · `e453995` | Planner | API lịch và migration 0002. Đã kiểm tra nâng cấp và gửi lại yêu cầu. |
| 2026-12-21 | `selftask-fe` · `3c0ce0f` | Planner | Lịch tháng và phân bổ. Đã thử Chromium gồm dời qua tháng và gỡ buổi. |
| 2026-12-21 | `selftask-fe` · `2ec86f5` | Goals | Form tạo và sửa, hộp thoại kết quả, lưu trữ và khôi phục trong `selftask-fe/app/`. Đã thử Chromium, gồm gửi lại sau mất phản hồi. |
| 2026-12-21 | `selftask-be` · `bcfb5f0` | Goals | [API](architecture/goals-api.md) sửa, lưu trữ, khôi phục và ghi kết quả. Đã thử nâng cấp bằng `0001_archive_goals.sql` trên DB có dữ liệu. |
| 2026-12-21 | `selftask-fe` · `dcb4b66` | Goals | Tạo, lọc và xem mục tiêu ở `selftask-fe/app/goal-board.tsx`. Đã thử trên Chromium với DB riêng, gồm mất phản hồi sau khi lưu. |
| 2026-12-21 | `selftask-be` · `87151a6` | Goals và thiết kế dữ liệu | PostgreSQL 17, Docker Compose, Drizzle, migration 4 bảng và API tạo, đọc mục tiêu. Đã chạy lại migration, kiểm tra [ERD](architecture/database.md) và chạy [SQL thử nghiệm](architecture/database-check.sql) trên PGlite. |
| 2026-12-20 | `selftask-fe` · `c3a4f6b` | Tài liệu frontend | Hướng dẫn đọc tài liệu chung trước khi sửa route, component và nơi gọi API. |
| 2026-12-20 | `selftask-be` · `aec4f0c` | Workspace và tài liệu | Thêm `PRODUCT.md`, `docs/` và `tools/workspace/` cho hai repo. Bốn tính năng đang ở bước thiết kế. |
| 2026-12-20 | `selftask-be` · `8fa62bb` | Kiểm tra backend | Bổ sung hướng dẫn và lệnh `pnpm run check` để chạy Oxlint, TypeScript, unit test và e2e. |
| 2026-12-20 | `selftask-fe` · `1407b18` | Kiểm tra frontend | Bổ sung hướng dẫn và lệnh `pnpm run check` để chạy ESLint, tạo kiểu route và kiểm tra TypeScript. |
| 2026-12-20 | `selftask-fe` · `72e0698` | Trang chủ mẫu | Khởi tạo Next.js App Router. Trang `/` ở `selftask-fe/app/page.tsx` hiển thị nội dung mẫu, chưa gọi API. |
| 2026-12-20 | `selftask-be` · `73be20f` | API mẫu | Khởi tạo NestJS. `GET /` trong `selftask-be/src/app.controller.ts` gọi `selftask-be/src/app.service.ts` và trả HTTP 200 với nội dung `Hello World!`. |

Kiểm tra ngày 20/12/2026 đã xác nhận 32 liên kết nội bộ và 4 mã commit. `make check` chạy thành công trên cả hai repo. Ở thời điểm đó, hai test backend chỉ bao phủ ứng dụng mẫu.

## Chưa commit trong workspace

- **2026-12-21 · Planner · BE** — `selftask-be/src/planner/` trả tên nhóm, cho đặt chỉ tiêu tương lai và tạo nhiều buổi mỗi tuần trong một giao dịch. `selftask-be/test/app.e2e-spec.ts` kiểm tra thử lại, rollback, sửa riêng và chỉ tiêu độc lập. Không có migration mới.
- **2026-12-21 · Insights và Planner · FE** — `selftask-fe/app/insights/`, `app/planner/` và `app/activities.tsx`. Đếm buổi, ngày và cam kết đã đến hạn, xem trước lịch tuần và cảnh báo trùng. `selftask-fe/test/insights.test.mjs` kiểm tra công thức. Khi review đã sửa liên kết về đúng tháng từ báo cáo và trạng thái tải lại lịch.
- **2026-12-21 · Chuẩn bị bản local** — Thêm `make start` tại `selftask-be/tools/workspace/Makefile` và [hướng dẫn](release.md). Đã chạy `make check` (5 unit BE, 21 HTTP, 5 test FE), `make build`, Chromium 320–1340 px trên bản production tách riêng. Đã thử mất phản hồi khi lưu 5 buổi, tự chuyển Today qua 01/01 với đồng hồ giả lập và khôi phục 8 buổi từ bản sao thử. Đã kiểm tra `make start` bằng DB trống trên cổng riêng, sau đó đồng bộ lại dependency BE bằng lockfile và chạy lại check, build. Chưa phát hành.
- **2026-12-21 · Trang chủ · FE** — `selftask-fe/app/goal-board.tsx` và `today-panel.tsx` hiển thị buổi hôm nay và số buổi thực tế trên thẻ. `goal-dialog.tsx` mở form tạo mới, `goal-form.tsx` tách số buổi và kết quả đo. Dùng API cũ. Đã chạy check và build FE, thử Chromium 320–1340 px gồm bàn phím, tạo chỉ với tên, nhập đích khi chưa có số đo, mất phản hồi, đổi tên, đánh dấu, hoàn tác và tải lại lịch sau lỗi. Chưa có nội dung bài học riêng.

## Cách ghi thay đổi tiếp theo

Ghi một dòng cho mỗi thay đổi hành vi. Khi có commit, chuyển dòng đó lên bảng trên và ghi mã theo từng repo. Nếu chưa kiểm thử, ghi rõ phần còn thiếu.

`YYYY-MM-DD | Repo và commit | Tên tính năng | Hành vi thay đổi · lý do · đường dẫn chính · kết quả kiểm tra`
