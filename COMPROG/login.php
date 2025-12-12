<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>BayanWatch – Register / Login</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="stylesheet" href="assets/LOGIN.css">
</head>

<body class="login-page">
  <div class="login-shell">

    <!-- BRAND HEADER -->
    <header class="login-brand">
      <div class="brand">
        <div class="brand-logo">BW</div>
        <div class="brand-text">
          <span class="brand-title">BayanWatch</span>
          <span class="brand-subtitle">Barangay Citizen Complaints</span>
        </div>
      </div>
    </header>

    <!-- MAIN LOGIN WRAPPER -->
    <main class="login-wrapper">

      <!-- LEFT SIDE -->
      <section class="login-left">
        <h1 class="login-title">Create your BayanWatch account</h1>
        <p class="login-subtitle">
          Register as a resident or barangay official to track and manage concerns in your community.
        </p>

        <ul class="login-bullets">
          <li>📢 Post and monitor complaints</li>
          <li>👀 View barangay actions and updates</li>
          <li>🤝 Collaborate with local officials</li>
        </ul>

        <p class="login-helper">
          This is a school demo. All data is stored in your browser using <code>localStorage</code> only.
        </p>
      </section>

      <!-- RIGHT SIDE -->
      <section class="login-right">
        <div class="login-card">
          <h2 class="login-card-title">Register / Login</h2>
          <p class="login-card-subtitle">Fill in your information to continue.</p>

          <form id="authForm" class="login-form">

            <!-- NAME -->
            <div class="form-group">
              <label class="form-label" for="fullName">Full name</label>
              <input
                type="text"
                class="form-control"
                id="fullName"
                placeholder="e.g. Juan Dela Cruz"
                required
              />
            </div>

            <!-- PASSWORD -->
            <div class="form-group">
              <label class="form-label" for="password">Password</label>
              <input
                type="password"
                class="form-control"
                id="password"
                placeholder="Create a password"
                required
              />
            </div>

            <!-- ROLE SELECT -->
            <div class="form-group">
              <label class="form-label">Register as</label>
              <div class="role-options">
                <label class="radio-option">
                  <input type="radio" name="role" value="resident" checked />
                  <span>Resident</span>
                </label>

                <label class="radio-option">
                  <input type="radio" name="role" value="official" />
                  <span>Barangay official</span>
                </label>
              </div>
            </div>

            <!-- VALID ID (ALL USERS) -->
            <div class="form-group">
              <label class="form-label" for="validIdFile">Upload Valid ID (required for all users)</label>
              <input
                type="file"
                id="validIdFile"
                class="form-control"
                accept=".jpg,.jpeg,.png,.pdf"
                required
              />
              <span class="small-note">
                For demo purposes, only the file name is stored in your browser.
              </span>
            </div>

            <!-- OFFICIAL FIELDS (only visible when 'official' is selected) -->
            <div class="form-group" id="officialFields" style="display:none;">
              <label class="form-label">Barangay Official Requirements</label>
              <p class="small-note">
                Please complete all fields below. This is a simulation only.
              </p>

              <!-- ACCESS CODE -->
              <input
                type="text"
                id="officialCode"
                class="form-control"
                placeholder="Official Access Code"
              />

              <!-- HOTLINE -->
              <input
                type="text"
                id="brgyHotline"
                class="form-control"
                placeholder="Barangay Hotline (e.g. 0912 345 6789)"
                style="margin-top:0.4rem;"
              />

              <!-- CAPTAIN -->
              <input
                type="text"
                id="brgyCaptain"
                class="form-control"
                placeholder="Barangay Captain (e.g. Hon. Juan Mayor)"
                style="margin-top:0.4rem;"
              />

              <!-- LOCATION -->
              <input
                type="text"
                id="brgyLocation"
                class="form-control"
                placeholder="Barangay Location (e.g. Barangay Malinis)"
                style="margin-top:0.4rem;"
              />

              <!-- RESIDENT COUNT -->
              <input
                type="number"
                id="brgyResidents"
                class="form-control"
                placeholder="Approx. Number of Residents"
                style="margin-top:0.4rem;"
              />

              <!-- APPROVAL FILE -->
              <label class="form-label" style="margin-top:0.6rem;">Upload Captain’s Approval Document</label>
              <input
                type="file"
                id="captainApproval"
                class="form-control"
                accept=".pdf,.jpg,.png,.jpeg"
              />

              <!-- BACKGROUND IMAGE -->
              <label class="form-label" style="margin-top:0.6rem;">Upload Dashboard Background Image</label>
              <input
                type="file"
                id="bgImageFile"
                class="form-control"
                accept="image/*"
              />

              <p class="small-note" style="margin-top:0.4rem;">
                The background image will be used for your dashboard and stored only in your browser.
              </p>
            </div>

            <!-- SUBMIT -->
            <button class="btn-primary btn-full" type="submit">Continue to dashboard</button>

            <p class="login-footnote">
              Your details are stored using <code>localStorage</code> only. There is no real server or database yet.
            </p>

          </form>
        </div>

        <footer class="login-footer">
          <span>BayanWatch © 2025</span>
          <span>For academic use only</span>
        </footer>
      </section>

    </main>
  </div>

  <!-- LOGIN SCRIPT -->
  <script>
    document.addEventListener("DOMContentLoaded", () => {
      const form = document.getElementById("authForm");
      const roleInputs = document.querySelectorAll('input[name="role"]');
      const officialFields = document.getElementById("officialFields");

      const OFFICIAL_ACCESS_CODE = "BW-OFFICIAL-2025";

      function updateRoleUI() {
        const role = document.querySelector('input[name="role"]:checked').value;
        officialFields.style.display = role === "official" ? "block" : "none";
        const validIdInput = document.getElementById("validIdFile");
        if (validIdInput) {
          validIdInput.required = true; // always required
        }
      }

      roleInputs.forEach((r) => r.addEventListener("change", updateRoleUI));
      updateRoleUI();

      form.addEventListener("submit", (e) => {
        e.preventDefault();

        const fullName = document.getElementById("fullName").value.trim();
        const password = document.getElementById("password").value.trim();
        const role = document.querySelector('input[name="role"]:checked').value;

        const validIdFile = document.getElementById("validIdFile").files[0];

        if (!fullName || !password) {
          alert("Please fill in your name and password.");
          return;
        }

        if (!validIdFile) {
          alert("Please upload a valid ID.");
          return;
        }

        if (role === "official") {
          const code = document.getElementById("officialCode").value.trim();
          const hotline = document.getElementById("brgyHotline").value.trim();
          const captain = document.getElementById("brgyCaptain").value.trim();
          const location = document.getElementById("brgyLocation").value.trim();
          const residents = document.getElementById("brgyResidents").value.trim();
          const approvalFile = document.getElementById("captainApproval").files[0];
          const bgImageFile = document.getElementById("bgImageFile").files[0];

          if (!code || !hotline || !captain || !location || !residents || !approvalFile) {
            alert("Please complete ALL barangay official requirements, including Captain's approval.");
            return;
          }

          if (code !== OFFICIAL_ACCESS_CODE) {
            alert("Incorrect official access code.");
            return;
          }

          // Save official barangay data (text)
          localStorage.setItem("bw_brgy_hotline", hotline);
          localStorage.setItem("bw_brgy_captain", captain);
          localStorage.setItem("bw_brgy_location", location);
          localStorage.setItem("bw_brgy_residents", residents);

          // Save filenames (for info purposes only)
          localStorage.setItem("bw_user_valid_id_name", validIdFile.name);
          localStorage.setItem("bw_approval_filename", approvalFile.name);

          // Save account info
          localStorage.setItem("bw_user_name", fullName);
          localStorage.setItem("bw_user_password", password);
          localStorage.setItem("bw_user_role", role);

          // If they picked a background image, read it as DataURL then redirect
          if (bgImageFile) {
            const reader = new FileReader();
            reader.onload = function (evt) {
              const dataUrl = evt.target.result;
              try {
                localStorage.setItem("bw_bg_image", dataUrl);
              } catch (err) {
                console.error("Error storing background image:", err);
              }
              window.location.href = "index.php";
            };
            reader.readAsDataURL(bgImageFile);
          } else {
            // No bg image – just go to dashboard
            window.location.href = "index.php";
          }

        } else {
          // RESIDENT
          localStorage.setItem("bw_user_name", fullName);
          localStorage.setItem("bw_user_password", password);
          localStorage.setItem("bw_user_role", role);
          localStorage.setItem("bw_user_valid_id_name", validIdFile.name);

          window.location.href = "index.php";
        }
      });
    });
  </script>
</body>
</html>