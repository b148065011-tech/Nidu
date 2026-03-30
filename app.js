const app = document.getElementById("app");

const DB_KEYS = {
    users: "mp_users_v2",
    chats: "mp_chats_v2",
    uploads: "mp_uploads_v2",
    records: "mp_records_v2",
    currentUser: "mp_current_user_v2",
    lastUID: "mp_last_uid_v2",
    lastRole: "mp_last_role_v2"
};

const state = {
    view: "home",
    currentUser: null,
    selectedChatId: null,
    selectedPatientUID: null,
    tempVisitData: null,
    stack: []
};

function init() {
    seedData();
    restoreCurrentUser();
    render();
}

function seedData() {
    if (!localStorage.getItem(DB_KEYS.users)) {
        const users = [
            {
                uid: "DOC1001",
                role: "doctor",
                name: "Wang Doctor",
                email: "doctor@example.com",
                phone: "0911111111",
                hospital: "City Hospital",
                position: "Attending Doctor",
                department: "Cardiology",
                password: "1234",
                specialistPatients: ["PAT2001"]
            },
            {
                uid: "PAT2001",
                role: "patient",
                name: "Chen Patient",
                email: "patient@example.com",
                phone: "0922222222",
                mainHospital: "City Hospital",
                history: "Hypertension",
                allergy: "Penicillin",
                currentMeds: ["Aspirin"],
                recoveredDiseases: ["Cold"],
                ongoingDiseases: ["Hypertension"],
                password: "1234",
                specialistDoctorUID: "DOC1001",
                friends: ["DOC1001"]
            },
            {
                uid: "PAT2002",
                role: "patient",
                name: "Lin Friend",
                email: "friend@example.com",
                phone: "0933333333",
                mainHospital: "North Hospital",
                history: "None",
                allergy: "None",
                currentMeds: [],
                recoveredDiseases: [],
                ongoingDiseases: [],
                password: "1234",
                specialistDoctorUID: "",
                friends: []
            }
        ];

        const chats = [
            {
                id: "chat1",
                participants: ["PAT2001", "DOC1001"],
                pinnedFor: { PAT2001: true },
                messages: [
                    { sender: "PAT2001", text: "Hello doctor.", time: nowText() },
                    { sender: "DOC1001", text: "Please keep tracking your health data.", time: nowText() }
                ]
            }
        ];

        const uploads = [
            {
                id: "up1",
                patientUID: "PAT2001",
                heartRate: "80",
                bloodPressure: "130/85",
                bloodSugar: "108",
                note: "Morning upload",
                time: nowText()
            }
        ];

        const records = {
            DOC1001: {
                today: [],
                yesterday: [],
                emergency: []
            }
        };

        localStorage.setItem(DB_KEYS.users, JSON.stringify(users));
        localStorage.setItem(DB_KEYS.chats, JSON.stringify(chats));
        localStorage.setItem(DB_KEYS.uploads, JSON.stringify(uploads));
        localStorage.setItem(DB_KEYS.records, JSON.stringify(records));
    }
}

function restoreCurrentUser() {
    const raw = localStorage.getItem(DB_KEYS.currentUser);
    if (raw) {
        state.currentUser = JSON.parse(raw);
    }
}

function getUsers() {
    return JSON.parse(localStorage.getItem(DB_KEYS.users) || "[]");
}

function saveUsers(users) {
    localStorage.setItem(DB_KEYS.users, JSON.stringify(users));
}

function getChats() {
    return JSON.parse(localStorage.getItem(DB_KEYS.chats) || "[]");
}

function saveChats(chats) {
    localStorage.setItem(DB_KEYS.chats, JSON.stringify(chats));
}

function getUploads() {
    return JSON.parse(localStorage.getItem(DB_KEYS.uploads) || "[]");
}

function saveUploads(data) {
    localStorage.setItem(DB_KEYS.uploads, JSON.stringify(data));
}

function getRecords() {
    return JSON.parse(localStorage.getItem(DB_KEYS.records) || "{}");
}

function saveRecords(data) {
    localStorage.setItem(DB_KEYS.records, JSON.stringify(data));
}

function setCurrentUser(user) {
    state.currentUser = user;
    localStorage.setItem(DB_KEYS.currentUser, JSON.stringify(user));
    localStorage.setItem(DB_KEYS.lastUID, user.uid);
    localStorage.setItem(DB_KEYS.lastRole, user.role);
}

function clearCurrentUser() {
    state.currentUser = null;
    localStorage.removeItem(DB_KEYS.currentUser);
}

function nowText() {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    const hh = String(d.getHours()).padStart(2, "0");
    const mi = String(d.getMinutes()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd} ${hh}:${mi}`;
}

function makeUID(role) {
    const n = Math.floor(1000 + Math.random() * 9000);
    return role === "doctor" ? `DOC${n}` : `PAT${n}`;
}

function findUser(uid) {
    return getUsers().find(u => u.uid === uid);
}

function pushView(view, extra = {}) {
    state.stack.push(state.view);
    state.view = view;
    Object.assign(state, extra);
    render();
}

function goBack() {
    const prev = state.stack.pop();
    if (prev) {
        state.view = prev;
        render();
    }
}

function render() {
    app.innerHTML = `
    <div class="page">
      <div class="phone">
        ${renderView()}
      </div>
    </div>
  `;
    bindEvents();
}

function topbar(left, title, right) {
    return `
    <div class="topbar">
      <div>${left || ""}</div>
      <div class="title">${title}</div>
      <div>${right || ""}</div>
    </div>
  `;
}

function backBtn() {
    return `<button class="btn btn-secondary" id="backBtn">Back</button>`;
}

function renderView() {
    switch (state.view) {
        case "home":
            return renderHome();
        case "login":
            return renderLogin();
        case "registerRole":
            return renderRegisterRole();
        case "registerDoctor":
            return renderRegisterDoctor();
        case "registerPatient":
            return renderRegisterPatient();
        case "registerDone":
            return renderRegisterDone();
        case "patientHome":
            return renderPatientHome();
        case "doctorHome":
            return renderDoctorHome();
        case "patientNewCase":
            return renderQRPage("New Case", "QRCODE");
        case "patientRemoteUpload":
            return renderPatientRemoteUpload();
        case "patientAddFriend":
            return renderPatientAddFriend();
        case "chatList":
            return renderChatList();
        case "chatRoom":
            return renderChatRoom();
        case "patientAbout":
            return renderPatientAbout();
        case "doctorEmergency":
            return renderDoctorEmergency();
        case "doctorEmergencyAccess":
            return renderDoctorEmergencyAccess();
        case "doctorPatients":
            return renderDoctorPatients();
        case "doctorPatientDetail":
            return renderDoctorPatientDetail();
        case "doctorVisit":
            return renderDoctorVisit();
        case "doctorTeam":
            return renderDoctorTeam();
        case "doctorRecords":
            return renderDoctorRecords();
        case "decorative":
            return renderDecorative();
        default:
            return renderHome();
    }
}

function renderHome() {
    return `
    ${topbar("", "Medical Platform", "")}
    <div class="content">
      <div class="card center">
        <h2>Welcome</h2>
        <p class="small">Competition demo version</p>
      </div>

      <div class="col">
        <button class="btn btn-primary btn-full" id="goLogin">Login</button>
        <button class="btn btn-secondary btn-full" id="goRegister">Register</button>
      </div>
    </div>
  `;
}

function renderLogin() {
    const lastUID = localStorage.getItem(DB_KEYS.lastUID) || "";
    const lastRole = localStorage.getItem(DB_KEYS.lastRole) || "";

    let left = "";
    let right = "";

    if (lastRole === "doctor" && lastUID) left = `<button class="btn btn-gray">110</button>`;
    if (lastRole === "patient" && lastUID) {
        left = `<button class="btn btn-gray">119</button>`;
        right = `<button class="btn btn-primary" id="emergencyQRBtn">QR</button>`;
    }

    return `
    ${topbar(left, "Login", right)}
    <div class="content">
      <div class="card">
        <div class="input-group">
          <label>UID</label>
          <input id="loginUID" value="${lastUID}" />
        </div>
        <div class="input-group">
          <label>Password</label>
          <input id="loginPassword" type="password" />
        </div>
        <div class="col">
          <button class="btn btn-primary btn-full" id="loginBtn">Enter</button>
          <button class="btn btn-gray btn-full">Forgot Password</button>
          <button class="btn btn-secondary btn-full" id="backHomeBtn">Back</button>
        </div>
      </div>

      ${lastUID ? `<div class="card small">Last login UID: ${lastUID}</div>` : ""}
    </div>
  `;
}

function renderRegisterRole() {
    return `
    ${topbar(backBtn(), "Select Role", "")}
    <div class="content">
      <div class="col">
        <button class="btn btn-primary btn-full" id="doctorRoleBtn">Doctor</button>
        <button class="btn btn-secondary btn-full" id="patientRoleBtn">Patient</button>
      </div>
    </div>
  `;
}

function renderRegisterDoctor() {
    return `
    ${topbar(backBtn(), "Doctor Register", "")}
    <div class="content">
      <div class="card">
        <div class="input-group"><label>Name</label><input id="d_name" /></div>
        <div class="input-group"><label>Phone</label><input id="d_phone" /></div>
        <div class="input-group"><label>Email</label><input id="d_email" /></div>
        <div class="input-group"><label>Hospital</label><input id="d_hospital" /></div>
        <div class="input-group"><label>Department</label><input id="d_department" /></div>
        <div class="input-group">
          <label>Position</label>
          <select id="d_position">
            <option>Attending Doctor</option>
            <option>Resident</option>
            <option>Intern</option>
            <option>Nurse</option>
            <option>Head Nurse</option>
            <option>Director</option>
            <option>Other</option>
          </select>
        </div>
        <div class="input-group"><label>Password</label><input id="d_password" type="password" /></div>
        <button class="btn btn-primary btn-full" id="submitDoctorRegister">Submit</button>
      </div>
    </div>
  `;
}

function renderRegisterPatient() {
    return `
    ${topbar(backBtn(), "Patient Register", "")}
    <div class="content">
      <div class="card">
        <div class="input-group"><label>Name</label><input id="p_name" /></div>
        <div class="input-group"><label>Phone</label><input id="p_phone" /></div>
        <div class="input-group"><label>Email</label><input id="p_email" /></div>
        <div class="input-group"><label>Main Hospital</label><input id="p_hospital" /></div>
        <div class="input-group"><label>History</label><textarea id="p_history"></textarea></div>
        <div class="input-group"><label>Allergy</label><textarea id="p_allergy"></textarea></div>
        <div class="input-group"><label>Password</label><input id="p_password" type="password" /></div>
        <button class="btn btn-primary btn-full" id="submitPatientRegister">Submit</button>
      </div>
    </div>
  `;
}

function renderRegisterDone() {
    return `
    ${topbar("", "Register Done", "")}
    <div class="content">
      <div class="card center">
        <h2>Success</h2>
        <p>Your UID: <strong>${state.currentUser ? state.currentUser.uid : ""}</strong></p>
      </div>
      <button class="btn btn-primary btn-full" id="goLoginAfterRegister">Back to Login</button>
    </div>
  `;
}

function renderPatientHome() {
    const user = state.currentUser;
    return `
    ${topbar(`<button class="btn btn-gray">119</button>`, "Patient", `<button class="btn btn-gray">Setting</button>`)}
    <div class="content">
      <div class="card">
        <div><strong>${user.name}</strong></div>
        <div class="small">UID: ${user.uid}</div>
      </div>

      <div class="grid">
        <button class="menu-btn" id="patientNewCaseBtn">New Case</button>
        <button class="menu-btn" id="patientUploadBtn">Remote Upload</button>
        <button class="menu-btn" id="patientAddFriendBtn">Add Friend</button>
        <button class="menu-btn" id="patientChatBtn">Chat</button>
        <button class="menu-btn gray">Add Family</button>
        <button class="menu-btn gray">Hospital Queue</button>
        <button class="menu-btn gray">Appointment</button>
        <button class="menu-btn" id="patientAboutBtn">About Me</button>
      </div>

      <div style="margin-top:14px;">
        <button class="btn btn-secondary btn-full" id="logoutBtn">Logout</button>
      </div>
    </div>
  `;
}

function renderDoctorHome() {
    const user = state.currentUser;
    return `
    ${topbar(`<button class="btn btn-gray">110</button>`, "Doctor", `<button class="btn btn-gray">Setting</button>`)}
    <div class="content">
      <div class="card">
        <div><strong>${user.name}</strong></div>
        <div class="small">UID: ${user.uid}</div>
      </div>

      <div class="grid">
        <button class="menu-btn" id="doctorEmergencyBtn">Emergency</button>
        <button class="menu-btn" id="doctorPatientsBtn">My Patients</button>
        <button class="menu-btn" id="doctorVisitBtn">Visit</button>
        <button class="menu-btn" id="doctorTeamBtn">Medical Team</button>
        <button class="menu-btn" id="doctorChatBtn">Chat</button>
        <button class="menu-btn" id="doctorRecordsBtn">Records</button>
      </div>

      <div style="margin-top:14px;">
        <button class="btn btn-secondary btn-full" id="logoutBtn">Logout</button>
      </div>
    </div>
  `;
}

function renderQRPage(title, text) {
    return `
    ${topbar(backBtn(), title, "")}
    <div class="content">
      <div class="card">
        <div class="qr-box">${text}</div>
      </div>
    </div>
  `;
}

function renderPatientRemoteUpload() {
    return `
    ${topbar(backBtn(), "Remote Upload", "")}
    <div class="content">
      <div class="card">
        <div class="input-group"><label>Heart Rate</label><input id="u_hr" /></div>
        <div class="input-group"><label>Blood Pressure</label><input id="u_bp" /></div>
        <div class="input-group"><label>Blood Sugar</label><input id="u_bs" /></div>
        <div class="input-group"><label>Wound Photo</label><button class="btn btn-gray btn-full">Upload Photo</button></div>
        <div class="input-group"><label>Note</label><textarea id="u_note"></textarea></div>
        <button class="btn btn-primary btn-full" id="submitUploadBtn">Submit</button>
      </div>
      <div id="uploadNotice"></div>
    </div>
  `;
}

function renderPatientAddFriend() {
    return `
    ${topbar(backBtn(), "Add Friend", "")}
    <div class="content">
      <div class="card">
        <div class="qr-box">QRCODE</div>
        <div class="small center">Scan function is decorative now.</div>
      </div>

      <div class="card">
        <div class="input-group">
          <label>Search UID</label>
          <input id="searchUID" />
        </div>
        <button class="btn btn-primary btn-full" id="searchUserBtn">Search</button>
      </div>

      <div id="searchResult"></div>
    </div>
  `;
}

function renderChatList() {
    const chats = getChats().filter(c => c.participants.includes(state.currentUser.uid));

    const html = chats.length
        ? chats.map(chat => {
            const otherUID = chat.participants.find(p => p !== state.currentUser.uid);
            const other = findUser(otherUID);
            const pinned = chat.pinnedFor && chat.pinnedFor[state.currentUser.uid];
            return `
          <div class="item clickable chatItem" data-id="${chat.id}">
            <div class="avatar-row">
              <div class="avatar">${other.name.charAt(0)}</div>
              <div>
                <div><strong>${other.name}</strong></div>
                <div class="small">${other.uid}</div>
                ${pinned ? `<div class="pinned">Pinned Specialist Doctor</div>` : ""}
              </div>
            </div>
          </div>
        `;
        }).join("")
        : `<div class="card">No chats yet.</div>`;

    return `
    ${topbar(backBtn(), "Chat", "")}
    <div class="content">
      <div class="list">${html}</div>
    </div>
  `;
}

function renderChatRoom() {
    const chat = getChats().find(c => c.id === state.selectedChatId);
    if (!chat) return renderDecorative();

    const currentUID = state.currentUser.uid;
    const otherUID = chat.participants.find(p => p !== currentUID);
    const other = findUser(otherUID);

    return `
    ${topbar(backBtn(), other.name, "")}
    <div class="content">
      <div class="chat-box">
        ${chat.messages.map(m => `
          <div class="msg ${m.sender === currentUID ? "self" : "other"}">
            <div>${m.text}</div>
            <div class="small">${m.time}</div>
          </div>
        `).join("")}
      </div>

      <div class="card">
        <div class="input-group">
          <label>Message</label>
          <textarea id="chatText"></textarea>
        </div>
        <button class="btn btn-primary btn-full" id="sendChatBtn">Send</button>
      </div>
    </div>
  `;
}

function renderPatientAbout() {
    const user = findUser(state.currentUser.uid);
    const uploads = getUploads().filter(u => u.patientUID === user.uid);

    return `
    ${topbar(backBtn(), "About Me", "")}
    <div class="content">
      <div class="card">
        <div><strong>Current Meds</strong></div>
        ${(user.currentMeds || []).map(x => `<span class="tag">${x}</span>`).join("") || "<div class='small'>None</div>"}
      </div>

      <div class="card">
        <div><strong>Allergy</strong></div>
        <div class="small">${user.allergy || "None"}</div>
      </div>

      <div class="card">
        <div><strong>Ongoing Diseases</strong></div>
        ${(user.ongoingDiseases || []).map(x => `<span class="tag">${x}</span>`).join("") || "<div class='small'>None</div>"}
        <div class="section-title">Recovered Diseases</div>
        ${(user.recoveredDiseases || []).map(x => `<span class="tag">${x}</span>`).join("") || "<div class='small'>None</div>"}
      </div>

      <div class="canvas-wrap">
        <div><strong>Blood Pressure Chart</strong></div>
        <canvas id="bpCanvas" width="360" height="160"></canvas>
      </div>

      <div class="canvas-wrap">
        <div><strong>Heart Rate Chart</strong></div>
        <canvas id="hrCanvas" width="360" height="160"></canvas>
      </div>

      <script type="application/json" id="chartData">
        ${JSON.stringify({
        bp: uploads.map(x => parseInt((x.bloodPressure || "0").split("/")[0], 10)).filter(x => !isNaN(x) && x > 0),
        hr: uploads.map(x => parseInt(x.heartRate || "0", 10)).filter(x => !isNaN(x) && x > 0)
    })}
      </script>
    </div>
  `;
}

function renderDoctorEmergency() {
    return `
    ${topbar(backBtn(), "Emergency", "")}
    <div class="content">
      <div class="warning">
        Are you sure to use emergency access?
      </div>
      <div class="row">
        <button class="btn btn-secondary btn-full" id="emergencyNoBtn">No</button>
        <button class="btn btn-danger btn-full" id="emergencyYesBtn">Yes</button>
      </div>
    </div>
  `;
}

function renderDoctorEmergencyAccess() {
    return `
    ${topbar(backBtn(), "Emergency Access", "")}
    <div class="content">
      <div class="card">
        <div class="scan-box">Scan QRCODE</div>
      </div>
      <div class="card">
        <div class="input-group">
          <label>Patient UID</label>
          <input id="emergencyPatientUID" />
        </div>
        <button class="btn btn-primary btn-full" id="emergencyOpenBtn">Open Patient Data</button>
      </div>
    </div>
  `;
}

function renderDoctorPatients() {
    const users = getUsers().filter(
        u => u.role === "patient" && u.specialistDoctorUID === state.currentUser.uid
    );

    return `
    ${topbar(backBtn(), "My Patients", "")}
    <div class="content">
      <div class="list">
        ${users.length ? users.map(u => `
          <div class="item clickable patientItem" data-uid="${u.uid}">
            <div class="avatar-row">
              <div class="avatar">${u.name.charAt(0)}</div>
              <div>
                <div><strong>${u.name}</strong></div>
                <div class="small">${u.uid}</div>
              </div>
            </div>
          </div>
        `).join("") : `<div class="card">No patients.</div>`}
      </div>
    </div>
  `;
}

function renderDoctorPatientDetail() {
    const patient = findUser(state.selectedPatientUID);
    const uploads = getUploads().filter(u => u.patientUID === state.selectedPatientUID);

    return `
    ${topbar(backBtn(), patient.name, "")}
    <div class="content">
      <div class="card">
        <div><strong>Patient UID:</strong> ${patient.uid}</div>
      </div>

      <div class="section-title">Remote Upload Records</div>
      <div class="list">
        ${uploads.length ? uploads.map(u => `
          <div class="item">
            <div><strong>Time:</strong> ${u.time}</div>
            <div><strong>Heart Rate:</strong> ${u.heartRate || "-"}</div>
            <div><strong>Blood Pressure:</strong> ${u.bloodPressure || "-"}</div>
            <div><strong>Blood Sugar:</strong> ${u.bloodSugar || "-"}</div>
            <div><strong>Note:</strong> ${u.note || "-"}</div>
          </div>
        `).join("") : `<div class="card">No records.</div>`}
      </div>
    </div>
  `;
}

function renderDoctorVisit() {
    return `
    ${topbar(backBtn(), "Visit", "")}
    <div class="content">
      <div class="card">
        <div class="scan-box">Scan QRCODE</div>
      </div>

      <div class="card">
        <div class="input-group"><label>Patient UID</label><input id="visitPatientUID" /></div>
        <div class="input-group"><label>Disease</label><input id="visitDisease" /></div>
        <div class="input-group"><label>Treatment</label><textarea id="visitTreatment"></textarea></div>
        <div class="input-group">
          <label>Medicine</label>
          <div class="col">
            <label><input type="checkbox" class="visitMed" value="Aspirin" /> Aspirin</label>
            <label><input type="checkbox" class="visitMed" value="Atorvastatin" /> Atorvastatin</label>
            <label><input type="checkbox" class="visitMed" value="Bisoprolol" /> Bisoprolol</label>
            <label><input type="checkbox" class="visitMed" value="Losartan" /> Losartan</label>
          </div>
        </div>
        <div class="input-group"><label>Note For Patient</label><textarea id="visitNote"></textarea></div>
        <button class="btn btn-primary btn-full" id="visitSubmitBtn">Upload To Hospital Cloud</button>
      </div>

      <div id="visitResult"></div>
    </div>
  `;
}

function renderDoctorTeam() {
    return `
    ${topbar(backBtn(), "Medical Team", "")}
    <div class="content">
      <div class="col">
        <button class="btn btn-gray btn-full">Generate QRCODE</button>
        <button class="btn btn-gray btn-full">Scan QRCODE</button>
      </div>
    </div>
  `;
}

function renderDoctorRecords() {
    const records = getRecords()[state.currentUser.uid] || { today: [], yesterday: [], emergency: [] };

    return `
    ${topbar(backBtn(), "Doctor Records", "")}
    <div class="content">
      <div class="section-title">Today</div>
      <div class="list">
        ${records.today.length ? records.today.map(r => `
          <div class="item">
            <div><strong>Time:</strong> ${r.time}</div>
            <div><strong>Patient UID:</strong> ${r.patientUID}</div>
            <div><strong>Backup:</strong> ${r.backup}</div>
          </div>
        `).join("") : `<div class="card">No records today.</div>`}
      </div>

      <div class="section-title">Yesterday</div>
      <div class="list">
        ${records.yesterday.length ? records.yesterday.map(r => `
          <div class="item">
            <div><strong>Time:</strong> ${r.time}</div>
            <div><strong>Patient UID:</strong> ${r.patientUID}</div>
            <div><strong>Backup:</strong> ${r.backup}</div>
          </div>
        `).join("") : `<div class="card">No records yesterday.</div>`}
      </div>

      <div class="section-title">Emergency</div>
      <div class="list">
        ${records.emergency.length ? records.emergency.map(r => `
          <div class="item">
            <div><strong>Time:</strong> ${r.time}</div>
            <div><strong>Patient UID:</strong> ${r.patientUID}</div>
          </div>
        `).join("") : `<div class="card">No emergency records.</div>`}
      </div>
    </div>
  `;
}

function renderDecorative() {
    return `
    ${topbar(backBtn(), "Decorative", "")}
    <div class="content">
      <div class="card">This page is decorative for now.</div>
    </div>
  `;
}

function bindEvents() {
    const backBtnEl = document.getElementById("backBtn");
    if (backBtnEl) backBtnEl.onclick = goBack;

    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
        logoutBtn.onclick = () => {
            clearCurrentUser();
            state.stack = [];
            state.view = "home";
            render();
        };
    }

    const goLogin = document.getElementById("goLogin");
    if (goLogin) goLogin.onclick = () => pushView("login");

    const goRegister = document.getElementById("goRegister");
    if (goRegister) goRegister.onclick = () => pushView("registerRole");

    const backHomeBtn = document.getElementById("backHomeBtn");
    if (backHomeBtn) backHomeBtn.onclick = () => {
        state.stack = [];
        state.view = "home";
        render();
    };

    const emergencyQRBtn = document.getElementById("emergencyQRBtn");
    if (emergencyQRBtn) emergencyQRBtn.onclick = () => pushView("patientNewCase");

    const loginBtn = document.getElementById("loginBtn");
    if (loginBtn) {
        loginBtn.onclick = () => {
            const uid = document.getElementById("loginUID").value.trim();
            const password = document.getElementById("loginPassword").value.trim();
            const user = findUser(uid);

            if (!user || user.password !== password) {
                alert("Login failed");
                return;
            }

            setCurrentUser(user);
            state.stack = [];
            state.view = user.role === "doctor" ? "doctorHome" : "patientHome";
            render();
        };
    }

    const doctorRoleBtn = document.getElementById("doctorRoleBtn");
    if (doctorRoleBtn) doctorRoleBtn.onclick = () => pushView("registerDoctor");

    const patientRoleBtn = document.getElementById("patientRoleBtn");
    if (patientRoleBtn) patientRoleBtn.onclick = () => pushView("registerPatient");

    const submitDoctorRegister = document.getElementById("submitDoctorRegister");
    if (submitDoctorRegister) {
        submitDoctorRegister.onclick = () => {
            const users = getUsers();
            const newUser = {
                uid: makeUID("doctor"),
                role: "doctor",
                name: document.getElementById("d_name").value.trim() || "New Doctor",
                phone: document.getElementById("d_phone").value.trim(),
                email: document.getElementById("d_email").value.trim(),
                hospital: document.getElementById("d_hospital").value.trim(),
                department: document.getElementById("d_department").value.trim(),
                position: document.getElementById("d_position").value,
                password: document.getElementById("d_password").value.trim() || "1234",
                specialistPatients: []
            };
            users.push(newUser);
            saveUsers(users);

            const records = getRecords();
            records[newUser.uid] = { today: [], yesterday: [], emergency: [] };
            saveRecords(records);

            setCurrentUser(newUser);
            state.stack = [];
            state.view = "registerDone";
            render();
        };
    }

    const submitPatientRegister = document.getElementById("submitPatientRegister");
    if (submitPatientRegister) {
        submitPatientRegister.onclick = () => {
            const users = getUsers();
            const newUser = {
                uid: makeUID("patient"),
                role: "patient",
                name: document.getElementById("p_name").value.trim() || "New Patient",
                phone: document.getElementById("p_phone").value.trim(),
                email: document.getElementById("p_email").value.trim(),
                mainHospital: document.getElementById("p_hospital").value.trim(),
                history: document.getElementById("p_history").value.trim(),
                allergy: document.getElementById("p_allergy").value.trim(),
                currentMeds: [],
                recoveredDiseases: [],
                ongoingDiseases: [],
                password: document.getElementById("p_password").value.trim() || "1234",
                specialistDoctorUID: "",
                friends: []
            };
            users.push(newUser);
            saveUsers(users);

            setCurrentUser(newUser);
            state.stack = [];
            state.view = "registerDone";
            render();
        };
    }

    const goLoginAfterRegister = document.getElementById("goLoginAfterRegister");
    if (goLoginAfterRegister) {
        goLoginAfterRegister.onclick = () => {
            clearCurrentUser();
            state.stack = [];
            state.view = "login";
            render();
        };
    }

    const patientNewCaseBtn = document.getElementById("patientNewCaseBtn");
    if (patientNewCaseBtn) patientNewCaseBtn.onclick = () => pushView("patientNewCase");

    const patientUploadBtn = document.getElementById("patientUploadBtn");
    if (patientUploadBtn) patientUploadBtn.onclick = () => pushView("patientRemoteUpload");

    const patientAddFriendBtn = document.getElementById("patientAddFriendBtn");
    if (patientAddFriendBtn) patientAddFriendBtn.onclick = () => pushView("patientAddFriend");

    const patientChatBtn = document.getElementById("patientChatBtn");
    if (patientChatBtn) patientChatBtn.onclick = () => pushView("chatList");

    const patientAboutBtn = document.getElementById("patientAboutBtn");
    if (patientAboutBtn) pushAfterRenderButton(patientAboutBtn, "patientAbout");

    const doctorEmergencyBtn = document.getElementById("doctorEmergencyBtn");
    if (doctorEmergencyBtn) doctorEmergencyBtn.onclick = () => pushView("doctorEmergency");

    const doctorPatientsBtn = document.getElementById("doctorPatientsBtn");
    if (doctorPatientsBtn) doctorPatientsBtn.onclick = () => pushView("doctorPatients");

    const doctorVisitBtn = document.getElementById("doctorVisitBtn");
    if (doctorVisitBtn) doctorVisitBtn.onclick = () => pushView("doctorVisit");

    const doctorTeamBtn = document.getElementById("doctorTeamBtn");
    if (doctorTeamBtn) doctorTeamBtn.onclick = () => pushView("doctorTeam");

    const doctorChatBtn = document.getElementById("doctorChatBtn");
    if (doctorChatBtn) doctorChatBtn.onclick = () => pushView("chatList");

    const doctorRecordsBtn = document.getElementById("doctorRecordsBtn");
    if (doctorRecordsBtn) doctorRecordsBtn.onclick = () => pushView("doctorRecords");

    const submitUploadBtn = document.getElementById("submitUploadBtn");
    if (submitUploadBtn) {
        submitUploadBtn.onclick = () => {
            const uploads = getUploads();
            const data = {
                id: `up${Date.now()}`,
                patientUID: state.currentUser.uid,
                heartRate: document.getElementById("u_hr").value.trim(),
                bloodPressure: document.getElementById("u_bp").value.trim(),
                bloodSugar: document.getElementById("u_bs").value.trim(),
                note: document.getElementById("u_note").value.trim(),
                time: nowText()
            };

            if (!data.heartRate && !data.bloodPressure && !data.bloodSugar && !data.note) {
                alert("Please fill at least one field");
                return;
            }

            uploads.unshift(data);
            saveUploads(uploads);

            document.getElementById("uploadNotice").innerHTML = `<div class="notice">Upload success</div>`;
        };
    }

    const searchUserBtn = document.getElementById("searchUserBtn");
    if (searchUserBtn) {
        searchUserBtn.onclick = () => {
            const uid = document.getElementById("searchUID").value.trim();
            const user = findUser(uid);
            const result = document.getElementById("searchResult");

            if (!user || user.uid === state.currentUser.uid) {
                result.innerHTML = `<div class="warning">User not found</div>`;
                return;
            }

            result.innerHTML = `
        <div class="card">
          <div class="avatar-row">
            <div class="avatar">${user.name.charAt(0)}</div>
            <div>
              <div><strong>${user.name}</strong></div>
              <div class="small">${user.uid} / ${user.role}</div>
            </div>
          </div>
          <div class="col" style="margin-top:12px;">
            <button class="btn btn-primary btn-full" id="confirmAddFriend">Add Friend</button>
            ${user.role === "doctor" ? `<button class="btn btn-secondary btn-full" id="confirmSpecialDoctor">Set Specialist Doctor</button>` : ""}
          </div>
        </div>
      `;

            const confirmAddFriend = document.getElementById("confirmAddFriend");
            if (confirmAddFriend) {
                confirmAddFriend.onclick = () => {
                    addFriend(state.currentUser.uid, user.uid);
                    ensureChat(state.currentUser.uid, user.uid, false);
                    result.innerHTML = `<div class="notice">Friend added</div>`;
                };
            }

            const confirmSpecialDoctor = document.getElementById("confirmSpecialDoctor");
            if (confirmSpecialDoctor) {
                confirmSpecialDoctor.onclick = () => {
                    addFriend(state.currentUser.uid, user.uid);
                    setSpecialDoctor(state.currentUser.uid, user.uid);
                    ensureChat(state.currentUser.uid, user.uid, true);
                    result.innerHTML = `<div class="notice">Specialist doctor linked</div>`;
                };
            }
        };
    }

    document.querySelectorAll(".chatItem").forEach(el => {
        el.onclick = () => {
            state.selectedChatId = el.dataset.id;
            pushView("chatRoom");
        };
    });

    const sendChatBtn = document.getElementById("sendChatBtn");
    if (sendChatBtn) {
        sendChatBtn.onclick = () => {
            const text = document.getElementById("chatText").value.trim();
            if (!text) return;
            const chats = getChats();
            const chat = chats.find(c => c.id === state.selectedChatId);
            if (!chat) return;

            chat.messages.push({
                sender: state.currentUser.uid,
                text,
                time: nowText()
            });

            saveChats(chats);
            render();
        };
    }

    const emergencyNoBtn = document.getElementById("emergencyNoBtn");
    if (emergencyNoBtn) emergencyNoBtn.onclick = () => goBack();

    const emergencyYesBtn = document.getElementById("emergencyYesBtn");
    if (emergencyYesBtn) emergencyYesBtn.onclick = () => pushView("doctorEmergencyAccess");

    const emergencyOpenBtn = document.getElementById("emergencyOpenBtn");
    if (emergencyOpenBtn) {
        emergencyOpenBtn.onclick = () => {
            const uid = document.getElementById("emergencyPatientUID").value.trim();
            const patient = findUser(uid);
            if (!patient || patient.role !== "patient") {
                alert("Patient not found");
                return;
            }

            const records = getRecords();
            if (!records[state.currentUser.uid]) {
                records[state.currentUser.uid] = { today: [], yesterday: [], emergency: [] };
            }
            records[state.currentUser.uid].emergency.unshift({
                time: nowText(),
                patientUID: uid
            });
            saveRecords(records);

            state.selectedPatientUID = uid;
            pushView("doctorPatientDetail");
        };
    }

    document.querySelectorAll(".patientItem").forEach(el => {
        el.onclick = () => {
            state.selectedPatientUID = el.dataset.uid;
            pushView("doctorPatientDetail");
        };
    });

    const visitSubmitBtn = document.getElementById("visitSubmitBtn");
    if (visitSubmitBtn) {
        visitSubmitBtn.onclick = () => {
            const patientUID = document.getElementById("visitPatientUID").value.trim();
            const patient = findUser(patientUID);
            if (!patient || patient.role !== "patient") {
                alert("Patient not found");
                return;
            }

            const meds = Array.from(document.querySelectorAll(".visitMed:checked")).map(x => x.value);
            const disease = document.getElementById("visitDisease").value.trim();
            const treatment = document.getElementById("visitTreatment").value.trim();
            const note = document.getElementById("visitNote").value.trim();

            state.tempVisitData = {
                time: nowText(),
                patientUID,
                disease,
                treatment,
                meds,
                note
            };

            document.getElementById("visitResult").innerHTML = `
        <div class="notice">Uploaded to hospital cloud</div>
        <button class="btn btn-primary btn-full" id="sendToPatientBtn">Send Data To Patient</button>
      `;

            const sendToPatientBtn = document.getElementById("sendToPatientBtn");
            if (sendToPatientBtn) {
                sendToPatientBtn.onclick = () => {
                    saveVisitToPatient(state.tempVisitData);
                    document.getElementById("visitResult").innerHTML = `<div class="notice">Patient data updated and doctor record saved</div>`;
                };
            }
        };
    }

    if (state.view === "patientAbout") {
        drawCharts();
    }
}

function pushAfterRenderButton(button, view) {
    button.onclick = () => pushView(view);
}

function addFriend(uid1, uid2) {
    const users = getUsers();
    const a = users.find(u => u.uid === uid1);
    const b = users.find(u => u.uid === uid2);
    if (!a || !b) return;

    if (!a.friends) a.friends = [];
    if (!b.friends) b.friends = [];

    if (!a.friends.includes(uid2)) a.friends.push(uid2);
    if (!b.friends.includes(uid1)) b.friends.push(uid1);

    saveUsers(users);
}

function setSpecialDoctor(patientUID, doctorUID) {
    const users = getUsers();
    const patient = users.find(u => u.uid === patientUID && u.role === "patient");
    const doctor = users.find(u => u.uid === doctorUID && u.role === "doctor");
    if (!patient || !doctor) return;

    patient.specialistDoctorUID = doctorUID;
    if (!doctor.specialistPatients) doctor.specialistPatients = [];
    if (!doctor.specialistPatients.includes(patientUID)) {
        doctor.specialistPatients.push(patientUID);
    }

    saveUsers(users);
}

function ensureChat(uid1, uid2, pinDoctor) {
    const chats = getChats();
    let chat = chats.find(c => c.participants.includes(uid1) && c.participants.includes(uid2) && c.participants.length === 2);

    if (!chat) {
        chat = {
            id: `chat${Date.now()}`,
            participants: [uid1, uid2],
            pinnedFor: {},
            messages: []
        };
        chats.push(chat);
    }

    if (pinDoctor) {
        chat.pinnedFor[uid1] = true;
    }

    saveChats(chats);
}

function saveVisitToPatient(visitData) {
    const users = getUsers();
    const patient = users.find(u => u.uid === visitData.patientUID && u.role === "patient");
    if (!patient) return;

    if (!patient.ongoingDiseases) patient.ongoingDiseases = [];
    if (visitData.disease && !patient.ongoingDiseases.includes(visitData.disease)) {
        patient.ongoingDiseases.push(visitData.disease);
    }

    if (!patient.currentMeds) patient.currentMeds = [];
    visitData.meds.forEach(m => {
        if (!patient.currentMeds.includes(m)) patient.currentMeds.push(m);
    });

    saveUsers(users);

    const records = getRecords();
    if (!records[state.currentUser.uid]) {
        records[state.currentUser.uid] = { today: [], yesterday: [], emergency: [] };
    }

    records[state.currentUser.uid].today.unshift({
        time: visitData.time,
        patientUID: visitData.patientUID,
        backup: `${visitData.disease} | ${visitData.treatment} | ${visitData.meds.join(", ")} | ${visitData.note}`
    });

    saveRecords(records);
}

function drawCharts() {
    const dataEl = document.getElementById("chartData");
    if (!dataEl) return;
    const data = JSON.parse(dataEl.textContent);

    drawLine("bpCanvas", data.bp);
    drawLine("hrCanvas", data.hr);
}

function drawLine(canvasId, values) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = "#d1d5db";
    ctx.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
        const y = 20 + i * 35;
        ctx.beginPath();
        ctx.moveTo(20, y);
        ctx.lineTo(w - 20, y);
        ctx.stroke();
    }

    if (!values.length) {
        ctx.fillStyle = "#6b7280";
        ctx.font = "14px Arial";
        ctx.fillText("No data", 20, 80);
        return;
    }

    const max = Math.max(...values);
    const min = Math.min(...values);
    const stepX = values.length > 1 ? (w - 40) / (values.length - 1) : 100;

    ctx.strokeStyle = "#2563eb";
    ctx.lineWidth = 2;
    ctx.beginPath();

    values.forEach((v, i) => {
        const x = 20 + i * stepX;
        const ratio = (v - min) / ((max - min) || 1);
        const y = h - 20 - ratio * (h - 40);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });

    ctx.stroke();
}

init();