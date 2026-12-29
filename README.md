# Sổ Lãi

App tính lãi, theo dõi khoản gửi và lên kế hoạch tiền. Cài được trên iPhone, Android, Windows, Mac. Dùng được khi mất mạng. Không phải app của ngân hàng nào.

## Đưa app lên mạng để cài

Điện thoại chỉ cho cài app từ một địa chỉ https. Cách miễn phí là GitHub Pages:

1. Tạo kho mới trên GitHub, ví dụ `so-lai`, chế độ Public. Kho này chỉ chứa mã app, không có dữ liệu cá nhân.
2. Tải toàn bộ tệp trong thư mục này lên kho, giữ nguyên hai thư mục `fonts` và `icons`.
3. Vào Settings, Pages, chọn Deploy from a branch, nhánh `main`, thư mục `/ (root)`, rồi Save.
4. Vài phút sau, app mở được ở `https://TEN-TAI-KHOAN.github.io/so-lai/`.

## Cài lên máy

- iPhone, iPad: mở địa chỉ bằng Safari, bấm Chia sẻ, chọn "Thêm vào MH chính".
- Android: mở bằng Chrome, bấm nút ba chấm, chọn "Cài đặt ứng dụng".
- Windows, Mac: mở bằng Chrome hoặc Edge, bấm biểu tượng cài ở cuối thanh địa chỉ.

Trên iPhone, dữ liệu nhập trong Safari không chuyển sang app đã cài. Cài trước, nhập sau.

## Đồng bộ nhiều máy

1. Tạo kho thứ hai tên `so-lai-data`, chế độ **Private**. App từ chối kho công khai.
2. Tạo fine-grained personal access token chỉ cho kho `so-lai-data`, quyền Contents: Read and write.
3. Trong app, bấm nút trạng thái ở góc trên bên phải, dán tên kho và mã. Làm vậy ở từng máy.

Không muốn dùng GitHub để đồng bộ thì dùng "Lưu tệp sao lưu" và "Nhập tệp".

## Cập nhật

- Lãi suất chung: sửa `rates.json`. Các máy tự lấy bản mới khi có mạng.
- Sửa app: đổi số bản `V` ở đầu `sw.js` để các máy nhận bản mới.

Phông chữ Be Vietnam Pro và Barlow Condensed dùng giấy phép SIL Open Font License 1.1.
