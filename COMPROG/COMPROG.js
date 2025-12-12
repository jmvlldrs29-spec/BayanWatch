console.log("COMPROG.js LOADED");

/**********************************************************
 * BAYANWATCH – FINAL JS
 * - No dummy complaints (starts empty)
 * - Posting with optional audio/video
 * - Per-user like (1 like per post per user in this session)
 * - Full comment system (count + list)
 * - Delete (officials only)
 * - Admin panel: barangay info + background + stats
 **********************************************************/

let complaints = []; // No dummy data

async function loadComplaintsFromDB() {
  try {
    const res = await fetch("api/get_complaints.php");
    const data = await res.json();

    complaints = data;  // replace JS memory array with real database data

    updateStats();
    renderFeed();
    renderMyComplaints();

  } catch (err) {
    console.error("Error loading complaints:", err);
  }
}

loadComplaintsFromDB();

document.addEventListener("DOMContentLoaded", () => {
  /* ================== DOM ELEMENTS ================== */
  const body = document.body;
  const themeToggle = document.getElementById("themeToggle");

  // Admin panel
  const adminToggle = document.getElementById("adminToggle");
  const adminPanel = document.getElementById("adminPanel");
  const adminClose = document.getElementById("adminClose");
  const adminUserName = document.getElementById("adminUserName");
  const adminUserRole = document.getElementById("adminUserRole");
  const adminBrgyLocation = document.getElementById("adminBrgyLocation");
  const adminBrgyHotline = document.getElementById("adminBrgyHotline");
  const adminBrgyResidents = document.getElementById("adminBrgyResidents");
  const adminBrgyCaptain = document.getElementById("adminBrgyCaptain");
  const adminSaveBrgy = document.getElementById("adminSaveBrgy");
  const adminBgFile = document.getElementById("adminBgFile");
  const adminApplyBg = document.getElementById("adminApplyBg");
  const adminStatTotal = document.getElementById("adminStatTotal");
  const adminStatPending = document.getElementById("adminStatPending");
  const adminStatResolved = document.getElementById("adminStatResolved");

  // Search / filter / feed
  const globalSearch = document.getElementById("globalSearch");
  const statusFilter = document.getElementById("statusFilter");
  const categoryFilter = document.getElementById("categoryFilter");
  const feed = document.getElementById("feed");
  const feedCount = document.getElementById("feedCount");

  // Stats (left panel)
  const statComplaints = document.getElementById("statComplaints");
  const statResolved = document.getElementById("statResolved");
  const statPending = document.getElementById("statPending");

  // Compose form
  const composeForm = document.getElementById("composeForm");
  const complaintText = document.getElementById("complaintText");
  const complaintCategory = document.getElementById("complaintCategory");
  const complaintLocation = document.getElementById("complaintLocation");
  const complaintMedia = document.getElementById("complaintMedia");

  // My complaints
  const myComplaintsList = document.getElementById("myComplaintsList");

  // User display
  const navUserName = document.querySelector(".nav-user-name");
  const navUserRole = document.querySelector(".nav-user-role");
  const navAvatar = document.querySelector(".nav-avatar");
  const leftAvatar = document.querySelector(".user-avatar-lg");
  const leftUserName = document.querySelector(".user-card-header h2");
  const leftUserRole = document.getElementById("userRoleLabel");

  // Barangay info displays
  const brgyHotlineDisplay = document.getElementById("brgyHotlineDisplay");
  const brgyHotlineDisplayRight = document.getElementById("brgyHotlineDisplayRight");
  const brgyHotlineDisplay2 = document.getElementById("brgyHotlineDisplay2");
  const brgyCaptainDisplay = document.getElementById("brgyCaptainDisplay");
  const brgyInfoLine = document.getElementById("brgyInfoLine");
  const brgyInfoLineRight = document.getElementById("brgyInfoLineRight");

  /* ================== USER DATA FROM LOGIN ================== */

  const storedName = localStorage.getItem("bw_user_name") || "User";
  const storedRole = localStorage.getItem("bw_user_role") || "resident";
  const isOfficial = storedRole === "official";

  const initials =
    storedName
      .split(/\s+/)
      .map((w) => (w[0] || "").toUpperCase())
      .join("")
      .slice(0, 2) || "US";

  // Fill nav + left panel user
  if (navUserName) navUserName.textContent = storedName;
  if (leftUserName) leftUserName.textContent = storedName;
  if (navAvatar) navAvatar.textContent = initials;
  if (leftAvatar) leftAvatar.textContent = initials;

  const roleLabel = isOfficial ? "Barangay Official (Admin)" : "Citizen";
  if (navUserRole) navUserRole.textContent = roleLabel;
  if (leftUserRole)
    leftUserRole.textContent = isOfficial
      ? "Barangay Official – Admin"
      : "Resident";

  // Show admin button only for officials
  if (adminToggle && isOfficial) {
    adminToggle.style.display = "inline-flex";
  }

  /* ================== BARANGAY INFO & BACKGROUND ================== */

  function applyBrgyInfo() {
    const hotline = localStorage.getItem("bw_brgy_hotline") || "0912 345 6789";
    const location = localStorage.getItem("bw_brgy_location") || "Barangay Hall";
    const residents = localStorage.getItem("bw_brgy_residents") || "N/A";
    const captain = localStorage.getItem("bw_brgy_captain") || "Barangay Captain";

    if (brgyHotlineDisplay) brgyHotlineDisplay.textContent = hotline;
    if (brgyHotlineDisplayRight) brgyHotlineDisplayRight.textContent = hotline;
    if (brgyHotlineDisplay2) brgyHotlineDisplay2.textContent = hotline;
    if (brgyCaptainDisplay) brgyCaptainDisplay.textContent = captain;

    const infoText = `${location} • Approx. residents: ${residents}.`;
    if (brgyInfoLine) brgyInfoLine.textContent = infoText;
    if (brgyInfoLineRight) brgyInfoLineRight.textContent = infoText;

    // Fill admin fields if admin
    if (isOfficial) {
      if (adminBrgyLocation) adminBrgyLocation.value = location;
      if (adminBrgyHotline) adminBrgyHotline.value = hotline;
      if (adminBrgyResidents) adminBrgyResidents.value = residents;
      if (adminBrgyCaptain) adminBrgyCaptain.value = captain;
    }
  }

  function applyBackground() {
    const bg = localStorage.getItem("bw_bg_image");
    if (bg) {
      body.classList.add("dashboard-with-bg");
      body.style.backgroundImage = `url(${bg})`;
      body.style.backgroundSize = "cover";
      body.style.backgroundPosition = "center";
      body.style.backgroundRepeat = "no-repeat";
      body.style.backgroundAttachment = "fixed"; // background stays, posts scroll
    }
  }

  applyBrgyInfo();
  applyBackground();

  /* ================== THEME TOGGLE ================== */

  const savedTheme = localStorage.getItem("bayanwatch-theme");
  if (savedTheme === "dark") {
    body.classList.add("dark");
    if (themeToggle) themeToggle.textContent = "☀️";
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      body.classList.toggle("dark");
      const isDarkTheme = body.classList.contains("dark");
      localStorage.setItem("bayanwatch-theme", isDarkTheme ? "dark" : "light");
      themeToggle.textContent = isDarkTheme ? "☀️" : "🌙";
    });
  }

  /* ================== SECTION SWITCHING ================== */

  function setupSectionSwitching() {
    const buttons = document.querySelectorAll(".menu-link[data-section]");
    const sections = document.querySelectorAll(".page-section");

    function show(name) {
      sections.forEach((s) => s.classList.remove("is-active"));
      const section = document.getElementById("section-" + name);
      if (section) section.classList.add("is-active");

      buttons.forEach((b) => b.classList.remove("active"));
      const activeBtn = document.querySelector(`.menu-link[data-section="${name}"]`);
      if (activeBtn) activeBtn.classList.add("active");

      if (name === "my-complaints") {
        renderMyComplaints();
      }
    }

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => show(btn.dataset.section));
    });

    // default
    show("newsfeed");
  }

  setupSectionSwitching();

  /* ================== STATS (LEFT + ADMIN) ================== */

  function updateStats() {
    const total = complaints.length;
    const resolved = complaints.filter((c) => c.status === "Resolved").length;
    const pending = complaints.filter((c) => c.status === "Pending").length;
    const inProgress = complaints.filter((c) => c.status === "In Progress").length;

    if (statComplaints) statComplaints.textContent = String(total);
    if (statResolved) statResolved.textContent = String(resolved);
    if (statPending) statPending.textContent = String(pending);

    // admin stats (pending + in progress together)
    if (adminStatTotal) adminStatTotal.textContent = String(total);
    if (adminStatResolved) adminStatResolved.textContent = String(resolved);
    if (adminStatPending) adminStatPending.textContent = String(pending + inProgress);
  }

  /* ================== FEED RENDERING ================== */

  function renderFeed() {
    if (!feed) return;
    feed.innerHTML = "";

    const searchTerm = (globalSearch?.value || "").trim().toLowerCase();
    const statusVal = statusFilter?.value || "all";
    const categoryVal = categoryFilter?.value || "all";

    const filtered = complaints.filter((c) => {
      if (statusVal !== "all" && c.status !== statusVal) return false;
      if (categoryVal !== "all" && c.category !== categoryVal) return false;

      if (searchTerm) {
        const haystack =
          `${c.author} ${c.text} ${c.location} ${c.category} ${c.status}`.toLowerCase();
        if (!haystack.includes(searchTerm)) return false;
      }

      return true;
    });

    if (filtered.length === 0) {
      const empty = document.createElement("div");
      empty.className = "card";
      empty.style.fontSize = "0.8rem";
      empty.textContent = "No complaints match your filters.";
      feed.appendChild(empty);
    } else {
      filtered.forEach((c) => feed.appendChild(createComplaintCard(c)));
    }

    if (feedCount) {
      feedCount.textContent =
        filtered.length === 1 ? "1 complaint" : `${filtered.length} complaints`;
    }
  }

  /* ================== MY COMPLAINTS ================== */

  function renderMyComplaints() {
    if (!myComplaintsList) return;

    myComplaintsList.innerHTML = "";
    const mine = complaints.filter((c) => c.author === storedName);

    if (mine.length === 0) {
      const empty = document.createElement("div");
      empty.className = "card";
      empty.style.fontSize = "0.8rem";
      empty.textContent = "You have not filed any complaints yet.";
      myComplaintsList.appendChild(empty);
      return;
    }

    mine.forEach((c) => myComplaintsList.appendChild(createComplaintCard(c)));
  }

  /* ================== COMMENT HELPERS ================== */

  function createCommentElement(comment) {
    // Style A: simple text
    const item = document.createElement("div");
    item.className = "comment-item";

    const header = document.createElement("div");
    header.className = "comment-item-header";

    const authorSpan = document.createElement("span");
    authorSpan.className = "comment-item-author";
    authorSpan.textContent = comment.author;

    const metaSpan = document.createElement("span");
    metaSpan.className = "comment-item-meta";
    metaSpan.textContent = ` • ${comment.timeAgo}`;

    header.appendChild(authorSpan);
    header.appendChild(metaSpan);

    const textDiv = document.createElement("div");
    textDiv.className = "comment-item-text";
    textDiv.textContent = comment.text;

    item.appendChild(header);
    item.appendChild(textDiv);

    return item;
  }

  /* ================== COMPLAINT CARD ================== */

  function createComplaintCard(c) {
    const card = document.createElement("article");
    card.className = "complaint-card";

    /* ----- HEADER ----- */
    const header = document.createElement("div");
    header.className = "complaint-header";

    const userWrap = document.createElement("div");
    userWrap.className = "complaint-user";

    const avatar = document.createElement("div");
    avatar.className = "complaint-avatar";
    avatar.textContent = c.initials || c.author.slice(0, 2).toUpperCase();

    const userInfo = document.createElement("div");
    userInfo.className = "complaint-user-info";

    const nameDiv = document.createElement("div");
    nameDiv.className = "complaint-user-name";
    nameDiv.textContent = c.author;

    const metaDiv = document.createElement("div");
    metaDiv.className = "complaint-meta";
    metaDiv.textContent = `${c.location} • ${c.timeAgo}`;

    userInfo.appendChild(nameDiv);
    userInfo.appendChild(metaDiv);

    userWrap.appendChild(avatar);
    userWrap.appendChild(userInfo);

    const statusWrap = document.createElement("div");
    statusWrap.className = "complaint-status";

    const statusPill = document.createElement("span");
    statusPill.className = "status-pill " + statusClass(c.status);
    statusPill.textContent = c.status;

    statusWrap.appendChild(statusPill);

    header.appendChild(userWrap);
    header.appendChild(statusWrap);

    /* ----- BODY ----- */
    const bodyText = document.createElement("div");
    bodyText.className = "complaint-body";
    bodyText.textContent = c.text;

    /* ----- EXTRA (CATEGORY) ----- */
    const extra = document.createElement("div");
    extra.className = "complaint-extra";

    const catTag = document.createElement("span");
    catTag.className = "complaint-tag";
    catTag.textContent = "Category: " + c.category;

    extra.appendChild(catTag);

    /* ----- MEDIA (optional) ----- */
    if (c.mediaUrl && c.mediaType) {
      const mediaWrap = document.createElement("div");
      mediaWrap.className = "complaint-media";

      if (c.mediaType === "audio") {
        const audio = document.createElement("audio");
        audio.controls = true;
        audio.src = c.mediaUrl;
        mediaWrap.appendChild(audio);
      } else if (c.mediaType === "video") {
        const video = document.createElement("video");
        video.controls = true;
        video.src = c.mediaUrl;
        video.playsInline = true;
        mediaWrap.appendChild(video);
      }

      extra.appendChild(mediaWrap);
    }

    /* ----- FOOTER (actions) ----- */
    const footer = document.createElement("div");
    footer.className = "complaint-footer";

    const actions = document.createElement("div");
    actions.className = "complaint-actions";

    // LIKE BUTTON – one like per user per post
    if (!c.likes) c.likes = 0;
    if (!c.likedUsers) c.likedUsers = [];

    const likeBtn = document.createElement("button");
    likeBtn.className = "action-btn";
    const likeSpan = document.createElement("span");
    likeSpan.textContent = String(c.likes);
    likeBtn.append("👍 ", likeSpan);

    likeBtn.addEventListener("click", () => {
      if (c.likedUsers.includes(storedName)) return; // already liked
      c.likedUsers.push(storedName);
      c.likes += 1;
      likeSpan.textContent = String(c.likes);
    });

    actions.appendChild(likeBtn);

    // COMMENT BUTTON – shows count
    if (!Array.isArray(c.comments)) c.comments = [];
    const commentBtn = document.createElement("button");
    commentBtn.className = "action-btn";
    const commentCountSpan = document.createElement("span");
    commentCountSpan.textContent = String(c.comments.length);
    commentBtn.append("💬 ", commentCountSpan);

    actions.appendChild(commentBtn);

    // DELETE BUTTON – officials only
    if (isOfficial) {
      const delBtn = document.createElement("button");
      delBtn.className = "action-btn";
      delBtn.style.color = "#ef4444";
      delBtn.textContent = "🗑️ Delete";
      delBtn.addEventListener("click", () => {
        if (!confirm("Are you sure you want to delete this complaint?")) return;
        complaints = complaints.filter((x) => x.id !== c.id);
        updateStats();
        renderFeed();
        renderMyComplaints();
      });
      actions.appendChild(delBtn);

      // CHANGE STATUS BUTTON – officials only
      const statusBtn = document.createElement("button");
      statusBtn.className = "action-btn";
      statusBtn.style.color = "#2563eb"; // blue color
      statusBtn.textContent = "🔄 Change Status";

      statusBtn.addEventListener("click", () => {
        if (c.status === "Pending") c.status = "In Progress";
        else if (c.status === "In Progress") c.status = "Resolved";
        else if (c.status === "Resolved") c.status = "Pending";

        // update pill text and class
        statusPill.textContent = c.status;
        statusPill.className = "status-pill " + statusClass(c.status);

        updateStats();
        renderFeed();
        renderMyComplaints();
      });

      actions.appendChild(statusBtn);
    }

    const footerMeta = document.createElement("div");
    footerMeta.textContent = "For barangay review";

    footer.appendChild(actions);
    footer.appendChild(footerMeta);

    /* ----- COMMENT SECTION (list + form) ----- */
    const commentSection = document.createElement("div");
    commentSection.className = "comment-section";

    const commentList = document.createElement("div");
    commentList.className = "comment-list";

    // render existing comments
    c.comments.forEach((cm) => {
      commentList.appendChild(createCommentElement(cm));
    });

    const commentForm = document.createElement("form");
    commentForm.className = "comment-form";

    const commentInput = document.createElement("input");
    commentInput.type = "text";
    commentInput.className = "comment-input";
    commentInput.placeholder = "Write a comment";

    const commentSubmit = document.createElement("button");
    commentSubmit.type = "submit";
    commentSubmit.className = "comment-submit";
    commentSubmit.textContent = "Post";

    commentForm.appendChild(commentInput);
    commentForm.appendChild(commentSubmit);

    commentForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = commentInput.value.trim();
      if (!text) return;

      const newComment = {
        author: storedName,
        text,
        timeAgo: "Just now",
      };

      c.comments.push(newComment);
      commentList.appendChild(createCommentElement(newComment));
      commentInput.value = "";
      commentCountSpan.textContent = String(c.comments.length);
    });

    commentSection.appendChild(commentList);
    commentSection.appendChild(commentForm);

    /* ----- BUILD CARD ----- */
    card.appendChild(header);
    card.appendChild(bodyText);
    card.appendChild(extra);
    card.appendChild(footer);
    card.appendChild(commentSection);

    // clicking comment button focuses input
    commentBtn.addEventListener("click", () => {
      commentInput.focus();
    });

    return card;
  }

  function statusClass(status) {
    if (status === "Pending") return "pill-pending";
    if (status === "In Progress") return "pill-progress";
    if (status === "Resolved") return "pill-resolved";
    return "";
  }

  /* ================== NEW COMPLAINT SUBMISSION ================== */

  if (composeForm) {
  composeForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const text = complaintText.value.trim();
    const category = complaintCategory.value;
    const location = complaintLocation.value.trim();
    const file = complaintMedia.files[0];

    if (!text || !category || !location) return;

    const formData = new FormData();
    formData.append("user_id", localStorage.getItem("bw_user_id") || 1);
    formData.append("author_name", storedName);
    formData.append("location", location);
    formData.append("category", category);
    formData.append("text", text);
    if (file) formData.append("media", file);

    const res = await fetch("api/post.php", {
      method: "POST",
      body: formData
    });

    const data = await res.json();

    if (!data.success) {
      alert("Failed to post complaint");
      return;
    }

    // clear form
    complaintText.value = "";
    complaintCategory.value = "";
    complaintLocation.value = "";
    complaintMedia.value = "";

    // reload from DB
    loadComplaintsFromDB();
  });
}


  /* ================== FILTER HANDLERS ================== */

  [globalSearch, statusFilter, categoryFilter].forEach((el) => {
    if (!el) return;
    el.addEventListener("input", renderFeed);
    el.addEventListener("change", renderFeed);
  });

  /* ================== ADMIN PANEL LOGIC ================== */

  if (isOfficial && adminPanel && adminToggle && adminClose) {
    adminToggle.addEventListener("click", () => {
      adminPanel.classList.add("open");
    });

    adminClose.addEventListener("click", () => {
      adminPanel.classList.remove("open");
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") adminPanel.classList.remove("open");
    });

    // logged-in info
    if (adminUserName) adminUserName.textContent = storedName;
    if (adminUserRole) adminUserRole.textContent = "Barangay Official (Admin)";

    // save barangay info
    if (adminSaveBrgy) {
      adminSaveBrgy.addEventListener("click", () => {
        const location = adminBrgyLocation?.value.trim() || "";
        const hotline = adminBrgyHotline?.value.trim() || "";
        const residents = adminBrgyResidents?.value.trim() || "";
        const captain = adminBrgyCaptain?.value.trim() || "";

        if (!location || !hotline || !captain) {
          alert("Please fill in at least Location, Hotline, and Captain.");
          return;
        }

        localStorage.setItem("bw_brgy_location", location);
        localStorage.setItem("bw_brgy_hotline", hotline);
        localStorage.setItem("bw_brgy_residents", residents || "N/A");
        localStorage.setItem("bw_brgy_captain", captain);

        applyBrgyInfo();
        alert("Barangay information saved.");
      });
    }

    // apply background from admin panel
    if (adminApplyBg) {
      adminApplyBg.addEventListener("click", () => {
        const file = adminBgFile?.files?.[0];
        if (!file) {
          alert("Please choose an image first.");
          return;
        }
        const reader = new FileReader();
        reader.onload = (evt) => {
          const dataUrl = evt.target.result;
          try {
            localStorage.setItem("bw_bg_image", dataUrl);
          } catch (err) {
            console.error("Error saving background image:", err);
          }
          applyBackground();
          alert("Background applied.");
        };
        reader.readAsDataURL(file);
      });
    }
  }

  /* ================== INITIAL RENDER ================== */

  updateStats();
  renderFeed();
});
