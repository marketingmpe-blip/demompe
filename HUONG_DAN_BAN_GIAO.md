# Hướng dẫn triển khai & bàn giao – Landing Page Hội Thao & Tất Niên MPE 2027

Bộ mã nguồn được xây dựng bằng **HTML5 / CSS3 / JavaScript thuần**, tối ưu cho cả **máy tính (Desktop)** và **điện thoại (Mobile)**, **không cần cài đặt Node.js hay chạy lệnh build**.

## 1. Cấu trúc thư mục

```text
mpe-2027-landing/
├── index.html                 # Trang chính (đầy đủ thể lệ 15 môn, sơ đồ chính thức, popup kết nối Google Form)
├── css/
│   └── style.css              # Giao diện Desktop & Mobile responsive
├── js/
│   ├── config.js              # FILE CẤU HÌNH (đã gắn sẵn 2 link Google Form & Google Sheet cố định)
│   └── main.js                # Đếm ngược, gửi Google Form theo nhánh, đọc live Google Sheet, phóng to sơ đồ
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

## 2. Cách Deploy lên hosting / subdomain

- **Hosting truyền thống / Subdomain (ví dụ `hoithao.mpe.com.vn` hoặc `event.mpe.com.vn`):**
  Giải nén file `.zip` và copy toàn bộ các file bên trong `mpe-2027-landing/` vào thư mục gốc (*Document Root*) của subdomain sao cho `index.html` nằm ngoài cùng. Bật HTTPS (SSL) cho subdomain.
- **GitHub Pages / Cloudflare Pages / Netlify:**
  Đẩy toàn bộ nội dung trong `mpe-2027-landing/` lên nhánh `main` (hoặc kéo thả trực tiếp thư mục lên bảng điều khiển).

---

## 3. Liên kết Google Form & Google Sheet (Đã cấu hình sẵn)

Trong `js/config.js` đã liên kết sẵn 2 đường dẫn cố định của chương trình:
- **Gửi đăng ký (`googleForm`):** Popup trên web khớp đủ 18 câu hỏi (24 phòng ban, tên đồng đội, vợt Pickleball/Cầu lông, tên bài hát Giọng ca vàng) và gửi trực tiếp về Google Form (`mode: "direct"`).
- **Đọc danh sách VĐV (`googleSheet`):** Mục *Danh sách VĐV & lịch thi đấu* tự động đọc tab `Form Responses 1` từ Google Sheet công khai để hiển thị theo từng cụm (**Cụm 1 – Cụm 4**), tuyệt đối **không hiển thị cột Số điện thoại/Zalo**.
  - Mặc định `requireApprovalColumnT: false` (hiển thị ngay danh sách đã đăng ký).
  - Nếu BTC muốn bật duyệt theo cột `T` (`Column 19`) trên Sheet, chỉ cần đổi `requireApprovalColumnT: true` trong `js/config.js` — khi đó chỉ các dòng có chữ `Đã duyệt` hoặc `OK` ở cột `T` mới hiển thị trên web.

---

## 4. Thay ảnh phần quà & cập nhật tab Kết quả

Chỉnh trực tiếp trong `js/config.js`:
- **Ảnh phần quà rút thăm:** Đặt ảnh vào `assets/images/prizes/` rồi điền tên file vào mục `prizeImages`.
- **Tab Kết quả:** Điền danh sách kết quả vào mảng `athleteSchedule["ket-qua"]` theo mẫu sẵn có.
