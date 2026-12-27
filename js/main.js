(function () {
  "use strict";

  const config = window.MPE_CONFIG || {};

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
      if (
        !mobileNavDrawer.hidden &&
        !siteHeader.contains(event.target)
      ) {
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

  /* ================= 3. HYDRATE CONFIG (MAPS, CONTACTS, PRIZES, PDF) ================= */
  function hydrateFromConfig() {
    // Maps
    const mapIframe = document.getElementById("googleMapIframe");
    const mapDirBtn = document.getElementById("mapDirectionsBtn");
    if (config.maps) {
      if (mapIframe && config.maps.embedUrl) mapIframe.src = config.maps.embedUrl;
      if (mapDirBtn && config.maps.directionsUrl) mapDirBtn.href = config.maps.directionsUrl;
    }

    // Contacts (Zalo)
    function bindContact(elId, contactCfg) {
      const el = document.getElementById(elId);
      if (!el || !contactCfg) return;
      if (contactCfg.display) el.textContent = contactCfg.display;
      if (contactCfg.zaloPhone) {
        const cleanPhone = String(contactCfg.zaloPhone).replace(/[^0-9]/g, "");
        el.href = "https://zalo.me/" + cleanPhone;
        el.target = "_blank";
        el.rel = "noopener noreferrer";
      } else {
        el.addEventListener("click", function (e) {
          e.preventDefault();
        });
      }
    }

    if (config.contacts) {
      bindContact("contactNhatQuynh", config.contacts.nhatQuynh);
      bindContact("contactThienTrang", config.contacts.thienTrang);
    }

    // Prize real images (if provided later in config.js)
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

    // Rules PDF download button
    const pdfBtn = document.getElementById("downloadRulesPdfBtn");
    if (pdfBtn) {
      if (config.rulesPdfUrl) {
        pdfBtn.href = config.rulesPdfUrl;
        pdfBtn.target = "_blank";
        pdfBtn.rel = "noopener noreferrer";
        pdfBtn.setAttribute("download", "");
      } else {
        pdfBtn.addEventListener("click", function (e) {
          e.preventDefault();
          const theLeSection = document.getElementById("the-le");
          if (theLeSection) {
            theLeSection.scrollIntoView({ behavior: "smooth" });
          }
        });
      }
    }
  }

  hydrateFromConfig();

  /* ================= 4. VENUE SVG FLOORPLAN FILTER ================= */
  const floorplanSvg = document.getElementById("venueFloorplanSvg");
  const filterBtns = document.querySelectorAll(".js-map-filter");
  let activeFilter = null;

  if (floorplanSvg && filterBtns.length) {
    const zones = floorplanSvg.querySelectorAll(".map-zone");

    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const filter = btn.getAttribute("data-filter");
        if (activeFilter === filter) {
          activeFilter = null;
          floorplanSvg.classList.remove("is-filtered");
          filterBtns.forEach(function (b) { b.classList.remove("is-active"); });
          zones.forEach(function (z) { z.classList.remove("is-highlighted"); });
          return;
        }

        activeFilter = filter;
        floorplanSvg.classList.add("is-filtered");
        filterBtns.forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
        });
        zones.forEach(function (zone) {
          const groups = (zone.getAttribute("data-groups") || "").split(/\s+/);
          zone.classList.toggle("is-highlighted", groups.includes(filter));
        });
      });
    });
  }

  /* ================= 5. SCHEDULE TABS (DANH SÁCH VĐV & LỊCH THI ĐẤU) ================= */
  const scheduleTabs = document.querySelectorAll(".schedule-tab");
  const schedulePanel = document.getElementById("schedulePanel");

  function renderScheduleTab(tabKey) {
    if (!schedulePanel) return;
    const rows = (config.athleteSchedule && config.athleteSchedule[tabKey]) || [];

    if (!rows.length) {
      schedulePanel.innerHTML =
        '<h3 class="schedule-status-title">Cập nhật trước ngày 10/01/2027</h3>' +
        '<p class="schedule-status-desc">Danh sách vận động viên, kết quả bốc thăm chia cặp và giờ thi đấu chi tiết từng cụm sẽ được đăng tại đây.</p>';
      return;
    }

    const tableRowsHtml = rows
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
      '<div style="overflow-x:auto">' +
      '<table class="schedule-data-table">' +
      "<thead><tr><th>Giờ</th><th>Môn thi</th><th>Trận đấu / VĐV</th><th>Địa điểm</th></tr></thead>" +
      "<tbody>" + tableRowsHtml + "</tbody>" +
      "</table></div>";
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

  /* ================= 6. MODAL HELPERS ================= */
  const sportDetailModal = document.getElementById("sportDetailModal");
  const registerModal = document.getElementById("registerModal");

  function openModal(modalEl) {
    if (!modalEl) return;
    modalEl.hidden = false;
    modalEl.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
  }

  function closeAllModals() {
    [sportDetailModal, registerModal].forEach(function (modalEl) {
      if (!modalEl) return;
      modalEl.hidden = true;
      modalEl.setAttribute("aria-hidden", "true");
    });
    document.body.classList.remove("modal-open");
  }

  document.querySelectorAll(".js-close-modal").forEach(function (btn) {
    btn.addEventListener("click", closeAllModals);
  });

  [sportDetailModal, registerModal].forEach(function (backdrop) {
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

  /* ================= 7. SPORT DETAIL MODAL ("bấm vào từng môn để xem chi tiết") ================= */
  const sportModalCluster = document.getElementById("sportModalCluster");
  const sportModalTitle = document.getElementById("sportModalTitle");
  const sportModalBadge = document.getElementById("sportModalBadge");
  const sportModalMeta = document.getElementById("sportModalMeta");
  const sportModalRules = document.getElementById("sportModalRules");
  const sportModalRegisterBtn = document.getElementById("sportModalRegisterBtn");

  let selectedSportContext = null;

  function openSportDetail(card) {
    if (!card || !sportDetailModal) return;
    const cluster = card.getAttribute("data-cluster");
    const clusterLabel = card.getAttribute("data-cluster-label") || "";
    const sportValue = card.getAttribute("data-sport-value") || "";
    const title = card.querySelector(".sport-card-name")?.textContent || "";
    const badge = card.querySelector(".sport-badge")?.textContent || "";
    const metaHtml = card.querySelector(".sport-meta")?.innerHTML || "";
    const bullets = Array.from(card.querySelectorAll(".sport-bullets li")).map(function (li) {
      return li.textContent;
    });

    selectedSportContext = { cluster: cluster, sportValue: sportValue };

    if (sportModalCluster) sportModalCluster.textContent = clusterLabel;
    if (sportModalTitle) sportModalTitle.textContent = title;
    if (sportModalBadge) sportModalBadge.textContent = badge;
    if (sportModalMeta) sportModalMeta.innerHTML = metaHtml;
    if (sportModalRules) {
      sportModalRules.innerHTML = bullets
        .map(function (b) { return "<li>" + escapeHtml(b) + "</li>"; })
        .join("");
    }

    openModal(sportDetailModal);
  }

  document.querySelectorAll(".js-sport-card").forEach(function (card) {
    card.addEventListener("click", function () {
      openSportDetail(card);
    });
    card.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openSportDetail(card);
      }
    });
  });

  /* ================= 8. REGISTRATION POPUP + GOOGLE FORM SUBMIT ================= */
  const registerForm = document.getElementById("registerForm");
  const registerFormError = document.getElementById("registerFormError");
  const registerSuccessState = document.getElementById("registerSuccessState");
  const registerSuccessMsg = document.getElementById("registerSuccessMsg");
  const registerSummaryBox = document.getElementById("registerSummaryBox");
  const teammateFieldWrap = document.getElementById("teammateFieldWrap");
  const clusterSelects = document.querySelectorAll(".js-cluster-select");
  const submitRegisterBtn = document.getElementById("submitRegisterBtn");

  function syncTeammateVisibility() {
    if (!teammateFieldWrap) return;
    let hasDoubles = false;
    clusterSelects.forEach(function (sel) {
      const selectedOpt = sel.options[sel.selectedIndex];
      if (selectedOpt && selectedOpt.getAttribute("data-doubles") === "true") {
        hasDoubles = true;
      }
    });
    teammateFieldWrap.hidden = !hasDoubles;
  }

  clusterSelects.forEach(function (sel) {
    sel.addEventListener("change", syncTeammateVisibility);
  });

  function openRegisterModal(preselect) {
    closeAllModals();
    setMobileMenu(false);

    if (registerForm) {
      registerForm.hidden = false;
    }
    if (registerSuccessState) {
      registerSuccessState.hidden = true;
    }
    if (registerFormError) {
      registerFormError.hidden = true;
      registerFormError.textContent = "";
    }

    if (preselect && preselect.cluster && preselect.sportValue) {
      const selectMap = {
        cum1: document.getElementById("regCum1"),
        cum2: document.getElementById("regCum2"),
        cum3: document.getElementById("regCum3"),
        cum4: document.getElementById("regCum4")
      };
      const targetSelect = selectMap[preselect.cluster];
      if (targetSelect) {
        targetSelect.value = preselect.sportValue;
        syncTeammateVisibility();
      }
    }

    openModal(registerModal);
    window.setTimeout(function () {
      document.getElementById("regFullName")?.focus();
    }, 60);
  }

  document.querySelectorAll(".js-open-register").forEach(function (btn) {
    btn.addEventListener("click", function () {
      openRegisterModal(null);
    });
  });

  if (sportModalRegisterBtn) {
    sportModalRegisterBtn.addEventListener("click", function () {
      openRegisterModal(selectedSportContext);
    });
  }

  function showFormError(msg) {
    if (!registerFormError) return;
    registerFormError.textContent = msg;
    registerFormError.hidden = false;
  }

  function buildGoogleFormParams(payload, entries) {
    const params = new URLSearchParams();
    if (entries.fullName) params.append(entries.fullName, payload.fullName);
    if (entries.employeeId) params.append(entries.employeeId, payload.employeeId);
    if (entries.department) params.append(entries.department, payload.department);
    if (entries.phone) params.append(entries.phone, payload.phone);
    if (entries.cum1) params.append(entries.cum1, payload.cum1 || "Không đăng ký");
    if (entries.cum2) params.append(entries.cum2, payload.cum2 || "Không đăng ký");
    if (entries.cum3) params.append(entries.cum3, payload.cum3 || "Không đăng ký");
    if (entries.cum4) params.append(entries.cum4, payload.cum4 || "Không đăng ký");
    if (entries.teammate) params.append(entries.teammate, payload.teammate || "");
    if (entries.transport) params.append(entries.transport, payload.transport);
    return params;
  }

  function submitDirectToGoogleForm(url, params) {
    // Sử dụng fetch no-cors để gửi trực tiếp vào Google Form endpoint
    return fetch(url, {
      method: "POST",
      mode: "no-cors",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"
      },
      body: params.toString()
    });
  }

  function renderSuccessScreen(payload, message) {
    const chosenSports = [
      payload.cum1 ? "Cụm 1: " + payload.cum1 : null,
      payload.cum2 ? "Cụm 2: " + payload.cum2 : null,
      payload.cum3 ? "Cụm 3: " + payload.cum3 : null,
      payload.cum4 ? "Cụm 4: " + payload.cum4 : null
    ].filter(Boolean);

    if (registerForm) registerForm.hidden = true;
    if (registerSuccessState) registerSuccessState.hidden = false;
    if (registerSuccessMsg) registerSuccessMsg.textContent = message;

    if (registerSummaryBox) {
      registerSummaryBox.innerHTML =
        "<div><strong>Họ và tên:</strong> " + escapeHtml(payload.fullName) + "</div>" +
        "<div><strong>Mã số nhân viên:</strong> " + escapeHtml(payload.employeeId) + "</div>" +
        "<div><strong>Phòng ban:</strong> " + escapeHtml(payload.department) + "</div>" +
        "<div><strong>SĐT / Zalo:</strong> " + escapeHtml(payload.phone) + "</div>" +
        "<div><strong>Môn đăng ký (" + chosenSports.length + "/4):</strong> " + escapeHtml(chosenSports.join(" • ")) + "</div>" +
        (payload.teammate
          ? "<div><strong>Đồng đội:</strong> " + escapeHtml(payload.teammate) + "</div>"
          : "") +
        "<div><strong>Di chuyển:</strong> " + escapeHtml(payload.transport) + "</div>";
    }
  }

  if (registerForm) {
    registerForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (registerFormError) {
        registerFormError.hidden = true;
        registerFormError.textContent = "";
      }

      const payload = {
        fullName: (document.getElementById("regFullName")?.value || "").trim(),
        employeeId: (document.getElementById("regEmployeeId")?.value || "").trim(),
        department: (document.getElementById("regDepartment")?.value || "").trim(),
        phone: (document.getElementById("regPhone")?.value || "").trim(),
        cum1: document.getElementById("regCum1")?.value || "",
        cum2: document.getElementById("regCum2")?.value || "",
        cum3: document.getElementById("regCum3")?.value || "",
        cum4: document.getElementById("regCum4")?.value || "",
        teammate: (document.getElementById("regTeammate")?.value || "").trim(),
        transport: document.getElementById("regTransport")?.value || ""
      };

      if (!payload.fullName || !payload.employeeId || !payload.department || !payload.phone) {
        showFormError("Vui lòng điền đầy đủ Họ và tên, Mã số nhân viên, Phòng ban và Số điện thoại / Zalo.");
        return;
      }

      const selectedCount = [payload.cum1, payload.cum2, payload.cum3, payload.cum4].filter(Boolean).length;
      if (selectedCount === 0) {
        showFormError("Vui lòng chọn ít nhất 1 môn thi đấu (tối đa 4 môn, mỗi cụm chỉ 1 môn).");
        return;
      }

      const gf = config.googleForm || {};
      const entries = gf.entries || {};

      // Mode 1: Direct POST to Google Form
      if (gf.mode === "direct" && gf.formResponseUrl) {
        if (submitRegisterBtn) {
          submitRegisterBtn.disabled = true;
          submitRegisterBtn.textContent = "ĐANG GỬI ĐĂNG KÝ...";
        }
        const params = buildGoogleFormParams(payload, entries);
        submitDirectToGoogleForm(gf.formResponseUrl, params)
          .then(function () {
            renderSuccessScreen(
              payload,
              "Thông tin đăng ký của bạn đã được chuyển trực tiếp về hệ thống Google Form của BTC."
            );
            registerForm.reset();
            syncTeammateVisibility();
          })
          .catch(function () {
            showFormError("Không thể kết nối máy chủ Google Form. Vui lòng thử lại hoặc liên hệ BTC qua Zalo.");
          })
          .finally(function () {
            if (submitRegisterBtn) {
              submitRegisterBtn.disabled = false;
              submitRegisterBtn.textContent = "ĐĂNG KÝ HỘI THAO";
            }
          });
        return;
      }

      // Mode 2: Prefill redirect to Google Form
      if (gf.mode === "prefill" && gf.viewFormUrl) {
        const params = buildGoogleFormParams(payload, entries);
        params.append("usp", "pp_url");
        const separator = gf.viewFormUrl.includes("?") ? "&" : "?";
        const prefillUrl = gf.viewFormUrl + separator + params.toString();
        window.open(prefillUrl, "_blank", "noopener,noreferrer");
        renderSuccessScreen(
          payload,
          "Hệ thống đã mở Google Form điền sẵn thông tin của bạn ở tab mới. Vui lòng bấm Gửi trên Google Form để hoàn tất."
        );
        return;
      }

      // Mode 3: Demo mode (chưa gắn URL Google Form thật)
      renderSuccessScreen(
        payload,
        "Thông tin đăng ký đã được ghi nhận (chế độ xem trước — hãy gắn link Google Form trong js/config.js để gửi dữ liệu thật)."
      );
      registerForm.reset();
      syncTeammateVisibility();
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
