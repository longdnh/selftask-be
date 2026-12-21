# API mục tiêu

[Mục lục](../README.md) · [Nghiệp vụ Goals](../features/goals.md) · [Thiết kế DB](database.md)

## Kiến trúc đang chạy

Web Next.js gọi cùng origin qua `/api/goals` và `/api/categories`. Hai rewrite trong `selftask-fe/next.config.ts` chuyển tiếp tới NestJS ở `http://127.0.0.1:3001`. Nếu đổi địa chỉ, đặt `API_ORIGIN` trước khi khởi động dev hoặc build frontend. Không yêu cầu tài khoản. Web, API và cổng Docker mặc định chỉ phục vụ trên loopback.

NestJS đăng ký `GoalsModule` trong `src/app.module.ts`. Controller nhận request và kiểm tra schema Zod qua `StandardSchemaValidationPipe`. Service dùng Drizzle với pool PostgreSQL trong `src/database/database.module.ts`. Các thao tác tạo mục tiêu, chỉ tiêu và số đo ban đầu nằm trong một transaction.

## HTTP

| API NestJS | Kết quả |
| --- | --- |
| `GET /categories` | 200, mảng các nhóm gồm `id` và `name`. Ba nhóm được tạo trong migration đầu tiên. |
| `GET /goals` | 200, mảng mục tiêu, mới nhất trước. Chỉ tiêu tính theo tháng hiện tại tại Việt Nam, kết quả lấy lần đo mới nhất. |
| `POST /goals` | 201, một mục tiêu đã lưu. Gửi JSON với tối thiểu `{"name":"IELTS"}`. |

Ví dụ phản hồi tạo mục tiêu chỉ với tên, cũng là cấu trúc mỗi phần tử của danh sách.

```json
{
  "id": "3ca4457a-28e3-4aa0-9d1d-f9f8b572d8e2",
  "name": "IELTS",
  "categoryId": null,
  "targetSessions": null,
  "currentValue": null,
  "targetValue": null,
  "unit": null,
  "deadline": null
}
```

Khi gửi, bỏ qua trường tùy chọn chưa nhập. Phản hồi dùng `null` cho dữ liệu chưa có. Không nhận trường lạ.

| Trường gửi | Quy tắc |
| --- | --- |
| `name` | Bắt buộc, cắt khoảng trắng hai đầu, còn 1–120 ký tự |
| `id` | UUID do client giữ nguyên khi thử lại. API tự tạo nếu thiếu |
| `categoryId` | UUID từ danh sách nhóm |
| `targetSessions` | Số nguyên dương tối đa 2147483647, áp dụng riêng tháng tạo |
| `currentValue`, `targetValue` | Số thực độc lập. Giá trị 0 vẫn hợp lệ |
| `unit` | Chuỗi sau khi cắt khoảng trắng dài 1–30 ký tự |
| `deadline` | Ngày hợp lệ dạng `YYYY-MM-DD` |

API trả 400 khi dữ liệu không hợp lệ hoặc nhóm không tồn tại. Nếu cùng UUID và nội dung, gửi lại sẽ trả 201 và giữ nguyên một bản ghi. UUID đã dùng cho nội dung khác trả 409. Hai mục tiêu khác UUID có thể trùng tên. Khi không nhận được phản hồi, giao diện giữ nguyên form và UUID để thử lại trong cùng phiên nhập.

## Kiểm tra

`pnpm run test:e2e` áp dụng migration vào PGlite riêng cho test rồi gọi HTTP qua Supertest. Để thử thủ công, chạy `make dev` từ workspace, tạo một mục tiêu, tải lại trang rồi lọc theo nhóm. Thử tên toàn khoảng trắng và ngắt kết nối khi gửi. Sau khi kết nối lại, gửi lại cùng dữ liệu và kiểm tra danh sách.
