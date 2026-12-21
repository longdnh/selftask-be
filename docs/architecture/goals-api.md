# API mục tiêu

[Mục lục](../README.md) · [Nghiệp vụ Goals](../features/goals.md) · [Thiết kế DB](database.md)

## Kiến trúc đang chạy

Web Next.js gọi cùng origin qua `/api/goals/:path*` và `/api/categories`. Hai rewrite trong `selftask-fe/next.config.ts` chuyển tiếp tới NestJS ở `http://127.0.0.1:3001`. Nếu đổi địa chỉ, đặt `API_ORIGIN` trước khi khởi động dev hoặc build frontend. Không yêu cầu tài khoản. Web, API và cổng Docker mặc định chỉ phục vụ trên loopback.

NestJS đăng ký `GoalsModule` trong `src/app.module.ts`. Controller nhận request và kiểm tra schema Zod qua `StandardSchemaValidationPipe`. Service dùng Drizzle với pool PostgreSQL trong `src/database/database.module.ts`. Các thao tác tạo mục tiêu, chỉ tiêu và số đo ban đầu nằm trong một transaction.

## HTTP

| API NestJS | Kết quả |
| --- | --- |
| `GET /categories` | 200, mảng các nhóm gồm `id` và `name`. Ba nhóm được tạo trong migration đầu tiên. |
| `GET /goals` | 200, mảng mục tiêu đang theo dõi, mới tạo trước. Chỉ tiêu tính theo tháng hiện tại tại Việt Nam, kết quả lấy lần đo mới nhất. |
| `GET /goals/archived` | 200, mảng mục tiêu đã lưu trữ, cùng cấu trúc và cách sắp xếp. |
| `POST /goals` | 201, một mục tiêu đã lưu. Gửi JSON với tối thiểu `{"name":"IELTS"}`. |
| `PATCH /goals/:id` | 200, một mục tiêu sau khi sửa, lưu trữ hoặc khôi phục. |
| `GET /goals/:id/progress` | 200, mảng kết quả, mới nhất trước, gồm cả kết quả ban đầu. Đọc được khi đã lưu trữ. |
| `POST /goals/:id/progress` | 201, một lần đo gồm `id`, `value` và `measuredAt`. |

## Tạo mục tiêu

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

Hai mục tiêu khác UUID có thể trùng tên. Khi không nhận được phản hồi, giao diện giữ nguyên form và UUID để thử lại trong cùng phiên nhập. Nếu mục tiêu vẫn đang theo dõi và dữ liệu còn khớp, gửi lại trả 201 và giữ nguyên một bản ghi. API đối chiếu chỉ tiêu của tháng tạo và kết quả mới nhất. Nếu đã sửa hoặc ghi thêm kết quả, yêu cầu tạo lại có thể trả 409.

## Chỉnh sửa và lưu trữ

Gửi ít nhất một trường trong `name`, `categoryId`, `targetSessions`, `targetValue`, `unit`, `deadline`. Trường bỏ qua giữ nguyên. Gửi `null` để bỏ giá trị tùy chọn. Ví dụ `{"targetSessions":8,"deadline":null}` đặt 8 buổi cho tháng hiện tại tại `Asia/Ho_Chi_Minh` và bỏ hạn. Khi gửi `{"targetSessions":null}`, chỉ dòng chỉ tiêu của tháng hiện tại bị xóa.

Gửi riêng `{"archived":true}` để lưu trữ hoặc `{"archived":false}` để khôi phục. Gửi lại cùng trạng thái vẫn trả 200. Kết quả trả về có cùng cấu trúc như khi tạo. Các thao tác sửa và ghi kết quả khóa dòng mục tiêu trong transaction để kiểm tra trạng thái trước khi ghi.

## Ghi kết quả

Gửi `{"id":"abbd8a58-a5a3-4ad8-8dd8-96639f8a2f80","value":6.5}`. UUID lần đo và giá trị số đều bắt buộc. Máy chủ ghi thời điểm `measuredAt`, trả về dạng ISO 8601. Gửi lại cùng UUID, mục tiêu đang theo dõi và giá trị sẽ nhận lại lần đo cũ. Lịch sử sắp theo `measured_at DESC, id DESC`. Giao diện hiển thị giờ Việt Nam.

## Lỗi

- 400 khi UUID hoặc dữ liệu không hợp lệ, nhóm không tồn tại, gửi trường lạ, PATCH rỗng, sửa trực tiếp `currentValue` hoặc gộp lưu trữ với sửa thông tin.
- 404 khi UUID mục tiêu hợp lệ nhưng không tồn tại.
- 409 khi dùng lại UUID với dữ liệu khác, sửa hoặc ghi kết quả cho mục tiêu đã lưu trữ, đổi hoặc bỏ đơn vị đã có sau khi ghi số đo. Có thể điền đơn vị nếu trước đó để trống.

## Kiểm tra

`pnpm run test:e2e` từ backend áp dụng migration vào PGlite riêng cho test rồi gọi HTTP qua Supertest. Để thử thủ công, chạy `make dev` từ workspace, tạo một mục tiêu, sửa chỉ tiêu, ghi hai kết quả, lưu trữ rồi khôi phục. Tải lại và kiểm tra lịch sử. Thử tên toàn khoảng trắng và ngắt kết nối khi gửi. Sau khi kết nối lại, gửi lại cùng dữ liệu và kiểm tra số bản ghi.
