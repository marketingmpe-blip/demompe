# Hướng dẫn triển khai & bàn giao – Landing Page Hội Thao & Tất Niên MPE 2027

Bộ mã nguồn được xây dựng bằng **HTML5 / CSS3 / JavaScript thuần**, tối ưu cho cả **máy tính (Desktop)** và **điện thoại (Mobile)**, **không cần cài đặt Node.js hay chạy lệnh build**.

## 1. Cấu trúc thư mục

```text
mpe-2027-landing/
├── index.html                 # Trang chính (đầy đủ thể lệ 15 môn và sơ đồ chính thức)
├── css/
│   └── style.css              # Giao diện Desktop & Mobile responsive
├── js/
│   ├── config.js              # FILE CẤU HÌNH (chỉnh sửa link Google Form, ảnh quà, lịch thi đấu tại đây)
│   └── main.js                # Xử lý đếm ngược, popup đăng ký, phóng to sơ đồ, tab lịch thi đấu
├── assets/
│   └── images/
│       ├── hero-desktop.jpg
│       ├── hero-title-mobile.jpg
│       ├── hero-bottom-mobile.jpg
│       ├── mpe-logo.png
│       ├── so-do-hoi-thao.png # Sơ đồ nơi tổ chức chính thức từ LAYOUT_HOI_THAO_2026.pdf
│       └── prizes/            # (Chỗ thả ảnh sản phẩm phần quà rút thăm khi có)
└── HUONG_DAN_BAN_GIAO.md      # File hướng dẫn này
```

---

## 2. Cách Deploy (Triển khai lên hosting / subdomain)

- **Hosting truyền thống / Subdomain (ví dụ `hoithao.mpe.com.vn` hoặc `event.mpe.com.vn`):**
  Giải nén file `.zip` và copy toàn bộ các file bên trong `mpe-2027-landing/` vào thư mục gốc (*Document Root*) của subdomain sao cho `index.html` nằm ngoài cùng. Bật HTTPS (SSL) cho subdomain.
- **GitHub Pages / Cloudflare Pages / Netlify:**
  Đẩy toàn bộ nội dung trong `mpe-2027-landing/` lên nhánh `main` (hoặc kéo thả trực tiếp thư mục lên bảng điều khiển).

---

## 3. Hướng dẫn kết nối Form Popup đăng ký với Google Form

Mở file `js/config.js` và tìm mục `googleForm`:

### Bước 1: Tạo Google Form gồm 10 câu hỏi (dạng Trả lời ngắn)
1. Họ và tên
2. Mã số nhân viên
3. Phòng ban / Bộ phận
4. Số điện thoại / Zalo
5. Môn đăng ký Cụm 1
6. Môn đăng ký Cụm 2
7. Môn đăng ký Cụm 3
8. Môn đăng ký Cụm 4
9. Tên đồng đội (nếu có)
10. Phương tiện di chuyển

### Bước 2: Lấy mã `entry.xxxxxxx`
1. Trong giao diện chỉnh sửa Google Form, bấm biểu tượng dấu ba chấm (`⋮`) góc trên bên phải → chọn **Nhận đường liên kết được điền trước** (*Get pre-filled link*).
2. Điền thử giá trị dễ nhớ vào từng ô → bấm **Lấy đường liên kết** → **Sao chép đường liên kết**.
3. Copy từng mã `entry.xxxxxxx` tương ứng điền vào mục `googleForm.entries` trong `js/config.js`.

### Bước 3: Chọn chế độ gửi trong `js/config.js`
- **`mode: "direct"` (Khuyên dùng):** Đổi đuôi `/viewform` thành `/formResponse` dán vào `formResponseUrl` (và tắt tùy chọn *"Yêu cầu đăng nhập / Giới hạn 1 lần trả lời"* trên Google Form). Nhân viên bấm gửi ngay trên popup là dữ liệu đổ thẳng về Google Form / Google Sheets.
- **`mode: "prefill"`:** Dán link `/viewform` vào `viewFormUrl`. Trình duyệt sẽ mở tab Google Form điền sẵn thông tin để nhân viên xác nhận gửi.

---

## 4. Thay ảnh phần quà & cập nhật Danh sách VĐV

Tất cả đều chỉnh trong **1 file duy nhất `js/config.js`**:
- **Ảnh phần quà rút thăm:** Đặt ảnh vào `assets/images/prizes/` rồi điền tên file vào mục `prizeImages` (ví dụ: `dacBiet: "assets/images/prizes/may-giat.png"`).
- **Danh sách VĐV & lịch thi đấu (trước ngày 10/01/2027):** Thêm dữ liệu vào mảng `athleteSchedule["cum-1"]`, `["cum-2"]`, `["cum-3"]`, `["cum-4"]`, `["ket-qua"]` theo mẫu sẵn có trong `js/config.js`.
