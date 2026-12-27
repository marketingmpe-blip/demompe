# Hướng dẫn triển khai & bàn giao – Landing Page Hội Thao & Tất Niên MPE 2027

Bộ mã nguồn được xây dựng bằng **HTML5 / CSS3 / JavaScript thuần**, tối ưu cho cả **máy tính (Desktop)** và **điện thoại (Mobile)**, **không cần cài đặt Node.js hay chạy lệnh build**.

## 1. Cấu trúc thư mục

```text
mpe-2027-landing/
├── index.html                 # Trang chính
├── css/
│   └── style.css              # Giao diện Desktop & Mobile responsive
├── js/
│   ├── config.js              # FILE CẤU HÌNH (chỉnh sửa link Google Form, Zalo, ảnh quà, lịch thi đấu tại đây)
│   └── main.js                # Xử lý đếm ngược, popup đăng ký, sơ đồ, tab lịch thi đấu
├── assets/
│   ├── images/
│   │   ├── hero-desktop.jpg
│   │   ├── hero-title-mobile.jpg
│   │   ├── hero-bottom-mobile.jpg
│   │   ├── mpe-logo.png
│   │   └── prizes/            # (Chỗ thả ảnh sản phẩm phần quà rút thăm khi có)
│   └── docs/                  # (Chỗ thả file PDF thể lệ đầy đủ khi có)
└── HUONG_DAN_BAN_GIAO.md      # File hướng dẫn này
```

---

## 2. Cách Deploy (Triển khai lên web)

Bạn có thể deploy lên bất kỳ nền tảng nào chỉ bằng cách tải toàn bộ thư mục này lên:

- **Hosting truyền thống (cPanel / DirectAdmin / FTP / IIS / Nginx):** Giải nén file `.zip` và copy toàn bộ các file bên trong `mpe-2027-landing/` vào thư mục web gốc (`public_html`, `www`, hoặc `wwwroot`) sao cho `index.html` nằm ở thư mục gốc.
- **GitHub Pages (miễn phí, nhanh để test trên điện thoại):**
  1. Tạo repository mới trên GitHub và đẩy toàn bộ nội dung trong `mpe-2027-landing/` lên nhánh `main`.
  2. Vào **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `/ (root)` → Save**.
  3. Sau 1–2 phút, truy cập đường dẫn `https://<ten-tai-khoan>.github.io/<ten-repo>/`.
- **Cloudflare Pages / Netlify / Vercel:** Kéo thả trực tiếp thư mục `mpe-2027-landing/` vào bảng điều khiển (không cần thiết lập Build command).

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

### Bước 2: Lấy mã `entry.xxxxxxx` cực nhanh
1. Trong giao diện chỉnh sửa Google Form, bấm biểu tượng dấu ba chấm (`⋮`) góc trên bên phải → chọn **Nhận đường liên kết được điền trước** (*Get pre-filled link*).
2. Điền thử giá trị dễ nhớ vào từng ô (ví dụ: `HOTEN`, `MSNV`, `PHONGBAN`, `SDT`, `CUM1`, `CUM2`, `CUM3`, `CUM4`, `DONGDOI`, `XE`) → bấm **Lấy đường liên kết** → **Sao chép đường liên kết**.
3. Dán đường liên kết ra Notepad, bạn sẽ thấy các tham số dạng:
   `https://docs.google.com/forms/d/e/1FAIpQLSe.../viewform?usp=pp_url&entry.123456=HOTEN&entry.234567=MSNV...`
4. Copy từng mã `entry.xxxxxxx` tương ứng điền vào mục `googleForm.entries` trong `js/config.js`.

### Bước 3: Chọn chế độ gửi trong `js/config.js`
- **Chế độ gửi trực tiếp ngay trên web (`mode: "direct"` – Khuyên dùng):**
  - Đổi đuôi `/viewform` của link Google Form thành `/formResponse` và dán vào `formResponseUrl`.
  - Khi nhân viên bấm **ĐĂNG KÝ HỘI THAO** trong popup trên web, dữ liệu sẽ tự động gửi thẳng về Google Form (và đổ về Google Sheets của BTC) mà không cần rời khỏi trang.
- **Chế độ mở Google Form đã điền sẵn (`mode: "prefill"`):**
  - Dán link `/viewform` vào `viewFormUrl`. Khi bấm gửi, trình duyệt mở tab Google Form đã điền sẵn toàn bộ dữ liệu để nhân viên kiểm tra và bấm Submit.

---

## 4. Thay hình ảnh phần quà, file PDF thể lệ, số Zalo & lịch thi đấu

Tất cả đều chỉnh trong **1 file duy nhất `js/config.js`**:
- **Ảnh phần quà rút thăm:** Đặt ảnh vào `assets/images/prizes/` rồi điền tên file vào mục `prizeImages` (ví dụ: `dacBiet: "assets/images/prizes/may-giat.png"`).
- **File PDF thể lệ đầy đủ:** Đặt file PDF vào `assets/docs/` rồi điền đường dẫn vào `rulesPdfUrl` (ví dụ: `"assets/docs/the-le-hoi-thao-mpe-2027.pdf"`).
- **Số Zalo liên hệ:** Cập nhật `display` và `zaloPhone` trong mục `contacts`.
- **Danh sách VĐV & lịch thi đấu (trước ngày 10/01/2027):** Thêm dữ liệu vào mảng `athleteSchedule["cum-1"]`, `["cum-2"]`, `["cum-3"]`, `["cum-4"]`, `["ket-qua"]` theo mẫu sẵn có trong `js/config.js`.
