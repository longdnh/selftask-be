# Thiết kế cơ sở dữ liệu Selftask

[Trang tra cứu](../README.md) · [Luồng đầu tiên](../first-flow.md) · [SQL thử nghiệm](database-check.sql)

**Cập nhật 21/12/2026.** PostgreSQL 17 và Drizzle đã chạy cho [Goals](goals-api.md). Xem `selftask-be/src/database/schema.ts` và các migration trong `selftask-be/drizzle/`. `0000_goals.sql` tạo 4 bảng, `0001_archive_goals.sql` thêm `goals.archived_at` có thể để trống. Sau nâng cấp, mục tiêu cũ vẫn nằm trong danh sách đang theo dõi. `0002_planner.sql` tạo bảng `activities` với ID, mục tiêu, ngày, mức cam kết, thời điểm hoàn thành và chỉ mục lịch. API [Today](../features/today.md) cập nhật checked_at trên chính dòng hoạt động và cho phép hoàn tác. Ba trường về chuỗi và buổi bù trong sơ đồ vẫn là đề xuất. [Insights](../features/insights.md) tính trực tiếp từ lịch.

## Mô hình 5 bảng

Ví dụ, IELTS là một mục tiêu. “Học IELTS vào thứ Ba” là một hoạt động. “12 buổi trong tháng 1” là chỉ tiêu tần suất. “Thi thử được 5.5” là một kết quả đo được. Mỗi dữ kiện thay đổi độc lập.

```mermaid
erDiagram
    categories |o--o{ goals : groups
    goals ||--o{ activities : schedules
    goals ||--o{ goal_monthly_targets : sets
    goals ||--o{ progress_records : measures
    activities |o--o{ activities : makeup_for

    categories {
        uuid id PK
        text name
    }
    goals {
        uuid id PK
        uuid category_id FK "optional"
        text name
        numeric target_value
        text unit
        date deadline
        timestamptz created_at
        timestamptz archived_at
    }
    activities {
        uuid id PK
        uuid goal_id FK
        date scheduled_on
        text commitment
        timestamptz checked_at
        uuid makeup_for_id FK "optional"
        uuid series_id "optional"
        date occurrence_on "optional"
    }
    goal_monthly_targets {
        uuid goal_id PK, FK
        date month_start PK
        int target_sessions
    }
    progress_records {
        uuid id PK
        uuid goal_id FK
        timestamptz measured_at
        numeric value
    }
```

| Bảng | Một dòng đại diện cho | Ràng buộc và cách sử dụng |
| --- | --- | --- |
| `categories` | Một nhóm do người dùng đặt tên | Tên có ký tự ngoài khoảng trắng. Xóa nhóm để lại các mục tiêu chưa phân nhóm. |
| `goals` | Một mục tiêu xuyên nhiều tháng | Chỉ bắt buộc tên khi tạo. Nhóm, đích đo, đơn vị và hạn đều tùy chọn. Lưu trữ bằng `archived_at` để giữ lịch sử. Không xóa dây chuyền dữ liệu con. |
| `activities` | Một lần thực hiện dự kiến vào một ngày | Mỗi buổi thuộc một mục tiêu, có mức `committed` hoặc `flexible`. Có thể có nhiều hoạt động cùng ngày. Xem quy tắc ngày và buổi bù bên dưới. |
| `goal_monthly_targets` | Số buổi mong muốn của một mục tiêu trong một tháng | Khóa ghép gồm mục tiêu và ngày đầu tháng. Số buổi là số nguyên dương. Không có dòng nghĩa là chưa đặt chỉ tiêu. |
| `progress_records` | Một lần đo bằng số do người dùng nhập | Giá trị và thời điểm đo là bắt buộc cho mỗi lần đo. Tạo mục tiêu hay đánh dấu hoàn thành đều không cần tạo dòng đo. |

Một người dùng, không có bảng tài khoản. PostgreSQL chạy bằng Docker Compose với volume cục bộ. Hướng dẫn khởi động, sao lưu và phục hồi nằm trong README của repo backend.

## Mục tiêu và chỉ tiêu

- API Goals chỉ sửa tháng hiện tại. API Planner hỗ trợ thêm tháng tương lai. Khi tạo tháng mới, đề xuất cho phép sao chép chỉ tiêu theo lựa chọn của người dùng. Không tự ghi đè tháng khác.
- Mỗi mục tiêu có một thước đo số tùy chọn, ví dụ điểm IELTS hoặc km trong một lần chạy. Lưu đích hiện tại ở `goals.target_value`. Lấy số đo gần nhất theo `measured_at DESC, id DESC`. Chưa có số đo thì hiển thị “Chưa ghi nhận”. Nhập một lần đo cũ không đẩy kết quả mới hơn ra khỏi vị trí hiện tại.
- Giữ cùng đơn vị cho mọi số đo của một mục tiêu. Nếu muốn đổi đơn vị sau khi có dữ liệu, cần chuyển đổi cả lịch sử hoặc tạo mục tiêu riêng. Mô hình này chưa theo dõi lịch sử thay đổi đích, nhiều thước đo đồng thời hay điểm số định tính.
- Tính số buổi từ hoạt động đã hoàn thành. Gộp hoạt động theo mục tiêu và tháng trước khi ghép với chỉ tiêu hoặc kết quả. Nối trực tiếp nhiều buổi với nhiều lần đo sẽ nhân số dòng và làm sai thống kê.

## Ngày và trạng thái hoạt động

Đề xuất cố định lịch cá nhân theo `Asia/Ho_Chi_Minh`. Truyền ngày dạng `YYYY-MM-DD` và lưu `date`. Lưu thời điểm đánh dấu và đo bằng `timestamptz`. Backend lấy ngày hiện tại từ đồng hồ máy chủ theo múi giờ lịch. Khi lọc tháng dùng khoảng từ ngày đầu tháng đến trước ngày đầu tháng sau.

- `scheduled_on` là ngày được xếp lịch. Khi hoàn thành, đây cũng là ngày người dùng xác nhận đã thực hiện. `checked_at` ghi thời điểm bấm xác nhận, có thể muộn hơn ngày thực hiện.
- `checked_at IS NOT NULL` nghĩa là đã hoàn thành. Còn trống và chưa qua ngày thì vẫn mở. Qua ngày mà chưa hoàn thành thì cam kết tính là lỡ, buổi linh hoạt tính là bỏ qua. Không cần job lúc nửa đêm hay lưu thêm trạng thái có thể mâu thuẫn.
- Hôm nay hiển thị tiến độ trực tiếp, ví dụ “đã làm 1/2 cam kết hôm nay”. Báo cáo giữ cam kết chỉ chốt những ngày đã kết thúc. Nếu chưa có buổi đến hạn thì không hiển thị 0% hay 100%.
- Dời lịch khi ngày cũ chưa qua và chưa hoàn thành bằng cách sửa `scheduled_on` trên cùng ID sang hôm nay hoặc tương lai. Tháng cũ và mới thay đổi phân bổ tương ứng. Chỉ tiêu tháng giữ nguyên. Phiên bản này chưa lưu từng lần kéo thả trước hạn.
- Sau hạn, phân biệt nhập muộn và làm bù. Với buổi bù, giữ nguyên dòng cũ, thêm buổi mới cùng mục tiêu có `makeup_for_id` trỏ về buổi lỡ. Đề xuất mặc định linh hoạt, người dùng có thể tự cam kết buổi mới.

| Tình huống | Kết quả |
| --- | --- |
| Đã học ngày 31/1, đến 00:05 ngày 1/2 mới đánh dấu | Ghi `checked_at` ngày 1/2 trên dòng 31/1. Tháng 1 có thêm một buổi và được tính lại cam kết. |
| Không học ngày 31/1, thực sự học bù ngày 1/2 | Tháng 1 giữ cam kết lỡ. Tháng 2 có thêm một buổi. Nếu buổi bù là linh hoạt thì mẫu số cam kết tháng 2 giữ nguyên. |
| Ngày 30/1 chuyển buổi 31/1 sang 2/2 | Cùng ID, chỉ còn một buổi ngày 2/2. Không có buổi lỡ ngày 31/1. |
| Bấm nhầm rồi hoàn tác | Đặt lại `checked_at = NULL` cho đúng ID. Báo cáo tính lại từ dữ liệu hiện tại. |

## Lịch lặp, ghi dữ liệu và truy vấn

1. **Lịch lặp.** Bản đầu tạo các buổi riêng theo tuần đến cuối tháng, dùng một UUID mỗi buổi để thử lại. Đề xuất mở rộng sau này để tạo các lần lặp trong khoảng ngày người dùng đã chọn. Cặp `series_id, occurrence_on` xác định lần lặp ban đầu, giữ nguyên khi dời ngày. Khóa duy nhất ngăn tạo trùng khi chạy lại cùng chuỗi. Mỗi lần sửa mặc định chỉ ảnh hưởng buổi được chọn. Quy tắc lặp vô hạn và sửa cả chuỗi để xem xét sau.
2. **Gửi lại yêu cầu.** Dùng lại UUID do phía gọi tạo cho cùng thao tác tạo mới. Nếu trùng ID, so sánh dữ liệu trước khi trả về bản ghi cũ hoặc báo xung đột. Khi đánh dấu, gửi trạng thái mong muốn, cập nhật có điều kiện theo ID và trạng thái trước đó. Tránh đảo trạng thái mỗi lần nhận yêu cầu.
3. **Phân chia trách nhiệm.** SQL kiểm tra tên, khóa ngoại, chỉ tiêu, mức cam kết, cặp trường lịch lặp, ngày đánh dấu và tự tham chiếu. Khi tạo buổi bù, service khóa dòng gốc trong giao dịch ngắn và kiểm tra cùng mục tiêu, đã qua ngày, chưa hoàn thành. Khi sửa, bảo vệ các điều kiện này trong cùng giao dịch. Nếu sửa nhầm một buổi đã có buổi bù, cần người dùng xác nhận cách giữ hoặc tách liên kết.
4. **Chỉ mục.** `activities(scheduled_on, goal_id)` cho lịch tháng và hôm nay, `activities(goal_id, scheduled_on)` cho lịch sử một mục tiêu. Khóa chính của chỉ tiêu hỗ trợ đọc một tháng theo mục tiêu. `progress_records(goal_id, measured_at DESC, id DESC)` hỗ trợ tìm kết quả mới nhất.

## Kiểm chứng

[database-check.sql](database-check.sql) dùng bảng tạm, đồng hồ giả lập và `ROLLBACK`. Chạy trong phiên riêng trên database thử từ `selftask-be/` nếu có PostgreSQL và psql.

```sh
psql -X -v ON_ERROR_STOP=1 -d selftask_test -f docs/architecture/database-check.sql
```

Bộ dữ liệu mẫu chốt lúc 00:05 ngày 1/2/2027 theo giờ Việt Nam. Các số dưới đây cộng dồn toàn bộ tình huống trong script.

| Tháng | Cam kết đến hạn | Đã giữ | Buổi hoàn thành | Ngày có hoạt động |
| --- | ---: | ---: | ---: | ---: |
| 01/2027 | 3 | 2 | 3 | 2 |
| 02/2027 | 0 | 0 | 2 | 1 |

Đã kiểm tra bằng PGlite trong bộ nhớ. Bài thử này độc lập với test API và migration của Goals. Chưa kiểm chứng đồng thời nhiều kết nối cho hoạt động. SQL chỉ minh họa các ràng buộc và phép tính, không được ứng dụng nạp khi chạy.
