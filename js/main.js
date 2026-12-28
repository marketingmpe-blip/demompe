(function () {
  "use strict";

  const config = window.MPE_CONFIG || {};
  const GIONG_CA_VANG_VALUE =
    "GIỌNG CA VÀNG (thi sơ loại buổi sáng, 5 người vào chung kết sẽ diễn lúc 18h00 - 21h00)";

  /* ================= 1. STICKY HEADER & MOBILE MENU ================= */
  const siteHeader = document.getElementById("siteHeader");
  const menuToggleBtn = document.getElementById("menuToggleBtn");
  const mobileNavDrawer = document.getElementById("mobileNavDrawer");

  function syncHeaderScroll() {
    if (!siteHeader) return;
    siteHeader.classList.toggle("is-scrolled", window.scrollY > 40);
  }

  window.addEventListener("scroll", syncHeaderScroll, { passive: true });
  syncHeaderScroll();

  function setMobileMenu(open) {
    if (!menuToggleBtn || !mobileNavDrawer) return;
    menuToggleBtn.setAttribute("aria-expanded", String(open));
    mobileNavDrawer.hidden = !open;
  }

  if (menuToggleBtn && mobileNavDrawer) {
    menuToggleBtn.addEventListener("click", function () {
      const isOpen = menuToggleBtn.getAttribute("aria-expanded") === "true";
      setMobileMenu(!isOpen);
    });

    mobileNavDrawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMobileMenu(false);
      });
    });

    document.addEventListener("click", function (event) {
      if (!mobileNavDrawer.hidden && !siteHeader.contains(event.target)) {
        setMobileMenu(false);
      }
    });
  }

  /* ================= 2. LIVE COUNTDOWN TIMER ================= */
  const cdDays = document.getElementById("cdDays");
  const cdHours = document.getElementById("cdHours");
  const cdMinutes = document.getElementById("cdMinutes");
  const cdSeconds = document.getElementById("cdSeconds");
  const targetTime = new Date(config.eventStartISO || "2027-01-16T06:00:00+07:00").getTime();

  function pad2(num) {
    return String(Math.max(0, num)).padStart(2, "0");
  }

  function updateCountdown() {
    const now = Date.now();
    const diff = Math.max(0, targetTime - now);
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    if (cdDays) cdDays.textContent = pad2(days);
    if (cdHours) cdHours.textContent = pad2(hours);
    if (cdMinutes) cdMinutes.textContent = pad2(minutes);
    if (cdSeconds) cdSeconds.textContent = pad2(seconds);
  }

  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  /* ================= 3. HYDRATE PRIZE IMAGES FROM CONFIG ================= */
  if (config.prizeImages) {
    document.querySelectorAll(".lucky-visual[data-prize-key]").forEach(function (box) {
      const key = box.getAttribute("data-prize-key");
      const src = config.prizeImages[key];
      if (src) {
        const img = document.createElement("img");
        img.src = src;
        img.alt = box.closest(".lucky-card")?.querySelector(".lucky-name")?.textContent || "";
        img.className = "lucky-photo";
        img.loading = "lazy";
        box.innerHTML = "";
        box.appendChild(img);
      }
    });
  }

  /* ================= 3B. COLLAPSIBLE SPORT RULES (THẢ LỚN + BẤM TỪNG MÔN) ================= */
  const rulesMasterBox = document.getElementById("rulesMasterBox");
  const rulesMasterToggle = document.getElementById("rulesMasterToggle");
  const rulesMasterPanel = document.getElementById("rulesMasterPanel");
  const sportCards = document.querySelectorAll(".sport-card");

  function setMasterRulesOpen(open) {
    if (!rulesMasterBox || !rulesMasterToggle || !rulesMasterPanel) return;
    rulesMasterBox.classList.toggle("is-open", open);
    rulesMasterToggle.setAttribute("aria-expanded", String(open));
    rulesMasterPanel.hidden = !open;
  }

  if (rulesMasterToggle) {
    rulesMasterToggle.addEventListener("click", function () {
      const willOpen = !rulesMasterBox.classList.contains("is-open");
      setMasterRulesOpen(willOpen);
    });
  }

  // Khi bấm "Thể lệ" trên menu hoặc "XEM THỂ LỆ" ở banner → tự mở khung thả lớn
  document.querySelectorAll('a[href="#the-le"]').forEach(function (link) {
    link.addEventListener("click", function () {
      setMasterRulesOpen(true);
    });
  });

  function setSportCardOpen(card, open) {
    if (!card) return;
    const toggleBtn = card.querySelector(".sport-card-toggle");
    const bodyEl = card.querySelector(".sport-card-body");
    if (!toggleBtn || !bodyEl) return;
    card.classList.toggle("is-open", open);
    toggleBtn.setAttribute("aria-expanded", String(open));
    bodyEl.hidden = !open;
  }

  sportCards.forEach(function (card) {
    const toggleBtn = card.querySelector(".sport-card-toggle");
    if (!toggleBtn) return;
    toggleBtn.addEventListener("click", function () {
      const willOpen = !card.classList.contains("is-open");
      setSportCardOpen(card, willOpen);
    });
  });

  document.querySelectorAll(".js-jump-sport").forEach(function (link) {
    link.addEventListener("click", function (event) {
      const targetId = (link.getAttribute("href") || "").replace(/^#/, "");
      const targetCard = targetId ? document.getElementById(targetId) : null;
      if (!targetCard) return;
      event.preventDefault();
      setMasterRulesOpen(true);
      setSportCardOpen(targetCard, true);
      window.setTimeout(function () {
        targetCard.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 40);
    });
  });

  /* ================= 4. LIVE GOOGLE SHEET ATHLETE LIST (READ-ONLY CSV) ================= */
  const scheduleTabs = document.querySelectorAll(".schedule-tab");
  const schedulePanel = document.getElementById("schedulePanel");
  const refreshSheetBtn = document.getElementById("refreshSheetBtn");

  const baseTabLabels = {
    "cum-1": "Cụm 1",
    "cum-2": "Cụm 2",
    "cum-3": "Cụm 3",
    "cum-4": "Cụm 4",
    "ket-qua": "Kết quả"
  };

  let activeTabKey = "cum-1";
  let liveSheetData = {
    "cum-1": [],
    "cum-2": [],
    "cum-3": [],
    "cum-4": [],
    "ket-qua": []
  };
  let sheetLoaded = false;

  function parseCsv(text) {
    const rows = [];
    let row = [];
    let field = "";
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const next = text[i + 1];

      if (inQuotes) {
        if (ch === '"' && next === '"') {
          field += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          field += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        row.push(field.trim());
        field = "";
      } else if (ch === "\r" && next === "\n") {
        row.push(field.trim());
        rows.push(row);
        row = [];
        field = "";
        i++;
      } else if (ch === "\n") {
        row.push(field.trim());
        rows.push(row);
        row = [];
        field = "";
      } else {
        field += ch;
      }
    }

    if (field.length > 0 || row.length > 0) {
      row.push(field.trim());
      rows.push(row);
    }

    return rows;
  }

  function isParticipating(val) {
    if (!val) return false;
    const upper = val.trim().toUpperCase();
    return upper.length > 0 && !upper.startsWith("KHÔNG THAM GIA");
  }

  function cleanSportName(raw) {
    if (!raw) return "";
    const trimmed = raw.trim();
    if (trimmed.toUpperCase().startsWith("GIỌNG CA VÀNG")) {
      return "Giọng ca vàng MPE";
    }
    const map = {
      "BÓNG ĐÁ NỮ": "Bóng đá nữ",
      "PICKLE BALL": "Pickleball",
      "GOLF": "Đánh golf",
      "BÓNG RỔ": "Bóng rổ",
      "BÓNG BÀN": "Bóng bàn",
      "BIDA LIBRE": "Bida Libre",
      "CỜ TƯỚNG": "Cờ tướng",
      "BIDA POOL": "Bida Pool",
      "BANH LẮC": "Banh lắc",
      "CỜ VUA": "Cờ vua",
      "NÂNG TẠ/HÍT XÀ/HÍT ĐẤT": "Nâng tạ / Hít xà / Hít đất",
      "BÓNG ĐÁ NAM": "Bóng đá nam",
      "CẦU LÔNG": "Cầu lông",
      "TENNIS": "Tennis"
    };
    return map[trimmed.toUpperCase()] || trimmed;
  }

  function formatNote(prefix, rawVal) {
    const v = (rawVal || "").trim();
    if (!v || v.toUpperCase() === "KHÔNG" || v.toUpperCase() === "KHONG") {
      return prefix === "Đồng đội" ? "BTC ghép cặp" : "";
    }
    return prefix + ": " + v;
  }

  function isRowApproved(row) {
    const requireApproval = Boolean(config.googleSheet && config.googleSheet.requireApprovalColumnT);
    if (!requireApproval) return true;
    const status = String(row[19] || "").trim().toLowerCase();
    return status.includes("duyệt") || status === "ok" || status === "x" || status === "1" || status === "true";
  }

  function updateTabCounts() {
    scheduleTabs.forEach(function (btn) {
      const key = btn.getAttribute("data-tab");
      const base = baseTabLabels[key] || key;
      const list = liveSheetData[key] || [];
      btn.textContent = list.length > 0 ? base + " (" + list.length + ")" : base;
    });
  }

  function renderScheduleTab(tabKey) {
    if (!schedulePanel) return;
    activeTabKey = tabKey;

    const sheetRows = liveSheetData[tabKey] || [];
    const fallbackRows = (config.athleteSchedule && config.athleteSchedule[tabKey]) || [];

    if (sheetRows.length > 0) {
      const tbodyHtml = sheetRows
        .map(function (item, idx) {
          return (
            "<tr>" +
            '<td class="col-stt">' + (idx + 1) + "</td>" +
            '<td class="col-name"><strong>' + escapeHtml(item.name) + "</strong></td>" +
            '<td class="col-dept">' + escapeHtml(item.department) + "</td>" +
            '<td class="col-sport"><span class="sport-tag-inline">' + escapeHtml(item.sport) + "</span></td>" +
            '<td class="col-note">' + escapeHtml(item.note || "–") + "</td>" +
            "</tr>"
          );
        })
        .join("");

      schedulePanel.innerHTML =
        '<p class="schedule-count-line">Tổng số đăng ký ' +
        escapeHtml(baseTabLabels[tabKey] || "") +
        ": <strong>" +
        sheetRows.length +
        "</strong> vận động viên</p>" +
        '<div class="schedule-table-scroll">' +
        '<table class="schedule-data-table">' +
        "<thead><tr><th>STT</th><th>Họ và tên</th><th>Bộ phận / Phòng ban</th><th>Môn thi</th><th>Đồng đội / Ghi chú</th></tr></thead>" +
        "<tbody>" +
        tbodyHtml +
        "</tbody>" +
        "</table>" +
        "</div>";
      return;
    }

    if (fallbackRows.length > 0) {
      const tableRowsHtml = fallbackRows
        .map(function (row) {
          return (
            "<tr>" +
            "<td>" + escapeHtml(row.time || "") + "</td>" +
            "<td>" + escapeHtml(row.sport || "") + "</td>" +
            "<td>" + escapeHtml(row.match || "") + "</td>" +
            "<td>" + escapeHtml(row.venue || "") + "</td>" +
            "</tr>"
          );
        })
        .join("");

      schedulePanel.innerHTML =
        '<div class="schedule-table-scroll">' +
        '<table class="schedule-data-table">' +
        "<thead><tr><th>Giờ</th><th>Môn thi</th><th>Trận đấu / VĐV</th><th>Địa điểm</th></tr></thead>" +
        "<tbody>" + tableRowsHtml + "</tbody>" +
        "</table></div>";
      return;
    }

    schedulePanel.innerHTML =
      '<h3 class="schedule-status-title">Cập nhật trước ngày 10/01/2027</h3>' +
      '<p class="schedule-status-desc">Danh sách vận động viên, kết quả bốc thăm chia cặp và giờ thi đấu chi tiết từng cụm sẽ được đăng tại đây.</p>';
  }

  function loadAthletesFromGoogleSheet(forceRefresh) {
    const csvUrl = config.googleSheet && config.googleSheet.csvUrl;
    if (!csvUrl) {
      renderScheduleTab(activeTabKey);
      return;
    }

    if (refreshSheetBtn) {
      refreshSheetBtn.disabled = true;
      refreshSheetBtn.textContent = "Đang tải...";
    }

    const fetchUrl = forceRefresh
      ? csvUrl + (csvUrl.includes("?") ? "&" : "?") + "_t=" + Date.now()
      : csvUrl;

    fetch(fetchUrl, { method: "GET", mode: "cors" })
      .then(function (resp) {
        if (!resp.ok) throw new Error("HTTP " + resp.status);
        return resp.text();
      })
      .then(function (csvText) {
        const rows = parseCsv(csvText);
        const grouped = {
          "cum-1": [],
          "cum-2": [],
          "cum-3": [],
          "cum-4": [],
          "ket-qua": []
        };

        // Bỏ dòng tiêu đề (row 0); TUYỆT ĐỐI không đọc/hiển thị cột C (index 2: SĐT/Zalo)
        for (let i = 1; i < rows.length; i++) {
          const r = rows[i];
          const fullName = (r[1] || "").trim();
          const department = (r[4] || "").trim();
          if (!fullName || !isRowApproved(r)) continue;

          // Cụm 1 (col F = 5; Pickleball teammate col G = 6)
          if (isParticipating(r[5])) {
            const sport1 = cleanSportName(r[5]);
            const isPickle = r[5].toUpperCase().includes("PICKLE");
            grouped["cum-1"].push({
              name: fullName,
              department: department,
              sport: sport1,
              note: isPickle ? formatNote("Đồng đội", r[6]) : ""
            });
          }

          // Cụm 2 (col H = 7; Bài hát col I = 8; Bida Libre teammate col J = 9)
          if (isParticipating(r[7])) {
            const sport2 = cleanSportName(r[7]);
            const upper2 = r[7].toUpperCase();
            let note2 = "";
            if (upper2.includes("GIỌNG CA VÀNG")) {
              note2 = formatNote("Bài hát", r[8]);
            } else if (upper2.includes("BIDA LIBRE")) {
              note2 = formatNote("Đồng đội", r[9]);
            }
            grouped["cum-2"].push({
              name: fullName,
              department: department,
              sport: sport2,
              note: note2
            });
          }

          // Cụm 3 (col K = 10; Bida Pool / Banh lắc teammate col L=11, M=12)
          if (isParticipating(r[10])) {
            const sport3 = cleanSportName(r[10]);
            const upper3 = r[10].toUpperCase();
            const isDoubles3 = upper3.includes("BIDA POOL") || upper3.includes("BANH LẮC");
            grouped["cum-3"].push({
              name: fullName,
              department: department,
              sport: sport3,
              note: isDoubles3 ? formatNote("Đồng đội", r[11] || r[12]) : ""
            });
          }

          // Cụm 4 (col N = 13; Cầu lông / Tennis teammate col O=14, P=15)
          if (isParticipating(r[13])) {
            const sport4 = cleanSportName(r[13]);
            const upper4 = r[13].toUpperCase();
            const isDoubles4 = upper4.includes("CẦU LÔNG") || upper4.includes("TENNIS");
            grouped["cum-4"].push({
              name: fullName,
              department: department,
              sport: sport4,
              note: isDoubles4 ? formatNote("Đồng đội", r[14] || r[15]) : ""
            });
          }
        }

        liveSheetData = grouped;
        sheetLoaded = true;
        updateTabCounts();
        renderScheduleTab(activeTabKey);
      })
      .catch(function () {
        if (!sheetLoaded) {
          renderScheduleTab(activeTabKey);
        }
      })
      .finally(function () {
        if (refreshSheetBtn) {
          refreshSheetBtn.disabled = false;
          refreshSheetBtn.textContent = "Làm mới danh sách";
        }
      });
  }

  scheduleTabs.forEach(function (tabBtn) {
    tabBtn.addEventListener("click", function () {
      const tabKey = tabBtn.getAttribute("data-tab");
      scheduleTabs.forEach(function (btn) {
        const isActive = btn === tabBtn;
        btn.classList.toggle("is-active", isActive);
        btn.setAttribute("aria-selected", String(isActive));
      });
      renderScheduleTab(tabKey);
    });
  });

  if (refreshSheetBtn) {
    refreshSheetBtn.addEventListener("click", function () {
      loadAthletesFromGoogleSheet(true);
    });
  }

  loadAthletesFromGoogleSheet(false);

  /* ================= 5. MODAL HELPERS (LIGHTBOX SƠ ĐỒ & POPUP ĐĂNG KÝ) ================= */
  const mapLightboxModal = document.getElementById("mapLightboxModal");
  const registerModal = document.getElementById("registerModal");
  const venueMapZoomBtn = document.getElementById("venueMapZoomBtn");

  function openModal(modalEl) {
    if (!modalEl) return;
    modalEl.hidden = false;
    modalEl.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
  }

  function closeAllModals() {
    [mapLightboxModal, registerModal].forEach(function (modalEl) {
      if (!modalEl) return;
      modalEl.hidden = true;
      modalEl.setAttribute("aria-hidden", "true");
    });
    document.body.classList.remove("modal-open");
  }

  if (venueMapZoomBtn && mapLightboxModal) {
    venueMapZoomBtn.addEventListener("click", function () {
      openModal(mapLightboxModal);
    });
  }

  document.querySelectorAll(".js-close-modal").forEach(function (btn) {
    btn.addEventListener("click", closeAllModals);
  });

  [mapLightboxModal, registerModal].forEach(function (backdrop) {
    if (!backdrop) return;
    backdrop.addEventListener("click", function (event) {
      if (event.target === backdrop) {
        closeAllModals();
      }
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeAllModals();
      setMobileMenu(false);
    }
  });

  /* ================= 6. REGISTRATION POPUP -> FIXED GOOGLE FORM ================= */
  const registerForm = document.getElementById("registerForm");
  const registerFormError = document.getElementById("registerFormError");
  const registerSuccessState = document.getElementById("registerSuccessState");
  const registerSuccessMsg = document.getElementById("registerSuccessMsg");
  const registerSummaryBox = document.getElementById("registerSummaryBox");
  const submitRegisterBtn = document.getElementById("submitRegisterBtn");

  const regCum1 = document.getElementById("regCum1");
  const regCum2 = document.getElementById("regCum2");
  const regCum3 = document.getElementById("regCum3");
  const regCum4 = document.getElementById("regCum4");

  const subPickleball = document.getElementById("subPickleball");
  const subBidaLibre = document.getElementById("subBidaLibre");
  const subGiongCaVang = document.getElementById("subGiongCaVang");
  const subBidaPool = document.getElementById("subBidaPool");
  const subBanhLac = document.getElementById("subBanhLac");
  const subCauLong = document.getElementById("subCauLong");
  const subTennis = document.getElementById("subTennis");

  function syncConditionalSubfields() {
    const c1 = regCum1 ? regCum1.value : "";
    const c2 = regCum2 ? regCum2.value : "";
    const c3 = regCum3 ? regCum3.value : "";
    const c4 = regCum4 ? regCum4.value : "";

    if (subPickleball) subPickleball.hidden = c1 !== "PICKLE BALL";
    if (subBidaLibre) subBidaLibre.hidden = c2 !== "BIDA LIBRE";
    if (subGiongCaVang) subGiongCaVang.hidden = c2 !== GIONG_CA_VANG_VALUE;
    if (subBidaPool) subBidaPool.hidden = c3 !== "BIDA POOL";
    if (subBanhLac) subBanhLac.hidden = c3 !== "BANH LẮC";
    if (subCauLong) subCauLong.hidden = c4 !== "CẦU LÔNG";
    if (subTennis) subTennis.hidden = c4 !== "TENNIS";
  }

  [regCum1, regCum2, regCum3, regCum4].forEach(function (sel) {
    if (sel) sel.addEventListener("change", syncConditionalSubfields);
  });

  function openRegisterModal() {
    closeAllModals();
    setMobileMenu(false);

    if (registerForm) registerForm.hidden = false;
    if (registerSuccessState) registerSuccessState.hidden = true;
    if (registerFormError) {
      registerFormError.hidden = true;
      registerFormError.textContent = "";
    }
    syncConditionalSubfields();

    openModal(registerModal);
    window.setTimeout(function () {
      document.getElementById("regFullName")?.focus();
    }, 60);
  }

  document.querySelectorAll(".js-open-register").forEach(function (btn) {
    btn.addEventListener("click", openRegisterModal);
  });

  function showFormError(msg) {
    if (!registerFormError) return;
    registerFormError.textContent = msg;
    registerFormError.hidden = false;
  }

  function normalizeTeammate(val) {
    const v = (val || "").trim();
    return v.length >= 2 ? v : "KHÔNG";
  }

  function buildFormSubmissionParams(payload, entries) {
    const params = new URLSearchParams();
    const pages = [0, 1];

    // Page 0: Thông tin cơ bản
    params.append(entries.fullName, payload.fullName);
    params.append(entries.phone, payload.phone);
    params.append(entries.employeeId, payload.employeeId);
    params.append(entries.department, payload.department);

    // Page 1: Cụm 1 (+ Page 2 nếu Pickleball)
    params.append(entries.cum1, payload.cum1);
    if (payload.cum1 === "PICKLE BALL") {
      pages.push(2);
      params.append(entries.pickleballTeammate, payload.pickleballTeammate);
      params.append(entries.pickleballRacket, payload.pickleballRacket);
    }

    // Page 3: Cụm 2 (+ Page 4 nếu Giọng ca vàng, + Page 5 nếu Bida Libre)
    pages.push(3);
    params.append(entries.cum2, payload.cum2);
    if (payload.cum2 === GIONG_CA_VANG_VALUE) {
      pages.push(4);
      if (payload.singingDept) {
        params.append(entries.singingDept, payload.singingDept);
      }
      params.append(entries.singingSong, payload.singingSong);
    } else if (payload.cum2 === "BIDA LIBRE") {
      pages.push(5);
      params.append(entries.bidaLibreTeammate, payload.bidaLibreTeammate);
    }

    // Page 6: Cụm 3 (+ Page 7 nếu Bida Pool, + Page 8 nếu Banh lắc)
    pages.push(6);
    params.append(entries.cum3, payload.cum3);
    if (payload.cum3 === "BIDA POOL") {
      pages.push(7);
      params.append(entries.bidaPoolTeammate, payload.bidaPoolTeammate);
    } else if (payload.cum3 === "BANH LẮC") {
      pages.push(8);
      params.append(entries.banhLacTeammate, payload.banhLacTeammate);
    }

    // Page 9: Cụm 4 (+ Page 10 nếu Tennis, + Page 11 nếu Cầu lông)
    pages.push(9);
    params.append(entries.cum4, payload.cum4);
    if (payload.cum4 === "TENNIS") {
      pages.push(10);
      params.append(entries.tennisTeammate, payload.tennisTeammate);
    } else if (payload.cum4 === "CẦU LÔNG") {
      pages.push(11);
      params.append(entries.cauLongTeammate, payload.cauLongTeammate);
      params.append(entries.cauLongRacket, payload.cauLongRacket);
    }

    params.append("fvv", "1");
    params.append("pageHistory", pages.join(","));
    return params;
  }

  function renderSuccessScreen(payload, message) {
    const chosenSports = [];
    if (isParticipating(payload.cum1)) chosenSports.push("Cụm 1: " + cleanSportName(payload.cum1));
    if (isParticipating(payload.cum2)) chosenSports.push("Cụm 2: " + cleanSportName(payload.cum2));
    if (isParticipating(payload.cum3)) chosenSports.push("Cụm 3: " + cleanSportName(payload.cum3));
    if (isParticipating(payload.cum4)) chosenSports.push("Cụm 4: " + cleanSportName(payload.cum4));

    if (registerForm) registerForm.hidden = true;
    if (registerSuccessState) registerSuccessState.hidden = false;
    if (registerSuccessMsg) registerSuccessMsg.textContent = message;

    if (registerSummaryBox) {
      registerSummaryBox.innerHTML =
        "<div><strong>Họ và tên:</strong> " + escapeHtml(payload.fullName) + "</div>" +
        "<div><strong>Mã số nhân viên:</strong> " + escapeHtml(payload.employeeId) + "</div>" +
        "<div><strong>Bộ phận / Phòng ban:</strong> " + escapeHtml(payload.department) + "</div>" +
        "<div><strong>SĐT / Zalo:</strong> " + escapeHtml(payload.phone) + "</div>" +
        "<div><strong>Môn đăng ký (" + chosenSports.length + "/4):</strong> " + escapeHtml(chosenSports.join(" | ")) + "</div>";
    }
  }

  if (registerForm) {
    registerForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (registerFormError) {
        registerFormError.hidden = true;
        registerFormError.textContent = "";
      }

      const rawPhone = (document.getElementById("regPhone")?.value || "").replace(/[\s.-]/g, "");
      const payload = {
        fullName: (document.getElementById("regFullName")?.value || "").trim(),
        phone: rawPhone,
        employeeId: (document.getElementById("regEmployeeId")?.value || "").trim(),
        department: (document.getElementById("regDepartment")?.value || "").trim(),
        cum1: regCum1 ? regCum1.value : "KHÔNG THAM GIA",
        pickleballTeammate: normalizeTeammate(document.getElementById("regPickleballTeammate")?.value),
        pickleballRacket: document.getElementById("regPickleballRacket")?.value || "Sử dụng vợt BTC chuẩn bị",
        cum2: regCum2 ? regCum2.value : "KHÔNG THAM GIA CỤM 2",
        singingDept: (document.getElementById("regSingingDept")?.value || "").trim(),
        singingSong: (document.getElementById("regSingingSong")?.value || "").trim(),
        bidaLibreTeammate: normalizeTeammate(document.getElementById("regBidaLibreTeammate")?.value),
        cum3: regCum3 ? regCum3.value : "KHÔNG THAM GIA CỤM 3",
        bidaPoolTeammate: normalizeTeammate(document.getElementById("regBidaPoolTeammate")?.value),
        banhLacTeammate: normalizeTeammate(document.getElementById("regBanhLacTeammate")?.value),
        cum4: regCum4 ? regCum4.value : "KHÔNG THAM GIA CỤM 4",
        tennisTeammate: normalizeTeammate(document.getElementById("regTennisTeammate")?.value),
        cauLongTeammate: normalizeTeammate(document.getElementById("regCauLongTeammate")?.value),
        cauLongRacket: document.getElementById("regCauLongRacket")?.value || "Sử dụng vợt BTC chuẩn bị"
      };

      if (!payload.fullName || !payload.phone || !payload.employeeId || !payload.department) {
        showFormError("Vui lòng điền đầy đủ Họ và tên, Số điện thoại / Zalo, Mã số nhân viên và chọn Bộ phận / Phòng ban.");
        return;
      }

      if (!/^\d{8,12}$/.test(payload.phone)) {
        showFormError("Số điện thoại / Số Zalo chỉ được nhập chữ số (8–12 số, không chứa chữ cái).");
        return;
      }

      const selectedCount = [payload.cum1, payload.cum2, payload.cum3, payload.cum4].filter(isParticipating).length;
      if (selectedCount === 0) {
        showFormError("Vui lòng chọn ít nhất 1 môn thi đấu (tối đa 4 môn, mỗi cụm chỉ 1 môn).");
        return;
      }

      if (payload.cum2 === GIONG_CA_VANG_VALUE && payload.singingSong.length < 2) {
        showFormError("Vui lòng nhập Tên bài hát dự thi cho môn Giọng ca vàng MPE.");
        return;
      }

      const gf = config.googleForm || {};
      const entries = gf.entries || {};

      if (gf.mode === "direct" && gf.formResponseUrl) {
        if (submitRegisterBtn) {
          submitRegisterBtn.disabled = true;
          submitRegisterBtn.textContent = "ĐANG GỬI ĐĂNG KÝ...";
        }

        const params = buildFormSubmissionParams(payload, entries);
        fetch(gf.formResponseUrl, {
          method: "POST",
          mode: "no-cors",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"
          },
          body: params.toString()
        })
          .then(function () {
            renderSuccessScreen(
              payload,
              "Thông tin đăng ký của bạn đã được chuyển trực tiếp vào Google Form và đồng bộ về danh sách VĐV của BTC."
            );
            registerForm.reset();
            syncConditionalSubfields();
            // Tự động làm mới danh sách VĐV từ Google Sheet sau khi Google lưu dữ liệu
            window.setTimeout(function () {
              loadAthletesFromGoogleSheet(true);
            }, 2500);
          })
          .catch(function () {
            showFormError("Không thể kết nối máy chủ Google Form. Vui lòng kiểm tra kết nối mạng và thử lại.");
          })
          .finally(function () {
            if (submitRegisterBtn) {
              submitRegisterBtn.disabled = false;
              submitRegisterBtn.textContent = "ĐĂNG KÝ HỘI THAO";
            }
          });
        return;
      }

      renderSuccessScreen(
        payload,
        "Thông tin đăng ký đã được ghi nhận."
      );
      registerForm.reset();
      syncConditionalSubfields();
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
})();
