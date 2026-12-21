# Insights · Thống kê

[Trạng thái triển khai](../README.md) · [Phạm vi sản phẩm](../../PRODUCT.md)

## Đã thống nhất

Theo dõi tần suất độc lập với kết quả. Buổi linh hoạt bị bỏ qua không làm giảm tỷ lệ giữ cam kết.

## Đã triển khai

Trang `/insights` mở tháng hiện tại và cho đổi tháng. Dùng lại `GET /activities?month=YYYY-MM` qua `/api`, cùng mã lỗi và phạm vi truy cập với [Planner](planner.md). Máy chủ trả ngày hiện tại theo giờ Việt Nam. Mỗi mục tiêu có thêm tên nhóm hiện tại hoặc null. Đổi tên hoặc nhóm sẽ thay đổi cách trình bày cả các báo cáo cũ.

- Tổng số buổi và ngày tính ngay khi hoàn thành, theo ngày đã xếp. Ghi nhận muộn hoặc hoàn tác cập nhật tháng gốc. Ngày chỉ đếm một lần trong mỗi phạm vi toàn tháng, từng nhóm và từng mục tiêu.
- Cam kết chỉ đến hạn khi ngày đã xếp nhỏ hơn ngày hiện tại. Làm tròn phần trăm đến số nguyên và hiển thị phân số. Hôm nay xem trực tiếp ở [Today](today.md).
- Cảnh báo khi mục tiêu đang theo dõi chưa hoàn thành buổi nào và đã có buổi qua ngày, hoặc có chỉ tiêu tháng hiện tại hay trước đó nhưng hoàn toàn chưa xếp lịch. Không cảnh báo mục tiêu chỉ có lịch sắp tới. Lịch sử mục tiêu lưu trữ vẫn tính vào báo cáo.
- Backend đọc ở `selftask-be/src/planner/planner.service.ts`, kiểm tra trong `selftask-be/test/app.e2e-spec.ts`. Web ở `selftask-fe/app/insights/`, dùng `app/activities.tsx`. Test công thức tại `selftask-fe/test/insights.test.mjs` chạy trong `make check`.

## Cách tính

- **Giữ cam kết** bằng số hoạt động cam kết đã hoàn thành trên tổng số hoạt động cam kết đã đến hạn. Nếu chưa có cam kết đến hạn, hiển thị “Chưa có cam kết đến hạn”. Ngày nghỉ và hoạt động linh hoạt không ảnh hưởng đến tỷ lệ này.
- **Hoạt động thực tế** tính số buổi đã hoàn thành theo từng mục tiêu, gồm cả buổi linh hoạt. Khi đếm số ngày có hoạt động, mỗi ngày chỉ tính một lần.
- **Phân bổ theo mục tiêu** cho thấy từng mục tiêu đã được dành bao nhiêu buổi so với dự định. Tách riêng kết quả học tập, thể thao và dự án để nhìn ra mục tiêu bị bỏ quên ngay cả khi tỷ lệ giữ cam kết chung cao.

Số buổi học phản ánh mức độ duy trì kế hoạch. Không suy ra điểm thi, phần trăm thành thạo hay ngày đạt mục tiêu từ số buổi.

## Tình huống nghiệm thu đề xuất

Các ví dụ sau được tính sau khi kết thúc ngày. Hoạt động trong tương lai chưa đến hạn.

| Tình huống | Kết quả mong đợi |
| --- | --- |
| Hoàn thành cầu lông cam kết và bỏ qua IELTS linh hoạt cùng ngày | Giữ 1/1 cam kết, hoàn thành 1 hoạt động |
| Hoàn thành cả hai hoạt động trên | Giữ 1/1 cam kết, hoàn thành 2 hoạt động trong 1 ngày |
| Chỉ hoàn thành IELTS linh hoạt và bỏ lỡ cầu lông cam kết | Giữ 0/1 cam kết, vẫn ghi nhận 1 buổi IELTS |
| Hôm nay chỉ có chạy bộ linh hoạt | Ghi nhận nếu hoàn thành, không tạo cam kết cho ngày đó |

Buổi học bù thực sự diễn ra vào ngày khác cần xếp riêng. Chưa có liên kết buổi bù với buổi lỡ.
