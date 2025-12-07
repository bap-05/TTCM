// --- DỮ LIỆU GIẢ LẬP ---

// Hàm lấy dữ liệu từ localStorage
function getStorageData(key, defaultData) {
    const data = localStorage.getItem(key);
    if(data) {
        return JSON.parse(data);
    } else {
        localStorage.setItem(key, JSON.stringify(defaultData));
        return defaultData;
    }
}

// Hàm lưu dữ liệu vào localStorage
function setStorageData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

// 1. Danh sách tài khoản hệ thống
const defaultAccounts = [
    { maTK: "TK001", user: "truongthon01", ten: "Nguyễn Văn A", maNK: null, role: "Trưởng Thôn", status: "Active" },
    { maTK: "TK002", user: "congan01", ten: "Lê Văn B", maNK: null, role: "Công An Xã", status: "Active" },
    { maTK: "TK003", user: "034099001234", ten: "Trần Thị C", maNK: "NK003", role: "Người Dân", status: "Locked" },
    { maTK: "TK004", user: "038088005678", ten: "Hoàng Văn D", maNK: "NK004", role: "Người Dân", status: "Active" },
];

let accounts = getStorageData('accounts', defaultAccounts);

// 2. Danh sách bài đăng thông báo
let posts = [
    { maBai: "BD001", tieuDe: "Lịch tiêm chủng mở rộng tháng 12/2025", ngayDang: "2025-11-30", nguoiDang: "Cán bộ UBND" },
    { maBai: "BD002", tieuDe: "Thông báo về việc làm CCCD gắn chip đợt 3", ngayDang: "2025-12-01", nguoiDang: "Cán bộ UBND" },
    { maBai: "BD003", tieuDe: "Mời họp cử tri thôn 1, 2, 3", ngayDang: "2025-12-05", nguoiDang: "Văn phòng Xã" },
];

// --- HÀM XỬ LÝ CHUNG ---

// Chuyển Tab
window.switchTab = function(tabId, element) {
    // Ẩn nội dung cũ
    document.querySelectorAll('.tab-pane').forEach(el => el.classList.remove('active'));
    // Bỏ active menu cũ (cả sidebar và nav-tab)
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.menu-link').forEach(el => el.classList.remove('active'));

    // Hiện tab mới
    document.getElementById(tabId).classList.add('active');
    
    // Active menu được click (nếu là nav-item)
    if(element.classList.contains('nav-item')) {
        element.classList.add('active');
    }
    // Logic đồng bộ sidebar nếu cần (ở đây đơn giản hóa)
}

// --- LOGIC QUẢN LÝ TÀI KHOẢN ---

function renderAccounts(data) {
    const tbody = document.getElementById("accountTableBody");
    tbody.innerHTML = "";
    
    data.forEach(acc => {
        let statusBadge = acc.status === 'Active' 
            ? `<span class="status-badge status-active">Hoạt động</span>` 
            : `<span class="status-badge status-locked">Đã khóa</span>`;
            
        let actionBtn = acc.status === 'Active'
            ? `<button class="action-btn" onclick="toggleStatus('${acc.maTK}')" title="Khóa tài khoản" style="color: #e74c3c;"><i class="fa-solid fa-lock"></i></button>`
            : `<button class="action-btn" onclick="toggleStatus('${acc.maTK}')" title="Mở khóa" style="color: #27ae60;"><i class="fa-solid fa-lock-open"></i></button>`;

        // Hiển thị Mã NK chỉ cho Người Dân
        let maNKDisplay = acc.role === "Người Dân" 
            ? (acc.maNK ? `<span style="background: #e8f0fe; color: #1967d2; padding: 2px 8px; border-radius: 4px; font-size: 12px;">${acc.maNK}</span>` : '<span style="color: #999;">-</span>')
            : '<span style="color: #999;">-</span>';

        tbody.innerHTML += `
            <tr>
                <td><strong>${acc.maTK}</strong></td>
                <td>${acc.user}</td>
                <td>${acc.ten}</td>
                <td>${maNKDisplay}</td>
                <td>${acc.role}</td>
                <td>${statusBadge}</td>
                <td style="text-align: right;">
                    <button class="action-btn" style="color: #3498db;" title="Đặt lại mật khẩu"><i class="fa-solid fa-key"></i></button>
                    ${actionBtn}
                    <button class="action-btn delete-btn" onclick="deleteAccount('${acc.maTK}')" title="Xóa tài khoản"><i class="fa-solid fa-trash"></i></button>
                </td>
            </tr>
        `;
    });
}

window.toggleStatus = function(maTK) {
    const acc = accounts.find(a => a.maTK === maTK);
    if(acc) {
        let action = acc.status === 'Active' ? "KHÓA" : "MỞ KHÓA";
        if(confirm(`Bạn có chắc muốn ${action} tài khoản ${acc.user}?`)) {
            acc.status = acc.status === 'Active' ? 'Locked' : 'Active';
            setStorageData('accounts', accounts);
            renderAccounts(accounts);
        }
    }
}

window.searchAccount = function() {
    const keyword = document.getElementById("searchAcc").value.toLowerCase();
    const filtered = accounts.filter(a => a.user.toLowerCase().includes(keyword) || a.ten.toLowerCase().includes(keyword));
    renderAccounts(filtered);
}

window.openModal = function(mode) {
    if(mode === 'add') {
        document.getElementById("accountForm").reset();
        document.getElementById("accountModal").style.display = "flex";
    }
}

window.deleteAccount = function(maTK) {
    const acc = accounts.find(a => a.maTK === maTK);
    if(acc) {
        if(confirm(`Bạn có chắc muốn XÓA tài khoản "${acc.user}" (${acc.ten}) khỏi hệ thống?\n\nHành động này không thể hoàn tác!`)) {
            accounts = accounts.filter(a => a.maTK !== maTK);
            setStorageData('accounts', accounts);
            alert("Đã xóa tài khoản thành công!");
            renderAccounts(accounts);
        }
    }
}

window.closeAccountModal = function() {
    document.getElementById("accountModal").style.display = "none";
}

// Hàm toggle hiển thị trường Mã NK
window.toggleMaNKField = function() {
    const role = document.getElementById("acc_role").value;
    const maNKGroup = document.getElementById("maNKGroup");
    const maNKInput = document.getElementById("acc_maNK");
    const usernameInput = document.getElementById("acc_username");
    const fullnameInput = document.getElementById("acc_fullname");
    
    if(role === "Người Dân") {
        maNKGroup.style.display = "block";
        maNKInput.setAttribute("required", "required");
        usernameInput.setAttribute("readonly", "readonly");
        fullnameInput.setAttribute("readonly", "readonly");
        usernameInput.style.backgroundColor = "#f0f0f0";
        fullnameInput.style.backgroundColor = "#f0f0f0";
    } else {
        maNKGroup.style.display = "none";
        maNKInput.removeAttribute("required");
        maNKInput.value = "";
        usernameInput.removeAttribute("readonly");
        fullnameInput.removeAttribute("readonly");
        usernameInput.style.backgroundColor = "";
        fullnameInput.style.backgroundColor = "";
        usernameInput.value = "";
        fullnameInput.value = "";
    }
}

// Hàm tự động điền thông tin từ mã nhân khẩu
window.autoFillFromCitizen = function() {
    const role = document.getElementById("acc_role").value;
    if(role !== "Người Dân") return;
    
    const maNK = document.getElementById("acc_maNK").value.trim();
    if(!maNK) {
        document.getElementById("acc_username").value = "";
        document.getElementById("acc_fullname").value = "";
        return;
    }
    
    // Lấy danh sách nhân khẩu từ localStorage
    const citizens = getStorageData('citizens', []);
    const citizen = citizens.find(c => c.maNK === maNK);
    
    if(citizen) {
        // Tự động điền thông tin
        document.getElementById("acc_username").value = citizen.cccd;
        document.getElementById("acc_fullname").value = citizen.hoTen;
        
        // Hiển thị thông báo tìm thấy
        document.getElementById("usernameHint").innerHTML = '<span style="color: #27ae60;"><i class="fa-solid fa-check-circle"></i> Tìm thấy thông tin nhân khẩu</span>';
        document.getElementById("fullnameHint").innerHTML = '<span style="color: #27ae60;"><i class="fa-solid fa-check-circle"></i> Đã tự động điền</span>';
    } else {
        // Xóa thông tin nếu không tìm thấy
        document.getElementById("acc_username").value = "";
        document.getElementById("acc_fullname").value = "";
        
        // Hiển thị cảnh báo
        document.getElementById("usernameHint").innerHTML = '<span style="color: #e74c3c;"><i class="fa-solid fa-exclamation-circle"></i> Không tìm thấy mã nhân khẩu này</span>';
        document.getElementById("fullnameHint").innerHTML = '<span style="color: #e74c3c;"><i class="fa-solid fa-exclamation-circle"></i> Vui lòng kiểm tra lại mã NK</span>';
    }
}

// Xử lý submit form thêm tài khoản
document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("accountForm").addEventListener("submit", function(e) {
        e.preventDefault();
        
        const username = document.getElementById("acc_username").value;
        const fullname = document.getElementById("acc_fullname").value;
        const role = document.getElementById("acc_role").value;
        const maNK = document.getElementById("acc_maNK").value || null;
        
        // Kiểm tra trùng username
        if(accounts.find(a => a.user === username)) {
            alert("Tên đăng nhập đã tồn tại!");
            return;
        }
        
        // Kiểm tra mã NK nếu là Người Dân
        if(role === "Người Dân") {
            if(!maNK) {
                alert("Vui lòng nhập mã nhân khẩu cho tài khoản Người Dân!");
                return;
            }
            
            // Kiểm tra mã NK đã được sử dụng chưa
            if(accounts.find(a => a.maNK === maNK)) {
                alert("Mã nhân khẩu đã được sử dụng cho tài khoản khác!");
                return;
            }
            
            // Kiểm tra mã NK có tồn tại trong danh sách nhân khẩu không
            const citizens = getStorageData('citizens', []);
            if(!citizens.find(c => c.maNK === maNK)) {
                if(!confirm(`Mã nhân khẩu ${maNK} chưa tồn tại trong hệ thống.\nBạn có muốn tiếp tục tạo tài khoản?`)) {
                    return;
                }
            }
        }
        
        // Tạo mã tài khoản mới
        const newId = "TK" + String(accounts.length + 1).padStart(3, '0');
        
        // Thêm tài khoản mới
        accounts.push({
            maTK: newId,
            user: username,
            ten: fullname,
            maNK: maNK,
            role: role,
            status: "Active"
        });
        
        setStorageData('accounts', accounts);
        alert("Tạo tài khoản thành công!");
        closeAccountModal();
        renderAccounts(accounts);
    });
});

// --- LOGIC QUẢN LÝ THÔNG BÁO ---

function renderPosts() {
    const tbody = document.getElementById("postTableBody");
    tbody.innerHTML = "";
    
    posts.forEach(p => {
        tbody.innerHTML += `
            <tr>
                <td><strong>${p.maBai}</strong></td>
                <td style="font-weight: 500; color: #8e44ad;">${p.tieuDe}</td>
                <td>${p.ngayDang}</td>
                <td>${p.nguoiDang}</td>
                <td style="text-align: right;">
                    <button class="action-btn" title="Xem/Sửa"><i class="fa-solid fa-pen-to-square"></i></button>
                    <button class="action-btn delete-btn" onclick="deletePost('${p.maBai}')"><i class="fa-solid fa-trash"></i></button>
                </td>
            </tr>
        `;
    });
}

window.openPostModal = function() {
    document.getElementById("postForm").reset();
    // Set ngày hiện tại
    document.getElementById("p_ngayDang").valueAsDate = new Date();
    document.getElementById("postModal").style.display = "flex";
}

window.closePostModal = function() {
    document.getElementById("postModal").style.display = "none";
}

document.getElementById("postForm").addEventListener("submit", function(e) {
    e.preventDefault();
    const title = document.getElementById("p_tieuDe").value;
    const date = document.getElementById("p_ngayDang").value;
    
    // Thêm mới vào đầu mảng
    posts.unshift({
        maBai: "BD" + Math.floor(Math.random() * 1000),
        tieuDe: title,
        ngayDang: date,
        nguoiDang: "Cán bộ UBND"
    });
    
    alert("Đăng thông báo thành công!");
    closePostModal();
    renderPosts();
});

window.deletePost = function(maBai) {
    if(confirm("Xóa bài đăng này khỏi hệ thống?")) {
        posts = posts.filter(p => p.maBai !== maBai);
        renderPosts();
    }
}

// Hàm đồng bộ dữ liệu accounts với citizens
function syncAccountsWithCitizens() {
    const citizens = getStorageData('citizens', []);
    let updated = false;
    
    accounts.forEach(acc => {
        // Chỉ xử lý tài khoản Người Dân
        if(acc.role === "Người Dân") {
            // Tìm citizen tương ứng qua CCCD (username)
            const citizen = citizens.find(c => c.cccd === acc.user);
            
            if(citizen) {
                // Nếu tài khoản chưa có maNK hoặc maNK không khớp
                if(!acc.maNK || acc.maNK !== citizen.maNK) {
                    acc.maNK = citizen.maNK;
                    updated = true;
                }
            }
        }
    });
    
    // Lưu lại nếu có cập nhật
    if(updated) {
        setStorageData('accounts', accounts);
        console.log("Đã đồng bộ mã NK cho tài khoản");
    }
}

// --- INIT ---
document.addEventListener("DOMContentLoaded", () => {
    // Đồng bộ dữ liệu trước khi render
    syncAccountsWithCitizens();
    
    renderAccounts(accounts);
    renderPosts();
    
    // Event listener cho form thêm tài khoản đã được thêm ở trên
});