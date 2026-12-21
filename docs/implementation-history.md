# Lịch sử triển khai Selftask

Tra theo tên tính năng trong [mục lục](README.md). Đường dẫn mã nguồn tính từ `selftask/`. Mỗi mã commit thuộc repo ghi cùng dòng.

## Đã commit

| Ngày | Repo và commit | Hạng mục | Thay đổi |
| --- | --- | --- | --- |
| 2026-12-20 | `selftask-fe` · `c3a4f6b` | Tài liệu frontend | Hướng dẫn đọc tài liệu chung trước khi sửa route, component và nơi gọi API. |
| 2026-12-20 | `selftask-be` · `aec4f0c` | Workspace và tài liệu | Thêm `PRODUCT.md`, `docs/` và `tools/workspace/` cho hai repo. Bốn tính năng đang ở bước thiết kế. |
| 2026-12-20 | `selftask-be` · `8fa62bb` | Kiểm tra backend | Bổ sung hướng dẫn và lệnh `pnpm run check` để chạy Oxlint, TypeScript, unit test và e2e. |
| 2026-12-20 | `selftask-fe` · `1407b18` | Kiểm tra frontend | Bổ sung hướng dẫn và lệnh `pnpm run check` để chạy ESLint, tạo kiểu route và kiểm tra TypeScript. |
| 2026-12-20 | `selftask-fe` · `72e0698` | Trang chủ mẫu | Khởi tạo Next.js App Router. Trang `/` ở `selftask-fe/app/page.tsx` hiển thị nội dung mẫu, chưa gọi API. |
| 2026-12-20 | `selftask-be` · `73be20f` | API mẫu | Khởi tạo NestJS. `GET /` trong `selftask-be/src/app.controller.ts` gọi `selftask-be/src/app.service.ts` và trả HTTP 200 với nội dung `Hello World!`. |

Hai test mẫu của API nằm ở `selftask-be/src/app.controller.spec.ts` và `selftask-be/test/app.e2e-spec.ts`. Tại các mốc trên, frontend chưa có test UI tự động.

Kiểm tra ngày 20/12/2026 đã xác nhận 32 liên kết nội bộ và 4 mã commit. `make check` chạy thành công trên cả hai repo. Hai test backend hiện chỉ bao phủ ứng dụng mẫu.

## Chưa commit trong workspace

- **2026-12-21 · Goals · BE và FE** — Thêm PostgreSQL 17 qua Docker Compose, Drizzle, migration 4 bảng và [API Goals](architecture/goals-api.md). Tạo, lọc và xem mục tiêu tại `selftask-fe/app/goal-board.tsx`. Đã kiểm tra `make check`, `make build`, chạy lại migration và thử trên Chromium với DB riêng, kể cả mất phản hồi sau khi lưu. Chưa có sửa hoặc xóa.
- **2026-12-21 · Dữ liệu cho Goals, Planner, Today và Insights** — [ERD và quy tắc đề xuất](architecture/database.md) tách chỉ tiêu, hoạt động và số đo để tránh đếm sai khi đổi tháng hoặc học bù. Đã kiểm tra cú pháp Mermaid và chạy [SQL thử nghiệm](architecture/database-check.sql) trên PGlite. Phần hoạt động vẫn chờ triển khai.

## Cách ghi thay đổi tiếp theo

Ghi một dòng cho mỗi thay đổi hành vi. Khi có commit, chuyển dòng đó lên bảng trên và ghi mã theo từng repo. Nếu chưa kiểm thử, ghi rõ phần còn thiếu.

`YYYY-MM-DD | Repo và commit | Tên tính năng | Hành vi thay đổi · lý do · đường dẫn chính · kết quả kiểm tra`
