# Selftask

Thư mục `selftask/` chứa hai repo Git độc lập. Các đường dẫn bên dưới tính từ thư mục này.

## Tra cứu theo tính năng

- Bắt đầu ở `selftask-be/docs/README.md` (cũng có tại `docs/README.md`). Chọn tài liệu tính năng liên quan, sau đó đối chiếu đúng code và test cần sửa. Mở rộng phạm vi đọc khi có phụ thuộc hoặc thông tin mâu thuẫn.
- Xem `selftask-be/PRODUCT.md` khi cần quyết định sản phẩm, tra `selftask-be/docs/implementation-history.md` theo tên tính năng khi cần biết thay đổi trước đó. Phân biệt yêu cầu đã chốt, đề xuất và hành vi đang chạy.
- Khi thay đổi hành vi, cập nhật tài liệu tính năng, trạng thái và lịch sử theo mục lục trong cùng đợt sửa. Ghi rõ phần đã kiểm chứng, phần còn thiếu và đường dẫn code/test chính của từng repo.

| Phạm vi | Đọc trước khi sửa | Chạy local | Kiểm tra riêng |
| --- | --- | --- | --- |
| API NestJS | `selftask-be/AGENTS.md` | `make db` rồi `make be` trên 3001 | `pnpm -C selftask-be run check` |
| Web Next.js | `selftask-fe/AGENTS.md` | `make fe` trên 3000 | `pnpm -C selftask-fe run check` |

## Cách làm việc

1. Chọn repo theo yêu cầu, đọc `AGENTS.md` của từng repo liên quan và kiểm tra `git -C <repo> status --short`. Giữ nguyên phần việc đang dở của người khác.
2. Tìm luồng hiện có và tiêu chí nghiệm thu. Với việc chạm cả hai repo, xác định phương thức HTTP, đường dẫn, payload, kết quả, mã lỗi và quyền truy cập từ controller, test và nơi gọi API. Phân biệt API đã có với API đang đề xuất.
3. Giữ thay đổi trong phạm vi đã giao. Nếu được giao cả hai phía, cập nhật test HTTP, backend và nơi gọi ở frontend cùng nhau. Nếu chỉ sửa một phía, ghi rõ ảnh hưởng lên phía còn lại. Tránh thêm thư viện hoặc tầng trừu tượng khi chưa có nhu cầu cụ thể.
4. Dùng pnpm riêng trong mỗi repo, giữ riêng hai lockfile. Không ghi bí mật vào tài liệu hay mã nguồn. Khi cần cài từ đầu chạy `make install`.
5. Chạy kiểm tra riêng cho repo vừa sửa hoặc `make check` cho cả hai. Dùng `make build` để kiểm tra bản production. Với tính năng full-stack, chạy `make dev` để khởi động PostgreSQL, áp dụng migration và chạy cả hai app, thử luồng thật và ít nhất một trường hợp lỗi liên quan.
6. Xem diff theo từng repo. Báo ngắn gọn bằng ngôn ngữ của người dùng về thay đổi, lệnh đã chạy, kết quả và phần chưa kiểm chứng.

## Ví dụ giao việc

> Sửa cả BE và FE để người dùng tạo công việc có tiêu đề. Nghiệm thu khi tạo thành công thì mục mới hiện trong danh sách, tiêu đề toàn khoảng trắng bị từ chối ở cả hai phía, và lỗi mạng không làm mất nội dung đã nhập. Giữ ngoài phạm vi phần đăng nhập. Chạy `make check` và thử luồng trên trình duyệt.

Ví dụ này minh họa cách mô tả yêu cầu. Chỉ triển khai khi người dùng giao việc.
