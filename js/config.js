/**
 * CẤU HÌNH LANDING PAGE HỘI THAO & TẤT NIÊN MPE 2027
 * ------------------------------------------------------------------
 * Đã liên kết sẵn với 2 đường dẫn cố định Google Form & Google Sheet
 * của chương trình (chỉ đọc dữ liệu công khai, không thay đổi cấu trúc
 * của 2 link gốc).
 */
window.MPE_CONFIG = {
  // 1. Thời gian đếm ngược đến ngày sự kiện (ISO 8601, múi giờ Việt Nam +07:00)
  eventStartISO: "2027-01-16T06:00:00+07:00",

  // 2. Liên kết cố định Google Form đăng ký (12 phần rẽ nhánh / 18 câu hỏi)
  googleForm: {
    mode: "direct",
    formResponseUrl:
      "https://docs.google.com/forms/d/e/1FAIpQLSdzlLigUVomai7zLA6nMagQOgWXsLIX2gWBMOlQfn70EZAUyQ/formResponse",
    viewFormUrl:
      "https://docs.google.com/forms/d/e/1FAIpQLSdzlLigUVomai7zLA6nMagQOgWXsLIX2gWBMOlQfn70EZAUyQ/viewform",
    entries: {
      fullName: "entry.2092238618",            // HỌ VÀ TÊN
      phone: "entry.1134872803",               // SỐ ĐIỆN THOẠI/SỐ ZALO (chỉ số)
      employeeId: "entry.1556369182",          // MÃ SỐ NHÂN VIÊN
      department: "entry.479301265",           // BỘ PHẬN PHÒNG BAN (24 lựa chọn)
      cum1: "entry.1654063184",                // CỤM 1
      pickleballTeammate: "entry.230879515",   // Đồng đội Pickleball
      pickleballRacket: "entry.1340391589",    // Vợt Pickleball
      cum2: "entry.1148831708",                // CỤM 2
      singingDept: "entry.1103239891",         // Đại diện phòng ban (Giọng ca vàng)
      singingSong: "entry.85659574",           // Tên bài hát (Giọng ca vàng)
      bidaLibreTeammate: "entry.246398654",    // Đồng đội Bida Libre
      cum3: "entry.2033190357",                // CỤM 3
      bidaPoolTeammate: "entry.339267348",     // Đồng đội Bida Pool
      banhLacTeammate: "entry.1887625679",     // Đồng đội Banh lắc
      cum4: "entry.1385615531",                // CỤM 4
      tennisTeammate: "entry.1121102240",      // Đồng đội Tennis
      cauLongTeammate: "entry.1582451381",     // Đồng đội Cầu lông
      cauLongRacket: "entry.1013012385"        // Vợt Cầu lông
    }
  },

  // 3. Liên kết cố định Google Sheet (chỉ đọc để hiển thị Danh sách VĐV lên web)
  googleSheet: {
    csvUrl:
      "https://docs.google.com/spreadsheets/d/1aSOs8M5ZcGFAU-XMGpqD6RnC8bJHhpOi4xOpupHYsI4/gviz/tq?tqx=out:csv&sheet=Form%20Responses%201",
    // Đặt true nếu muốn chỉ hiển thị các dòng đã gõ "Đã duyệt" (hoặc "OK") ở cột T (Column 19)
    // Đặt false để tự động hiển thị ngay tất cả VĐV đã đăng ký trong Sheet
    requireApprovalColumnT: false
  },

  // 4. Hình ảnh phần quà rút thăm trúng thưởng
  // Khi có ảnh thật, lưu vào assets/images/prizes/ và điền đường dẫn vào đây.
  prizeImages: {
    dacBiet: "",
    giaiNhat: "",
    giaiNhi: "",
    giaiBa: "",
    giaiTu: "",
    khuyenKhich: ""
  },

  // 5. Dữ liệu tĩnh cho tab Kết quả (hoặc dự phòng khi không kết nối được Google Sheet)
  athleteSchedule: {
    "cum-1": [],
    "cum-2": [],
    "cum-3": [],
    "cum-4": [],
    "ket-qua": []
  }
};
