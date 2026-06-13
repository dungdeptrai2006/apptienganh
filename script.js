// ==========================================
// KHO DỮ LIỆU GAME (DATABASE ĐA DẠNG)
// ==========================================
const matrixDatabase = {
    users: {
        "dung": { password: "123", currentLevel: 1, exp: 0, coin: 100, heart: 3 }
    },
    // HỆ THỐNG NHIỆM VỤ ĐA DẠNG (Xoay vòng tự động lên 100 màn)
    nodes: {
        1: { type: "flashcard", title: "MÀN 1: VOCABULARY - ACADEMIC", content: "Từ khóa: <strong>Procrastinate</strong> (v) <br><br> Nghĩa: Trì hoãn, khất lần. <br>Ví dụ: People often procrastinate when faced with a difficult task.", time: 15 },
        2: { type: "quiz", title: "MÀN 2: READING - SYNONYM", question: "Đâu là từ đồng nghĩa chính xác nhất của từ \"Diminish\"?", answers: ["A. Increase (Tăng)", "B. Reduce (Giảm bớt)", "C. Maintain (Duy trì)"], correct: 1, time: 25 },
        3: { type: "quiz", title: "MÀN 3: WRITING TASK 2 - LINKING WORDS", question: "Chọn từ nối tương phản phù hợp: \"___ some people support technology, others oppose it.\"", answers: ["A. However", "B. While", "C. Therefore"], correct: 1, time: 20 },
        4: { type: "flashcard", title: "MÀN 4: SPEAKING - ACADEMIC VERBS", content: "Từ khóa: <strong>Allocate</strong> (v) <br><br> Nghĩa: Phân bổ (ngân sách, nguồn lực). <br>Ví dụ: The government should allocate more budget to education.", time: 15 },
        5: { type: "quiz", title: "MÀN 5: LISTENING - SIGNPOSTING", question: "Cụm từ \"Moving on to...\" dùng để làm gì trong bài nghe?", answers: ["A. Tóm tắt lại ý cũ", "B. Chuyển sang một ý mới", "C. Đưa ra ví dụ phản bác"], correct: 1, time: 20 },
        6: { type: "quiz", title: "MÀN 6: GRAMMAR - INVERSION (ĐẢO NGỮ)", question: "Hoàn thành câu: \"Hardly ___ entered the room when the phone rang.\"", answers: ["A. had he", "B. he had", "C. did he"], correct: 0, time: 25 },
        7: { type: "flashcard", title: "MÀN 7: VOCABULARY - ENVIRONMENT", content: "Từ khóa: <strong>Biodegradable</strong> (adj) <br><br> Nghĩa: Có thể phân hủy sinh học. <br>Ví dụ: We should use biodegradable plastic bags to protect nature.", time: 15 },
        8: { type: "quiz", title: "MÀN 8: READING - TRUE/FALSE/NOT GIVEN", question: "Đoạn văn: \"Computers were invented in the 20th century.\" <br> Câu hỏi: \"Computers are the greatest invention.\" Chọn đáp án:", answers: ["A. True", "B. False", "C. Not Given"], correct: 2, time: 30 },
        9: { type: "quiz", title: "MÀN 9: WRITING - COLLOCATION", question: "Cụm từ nào đi với 'crime' có nghĩa là phạm tội?", answers: ["A. Make a crime", "B. Commit a crime", "C. Do a crime"], correct: 1, time: 15 },
        10: { type: "quiz", title: "MÀN 10: SPEAKING - IDIOM HIGH-SCORE", question: "Thành ngữ \"Once in a blue moon\" có nghĩa là gì?", answers: ["A. Rất thường xuyên", "B. Không bao giờ xảy ra", "C. Cực kỳ hiếm khi"], correct: 2, time: 20 }
    }
};

// Biến toàn cục theo dõi trạng thái phiên chơi hiện tại
let currentUser = null;
let countdownTimer = null;
let timeLeft = 0;
let isRegisterMode = false;

// ==========================================
// CƠ CHẾ XỬ LÝ ĐĂNG NHẬP / ĐĂNG KÝ
// ==========================================
function toggleAuthMode(toRegister) {
    isRegisterMode = toRegister;
    const title = document.getElementById("auth-title");
    const btn = document.getElementById("mainAuthBtn");
    const toggleText = document.getElementById("authToggleText");

    if (isRegisterMode) {
        title.innerText = "ĐĂNG KÝ ĐẶC VỤ NEW";
        btn.innerText = "KÍCH HOẠT TÀI KHOẢN";
        toggleText.innerHTML = 'Đã có tài khoản đặc vụ? <span onclick="toggleAuthMode(false)">Đăng nhập ngay</span>';
    } else {
        title.innerText = "ĐĂNG NHẬP MA TRẬN";
        btn.innerText = "ĐĂNG NHẬP ĐẶC VỤ";
        toggleText.innerHTML = 'Chưa có tài khoản đặc vụ? <span onclick="toggleAuthMode(true)">Đăng ký ngay</span>';
    }
}

function handleLoginSubmit() {
    const userInp = document.getElementById("authUsername").value.trim();
    const passInp = document.getElementById("authPassword").value.trim();

    if (!userInp || !passInp) {
        showSystemAlert("HỆ THỐNG", "Vui lòng nhập đầy đủ tài khoản và mật mã!", false);
        return;
    }

    if (isRegisterMode) {
        if (matrixDatabase.users[userInp]) {
            showSystemAlert("CẢNH BÁO", "Mã đặc vụ này đã tồn tại trên máy chủ!", false);
        } else {
            matrixDatabase.users[userInp] = { password: passInp, currentLevel: 1, exp: 0, coin: 100, heart: 3 };
            showSystemAlert("THÀNH CÔNG", "Đăng ký Đặc vụ mới thành công! Tiến hành đăng nhập...", true);
            toggleAuthMode(false);
        }
    } else {
        const account = matrixDatabase.users[userInp];
        if (account && account.password === passInp) {
            currentUser = userInp;
            showSystemAlert("KẾT NỐI", "Xác thực đặc vụ thành công! Đang tải dữ liệu...", true);
            
            document.getElementById("auth-screen-layout").style.display = "none";
            document.getElementById("main-game-layout").style.display = "flex";
            
            syncUserTopBarData();
            renderRoadmapProgress();
            loadActiveNodeTask();
        } else {
            showSystemAlert("THẤT BẠI", "Tài khoản hoặc Mật mã mật sai mã hóa!", false);
        }
    }
}

// ==========================================
// HÀM ĐỒNG BỘ DỮ LIỆU & TRANG CÁ NHÂN
// ==========================================
function syncUserTopBarData() {
    if (!currentUser) return;
    const data = matrixDatabase.users[currentUser];
    
    document.getElementById("userDisplay").innerText = currentUser;
    document.getElementById("val-current-level").innerText = data.currentLevel;
    document.getElementById("val-exp").innerText = data.exp;
    document.getElementById("val-coin").innerText = data.coin;
    document.getElementById("val-heart").innerText = data.heart;

    // Đồng bộ vào tab Trang cá nhân
    document.getElementById("profileUsername").innerText = currentUser.toUpperCase();
    document.getElementById("profileAvatarLetter").innerText = currentUser.charAt(0).toUpperCase();
    document.getElementById("profileLevel").innerText = data.currentLevel + "/100 Màn";
    document.getElementById("profileCoin").innerText = data.coin + " 💎";
    document.getElementById("profileExp").innerText = data.exp + " KN";
    document.getElementById("profileHeart").innerText = data.heart + "/3 ❤️";
}

function switchTab(tabId, el) {
    if (el) {
        document.querySelectorAll(".nav-item").forEach(i => i.classList.remove("active"));
        el.classList.add("active");
    }
    document.querySelectorAll(".tab-panel").forEach(t => t.classList.remove("active"));
    document.getElementById(tabId).classList.add("active");

    // Nếu bấm sang tab cửa hàng thì dựng luôn danh sách đồ đa dạng
    if(tabId === 'shop-tab') {
        renderCyberShopItems();
    }
}

function logoutSystem() {
    clearInterval(countdownTimer);
    currentUser = null;
    document.getElementById("main-game-layout").style.display = "none";
    document.getElementById("auth-screen-layout").style.display = "flex";
    document.getElementById("authUsername").value = "";
    document.getElementById("authPassword").value = "";
    document.getElementById("userDisplay").innerText = "Chưa Đăng Nhập";
    switchTab('study-tab', document.getElementById("btn-tab-study"));
    showSystemAlert("HỆ THỐNG", "Đã ngắt kết nối an toàn khỏi Ma Trận.", true);
}

// ==========================================
// LOGIC VẬN HÀNH GAME & ROADMAP TỰ ĐỘNG
// ==========================================
function renderRoadmapProgress() {
    const container = document.getElementById("roadmapMatrixContainer");
    container.innerHTML = "";
    const userLvl = matrixDatabase.users[currentUser].currentLevel;

    // Bản đồ hiển thị động 6 nút xung quanh vị trí người chơi
    let startNode = Math.max(1, userLvl - 2);
    let endNode = startNode + 5;

    for (let i = startNode; i <= endNode; i++) {
        const node = document.createElement("div");
        node.className = "roadmap-node";
        node.innerText = i;
        if (i < userLvl) node.classList.add("passed");
        else if (i === userLvl) node.classList.add("active");
        else node.classList.add("locked");
        container.appendChild(node);
    }
}

function loadActiveNodeTask() {
    clearInterval(countdownTimer);
    const userLvl = matrixDatabase.users[currentUser].currentLevel;
    const taskArea = document.getElementById("exercise-workspace-area");
    
    // Thuật toán cuốn chiếu: Nếu vượt quá 10 bài, tự động quay vòng lại kho bài tập để chạy đủ 100 màn
    let calculatedIndex = userLvl;
    if (userLvl > 10) {
        calculatedIndex = (userLvl % 10) === 0 ? 10 : (userLvl % 10);
    }
    
    const nodeData = matrixDatabase.nodes[calculatedIndex];

    if (userLvl > 100) {
        taskArea.innerHTML = `<h3>🏆 VĨ ĐẠI! ĐẶC VỤ ĐÃ HOÀN THÀNH TOÀN BỘ 100 MÀN MATRIX!</h3>`;
        document.getElementById("lbl-timer-type").innerText = "HOÀN THÀNH";
        document.getElementById("countdownClock").innerText = "🏆";
        return;
    }

    timeLeft = nodeData.time;
    document.getElementById("countdownClock").innerText = timeLeft + "s";

    if (nodeData.type === "flashcard") {
        document.getElementById("lbl-timer-type").innerText = "Đọc Ghi Nhớ Flashcard";
        taskArea.innerHTML = `
            <div class="flashcard-box">
                <span style="color:#00f2fe; font-size:12px; font-weight:bold;">[HỆ THỐNG KIẾN THỨC NẠP VÀO]</span>
                <h3 style="margin-top:10px; color:#fff;">${nodeData.title}</h3>
                <p class="flashcard-text" style="background:rgba(255,255,255,0.02); padding:20px; border-radius:8px; margin-top:15px; border-left:3px solid #00f2fe;">${nodeData.content}</p>
            </div>`;
    } else if (nodeData.type === "quiz") {
        document.getElementById("lbl-timer-type").innerText = "Trắc Nghiệm Logic";
        let answersHtml = nodeData.answers.map((ans, idx) => `
            <label class="quiz-option-item" style="display:flex; align-items:center; background:#1a1d30; padding:12px; margin:10px 0; border-radius:6px; cursor:pointer; width:100%; border:1px solid rgba(255,255,255,0.05);">
                <input type="radio" name="matrixQuizAns" value="${idx}" style="margin-right:12px;"> <span style="color:#fff;">${ans}</span>
            </label>
        `).join("");
        taskArea.innerHTML = `
            <div class="quiz-box">
                <span style="color:#9b51e0; font-size:12px; font-weight:bold;">[ẢI THỬ THÁCH TƯ DUY]</span>
                <h3 style="margin-top:10px; color:#fff;">${nodeData.title}</h3>
                <p class="quiz-question" style="margin:15px 0; font-size:16px; color:#a0aec0;">${nodeData.question}</p>
                <div class="quiz-options-group">${answersHtml}</div>
            </div>`;
    }

    countdownTimer = setInterval(() => {
        timeLeft--;
        document.getElementById("countdownClock").innerText = timeLeft + "s";
        if (timeLeft <= 0) {
            clearInterval(countdownTimer);
            handleTaskTimeout();
        }
    }, 1000);
}

function verifyActiveNodeTask() {
    const userLvl = matrixDatabase.users[currentUser].currentLevel;
    let calculatedIndex = userLvl > 10 ? ((userLvl % 10) === 0 ? 10 : (userLvl % 10)) : userLvl;
    const nodeData = matrixDatabase.nodes[calculatedIndex];

    if (!nodeData) return;

    if (nodeData.type === "flashcard") {
        executePassNodeSuccess();
    } else if (nodeData.type === "quiz") {
        const selected = document.querySelector('input[name="matrixQuizAns"]:checked');
        if (!selected) {
            showSystemAlert("CẢNH BÁO", "Đặc vụ chưa chọn phương án câu trả lời!", false);
            return;
        }
        if (parseInt(selected.value) === nodeData.correct) {
            executePassNodeSuccess();
        } else {
            executeFailNodePenalty();
        }
    }
}

function executePassNodeSuccess() {
    const uData = matrixDatabase.users[currentUser];
    uData.currentLevel += 1;
    uData.coin += 25; // Mỗi màn đúng được +25 Kim Cương
    uData.exp += 15;  // Mỗi màn đúng được +15 EXP
    
    showSystemAlert("CHÍNH XÁC", "Hệ thống thông qua! +25 💎, +15 KN.", true);
    syncUserTopBarData();
    renderRoadmapProgress();
    loadActiveNodeTask();
}

function executeFailNodePenalty() {
    const uData = matrixDatabase.users[currentUser];
    uData.heart -= 1;
    
    if (uData.heart <= 0) {
        uData.heart = 3;
        uData.currentLevel = 1; // Rớt về Màn 1 nếu hết sạch mạng
        showSystemAlert("TỬ TRẬN", "Hết mạng sinh mệnh! Bạn bị quét sạch tiến trình về Màn 1.", false);
    } else {
        showSystemAlert("SAI RỒI", "Đáp sai mã khóa ma trận! Hao hụt 1 mạng ❤️.", false);
    }
    syncUserTopBarData();
    renderRoadmapProgress();
    loadActiveNodeTask();
}

function handleTaskTimeout() {
    showSystemAlert("HẾT GIỜ", "Xung nhịp cạn kiệt! Hệ thống tự động trừ 1 sinh mệnh.", false);
    executeFailNodePenalty();
}

// ==========================================
// CƠ CHẾ CỬA HÀNG ĐA DẠNG VẬT PHẨM
// ==========================================
function renderCyberShopItems() {
    const shopTab = document.getElementById("shop-tab");
    shopTab.innerHTML = `
        <h2>CỬA HÀNG TIẾP TẾ MA TRẬN</h2>
        <p style="color:#a0aec0; font-size:14px; margin-bottom:20px;">Sử dụng Kim Cương 💎 tích lũy từ các màn để đổi trang bị sinh tồn.</p>
        <div class="grid-panel">
            <div class="item-card">
                <div>
                    <h4 class="item-title" style="color:#ff4757;">❤️ Nạp Đầy Sinh Mệnh</h4>
                    <p class="item-desc">Hồi ngay lập tức lập tức đầy 3/3 mạng cho màn chơi hiện tại để tránh bị reset.</p>
                </div>
                <button class="buy-btn" onclick="buyItemLogic('heart', 60)">Đổi Lấy 60 💎</button>
            </div>
            <div class="item-card">
                <div>
                    <h4 class="item-title" style="color:#00f2fe;">⚡ Thuốc Kích Thích EXP</h4>
                    <p class="item-desc">Bơm thẳng trực tiếp +50 điểm Kinh Nghiệm (KN) vào hồ sơ đặc vụ để thăng cấp nhanh.</p>
                </div>
                <button class="buy-btn" style="background:#00f2fe;" onclick="buyItemLogic('exp', 40)">Đổi Lấy 40 💎</button>
            </div>
            <div class="item-card">
                <div>
                    <h4 class="item-title" style="color:#9b51e0;">🎁 Hộp Quà May Mắn</h4>
                    <p class="item-desc">Thử vận may! Mở ra ngẫu nhiên nhận được từ 10 đến 100 điểm Kinh Nghiệm.</p>
                </div>
                <button class="buy-btn" style="background:#9b51e0; color:white;" onclick="buyItemLogic('lucky', 30)">Đổi Lấy 30 💎</button>
            </div>
        </div>
    `;
}

function buyItemLogic(itemType, cost) {
    const uData = matrixDatabase.users[currentUser];
    if (uData.coin < cost) {
        showSystemAlert("THẤT BẠI", "Tài sản tích lũy không đủ Kim cương 💎!", false);
        return;
    }

    if (itemType === 'heart') {
        if (uData.heart >= 3) {
            showSystemAlert("HỆ THỐNG", "Chỉ số sinh mệnh đang ở mức tối đa (3/3), không cần mua!", true);
            return;
        }
        uData.coin -= cost;
        uData.heart = 3;
        showSystemAlert("THÀNH CÔNG", "Đã nạp đầy 3 mạng sinh mệnh! ❤️", true);
    } 
    else if (itemType === 'exp') {
        uData.coin -= cost;
        uData.exp += 50;
        showSystemAlert("THÀNH CÔNG", "Hồ sơ được cộng thêm +50 điểm EXP! ⚡", true);
    } 
    else if (itemType === 'lucky') {
        uData.coin -= cost;
        // Ngẫu nhiên từ 10 đến 100
        const bonusExp = Math.floor(Math.random() * 91) + 10;
        uData.exp += bonusExp;
        showSystemAlert("MAY MẮN", `Mở hộp quà thành công! Bạn nhận được +${bonusExp} EXP! 🎁`, true);
    }

    syncUserTopBarData();
}

// Hệ thống hiện Alert thông báo
function showSystemAlert(title, msg, isSuccess) {
    const box = document.getElementById("sysAlert");
    document.getElementById("alertTitle").innerText = title;
    document.getElementById("alertMsg").innerText = msg;
    box.style.borderLeft = isSuccess ? "4px solid #00f2fe" : "4px solid #ff4757";
    box.classList.add("show");
    setTimeout(() => box.classList.remove("show"), 3500);
}
