/**
 * CẤU HÌNH LANDING PAGE HỘI THAO & TẤT NIÊN MPE 2027
 * ------------------------------------------------------------------
 * File này tách riêng các cấu hình (Google Form, hình ảnh quà tặng,
 * danh sách VĐV) để khách hàng / IT MPE dễ dàng tự cập nhật mà không
 * cần chỉnh sửa mã nguồn giao diện.
 */
window.MPE_CONFIG = {
  // 1. Thời gian đếm ngược đến ngày sự kiện (ISO 8601, múi giờ Việt Nam +07:00)
  eventStartISO: "2027-01-16T06:00:00+07:00",

  // 2. Cấu hình gửi Form Popup đăng ký sang Google Form
  googleForm: {
    // Chế độ gửi:
    // - "direct": Gửi trực tiếp từ popup vào Google Form (đổ tự động vào Google Sheets)
    // - "prefill": Mở Google Form với dữ liệu đã điền sẵn để người dùng bấm Gửi xác nhận
    // - "demo": Chế độ chạy thử khi chưa gắn link Google Form thật
    mode: "demo",

    // URL formResponse khi dùng mode "direct"
    // Ví dụ: "https://docs.google.com/forms/d/e/1FAIpQLSeXXXXXXX/formResponse"
    formResponseUrl: "",

    // URL viewform khi dùng mode "prefill"
    // Ví dụ: "https://docs.google.com/forms/d/e/1FAIpQLSeXXXXXXX/viewform"
    viewFormUrl: "",

    // Mã entry.xxxxxxx tương ứng từng câu hỏi trong Google Form
    // (Xem hướng dẫn lấy mã entry trong file HUONG_DAN_BAN_GIAO.md)
    entries: {
      fullName: "entry.1000001",       // Họ và tên
      employeeId: "entry.1000002",     // Mã số nhân viên
      department: "entry.1000003",     // Phòng ban
      phone: "entry.1000004",          // Số điện thoại / Zalo
      cum1: "entry.1000005",           // Môn đăng ký Cụm 1
      cum2: "entry.1000006",           // Môn đăng ký Cụm 2
      cum3: "entry.1000007",           // Môn đăng ký Cụm 3
      cum4: "entry.1000008",           // Môn đăng ký Cụm 4
      teammate: "entry.1000009",       // Tên đồng đội (nếu có)
      transport: "entry.1000010"       // Phương tiện di chuyển
    }
  },

  // 3. Hình ảnh phần quà rút thăm trúng thưởng
  // Khi có ảnh thật, lưu vào thư mục assets/images/prizes/ và điền đường dẫn vào đây.
  // Để trống "" sẽ giữ nguyên biểu tượng gọn gàng như bản demo.
  prizeImages: {
    dacBiet: "",     // Ví dụ: "assets/images/prizes/may-giat.png"
    giaiNhat: "",    // Ví dụ: "assets/images/prizes/tivi-samsung-43.png"
    giaiNhi: "",     // Ví dụ: "assets/images/prizes/noi-chien-locknlock.png"
    giaiBa: "",      // Ví dụ: "assets/images/prizes/noi-com-sharp.png"
    giaiTu: "",      // Ví dụ: "assets/images/prizes/quat-dung.png"
    khuyenKhich: ""  // Ví dụ: "assets/images/prizes/den-ban-mpe-tl5.png"
  },

  // 4. Danh sách VĐV & Lịch thi đấu (Cập nhật trước ngày 10/01/2027)
  // Khi chưa có dữ liệu (mảng rỗng []), trang sẽ hiển thị thông báo mặc định.
  // Khi cần cập nhật, thêm các mục dạng: { time: "09h00", sport: "Bóng đá nữ", match: "Đội A vs Đội B", venue: "Sân bóng đá Xuyên Á" }
  athleteSchedule: {
    "cum-1": [],
    "cum-2": [],
    "cum-3": [],
    "cum-4": [],
    "ket-qua": []
  }
};
