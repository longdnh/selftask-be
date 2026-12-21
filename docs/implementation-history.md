# Lịch sử triển khai Selftask

Tra theo tên tính năng trong [mục lục](README.md). Đường dẫn mã nguồn tính từ `selftask/`. Mỗi mã commit thuộc repo ghi cùng dòng.

## Đã commit

| Ngày | Repo và commit | Hạng mục | Thay đổi |
| --- | --- | --- | --- |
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

- **2026-12-21 · Planner · BE** — [Lịch tháng](features/planner.md) tại `selftask-be/src/planner/`, migration `selftask-be/drizzle/0002_planner.sql`. Test mốc nửa đêm ở `planner.service.spec.ts`, HTTP tại `selftask-be/test/app.e2e-spec.ts`. Đã chạy `make db`, `make check` và `make build`. Đã thử nâng cấp từ DB có mục tiêu và chạy migration hai lần.
- **2026-12-21 · Planner · FE** — `selftask-fe/app/planner/` cho xếp, sửa, gỡ và xem phân bổ. Đã thử trên Chromium với PostgreSQL riêng, gồm gửi lại sau mất phản hồi, hai buổi cùng ngày, hủy sửa, chuyển tháng, gỡ buổi, tải lại và kiểm tra chiều rộng 320–1340 px. Kịch bản UI chạy tạm. Chưa có lịch lặp hoặc đánh dấu hoàn thành.

## Cách ghi thay đổi tiếp theo

Ghi một dòng cho mỗi thay đổi hành vi. Khi có commit, chuyển dòng đó lên bảng trên và ghi mã theo từng repo. Nếu chưa kiểm thử, ghi rõ phần còn thiếu.

`YYYY-MM-DD | Repo và commit | Tên tính năng | Hành vi thay đổi · lý do · đường dẫn chính · kết quả kiểm tra`
