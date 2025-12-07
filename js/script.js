// js/script.js

// --- 1. CONFIG & UTILS ---
function getStorageData(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
}

function setStorageData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

let requests = [];
let currentRequestID = null; // Lưu ID người đang được thao tác

// --- 2. INIT DATA ---
document.addEventListener('DOMContentLoaded', () => {
    requests = getStorageData('registrationRequests');

    // Tạo dữ liệu mẫu nếu chưa có (Thêm trường QueQuan, GioiTinh để xem chi tiết)
    if (requests.length === 0) {
        requests = [
            { id: 1, hoTen: "Trần Văn Nam", cccd: "048090000159", ngaySinh: "1990-05-15", gioiTinh: "Nam", queQuan: "Thôn 1, Xã Hòa Tiến", ngayYeuCau: "07/12/2025" },
            { id: 2, hoTen: "Lê Thị Hương", cccd: "048188000223", ngaySinh: "1995-10-20", gioiTinh: "Nữ", queQuan: "Thôn 2, Xã Hòa Tiến", ngayYeuCau: "06/12/2025" },
            { id: 3, hoTen: "Phạm Quốc Tuấn", cccd: "048091000777", ngaySinh: "1988-01-01", gioiTinh: "Nam", queQuan: "Thôn 3, Xã Hòa Tiến", ngayYeuCau: "07/12/2025" }
        ];
        setStorageData('registrationRequests', requests);
    }
    renderTable();
});

// --- 3. RENDER TABLE ---
function renderTable() {
    const tbody = document.getElementById('accountRequestTable');
    tbody.innerHTML = '';

    if (requests.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center" style="padding: 20px;">Không có yêu cầu đăng ký nào</td></tr>';
        return;
    }

    requests.forEach((req, index) => {
        const row = `
            <tr>
                <td>${index + 1}</td>
                <td style="font-weight: 500;">${req.hoTen}</td>
                <td>${req.cccd}</td>
                <td>${req.ngaySinh}</td>
                <td>${req.ngayYeuCau}</td>
                <td class="text-center">
                    <button class="btn-icon btn-view" onclick="openViewModal(${req.id})" title="Xem chi tiết">
                        <i class="fa-solid fa-eye"></i>
                    </button>
                    
                    <button class="btn-icon btn-grant" onclick="openGrantModal(${req.id})" title="Cấp tài khoản">
                        <i class="fa-solid fa-check"></i>
                    </button>
                    
                    <button class="btn-icon btn-reject" onclick="openRejectModal(${req.id})" title="Từ chối">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

// --- 4. MODAL HANDLERS ---

// Hàm chung để đóng modal
function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
    currentRequestID = null;
}

// A. XỬ LÝ XEM CHI TIẾT
function openViewModal(id) {
    const req = requests.find(r => r.id === id);
    if (!req) return;

    document.getElementById('viewHoTen').value = req.hoTen;
    document.getElementById('viewCCCD').value = req.cccd;
    document.getElementById('viewNgaySinh').value = req.ngaySinh;
    document.getElementById('viewGioiTinh').value = req.gioiTinh || "Chưa rõ";
    document.getElementById('viewQueQuan').value = req.queQuan || "Chưa cập nhật";

    document.getElementById('viewDetailModal').style.display = 'flex';
}

// B. XỬ LÝ CẤP TÀI KHOẢN
function openGrantModal(id) {
    const req = requests.find(r => r.id === id);
    if (!req) return;
    currentRequestID = id;

    document.getElementById('grantHoTen').innerText = req.hoTen;
    document.getElementById('grantCCCD').innerText = "CCCD: " + req.cccd;
    document.getElementById('grantUsername').value = req.cccd;
    document.getElementById('grantPassword').value = "nguoidan@123";

    document.getElementById('grantAccountModal').style.display = 'flex';
}

function confirmGrantAction() {
    if (!currentRequestID) return;
    const req = requests.find(r => r.id === currentRequestID);
    
    // Logic lưu tài khoản mới vào 'accounts' storage
    let accounts = getStorageData('accounts');
    if(accounts.find(a => a.user === req.cccd)) {
        alert("Tài khoản này đã tồn tại!");
        closeModal('grantAccountModal');
        return;
    }

    accounts.push({
        maTK: "TK" + String(accounts.length + 1).padStart(3, '0'),
        user: req.cccd,
        pass: "nguoidan@123",
        ten: req.hoTen,
        cccd: req.cccd,
        role: "Người Dân",
        status: "Active"
    });
    setStorageData('accounts', accounts);

    // Xóa khỏi danh sách chờ
    deleteRequest(currentRequestID);
    
    alert(`Đã cấp tài khoản thành công cho: ${req.hoTen}`);
    closeModal('grantAccountModal');
}

// C. XỬ LÝ TỪ CHỐI
function openRejectModal(id) {
    const req = requests.find(r => r.id === id);
    if (!req) return;
    currentRequestID = id;

    document.getElementById('rejectHoTen').innerText = req.hoTen;
    document.getElementById('rejectReason').value = ""; // Reset lý do

    document.getElementById('rejectModal').style.display = 'flex';
}

function confirmRejectAction() {
    if (!currentRequestID) return;
    const reason = document.getElementById('rejectReason').value;
    if(!reason.trim()) {
        alert("Vui lòng nhập lý do từ chối!");
        return;
    }

    // Xóa khỏi danh sách chờ (Có thể lưu vào log 'rejectedRequests' nếu cần)
    deleteRequest(currentRequestID);

    alert("Đã từ chối yêu cầu. Hệ thống đã ghi nhận.");
    closeModal('rejectModal');
}

// Hàm xóa yêu cầu khỏi danh sách và render lại
function deleteRequest(id) {
    requests = requests.filter(r => r.id !== id);
    setStorageData('registrationRequests', requests);
    renderTable();
}

// Đóng modal khi click ra ngoài
window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
    }
}