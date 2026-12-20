# Selftask — Quản lý mục tiêu cá nhân

Bản nháp ngày 20/12/2026.

## Định hướng đã thống nhất

Selftask giúp một người tự phân bổ thời gian trong tháng cho **học tập, thể thao và dự án cá nhân**. Mỗi ngày, người dùng xem mình đã dành hôm nay cho mục tiêu nào và đánh dấu những hoạt động đã hoàn thành. Cuối tháng, người dùng có thể so sánh dự định với thực tế.

- Dùng cá nhân, phi thương mại, không cần đăng nhập.
- Tự xếp lịch tháng rồi điều chỉnh dần. Ứng dụng phân tích và cảnh báo. Người dùng quyết định mọi thay đổi lịch và thứ tự ưu tiên.
- Theo dõi theo ngày, không bắt buộc nhập giờ hoặc bấm giờ. Mỗi ngày ưu tiên tập trung sâu vào một mục tiêu chính.
- Phân biệt **Cam kết (Committed)** và **Linh hoạt (Flexible)**. Bỏ qua hoạt động linh hoạt không làm giảm tỷ lệ giữ cam kết.
- Trong phiên bản đầu, mỗi mục tiêu có thể theo dõi **tần suất** và **kết quả** độc lập. Số buổi mong muốn mỗi tháng, kết quả hiện tại, đích cần đạt và hạn hoàn thành đều tùy chọn. Có thể bắt đầu chỉ với tên mục tiêu rồi bổ sung sau.
- Với học tập, phiên bản đầu chỉ cần biết hôm đó học cho mục tiêu nào. Người dùng tự đánh giá mình đã hoàn thành buổi học hay chưa.

Lịch thể thao có cả buổi cố định lẫn buổi phát sinh. Sau khi vận động, người dùng thường chỉ muốn học nhẹ, chẳng hạn ôn tập hoặc xem video. Số ngày có thể học thay đổi theo tuần.

## Phạm vi thiết kế

AWS, IELTS 7.0, System Design và dự án drone là ví dụ tham khảo cho năm 2027. Người dùng chưa chốt mục tiêu năm, lịch thi, số buổi hay ưu tiên theo quý.

Xem [mục lục và trạng thái triển khai](docs/README.md). Quy tắc chi tiết, ví dụ và tình huống nghiệm thu được lưu theo từng tính năng.

- [Mục tiêu](docs/features/goals.md) theo dõi số buổi và kết quả.
- [Lịch tháng](docs/features/planner.md) phân bổ hoạt động và xem ảnh hưởng khi đổi lịch.
- [Hôm nay](docs/features/today.md) ghi nhận từng hoạt động độc lập.
- [Thống kê](docs/features/insights.md) so sánh cam kết và thực tế.

## Để mở rộng sau

Lộ trình học, thứ tự bài học, đề xuất nội dung cụ thể cho từng ngày và theo dõi tiến độ từng bài nằm ngoài phiên bản đầu. Người dùng có thể tạo và theo dõi mục tiêu ngay cả khi chưa có giáo trình hoặc hạn hoàn thành.
