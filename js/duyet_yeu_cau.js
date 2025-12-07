// --- 1. CÁC HÀM XỬ LÝ KHO DỮ LIỆU (LOCAL STORAGE) ---

function getStorageData(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
}

function setStorageData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

let requests = getStorageData('editRequests');
let currentRequestId = null;

// --- 2. HÀM RENDER GIAO DIỆN ---

// Render bảng danh sách yêu cầu
function renderRequests(data) {
    const tbody = document.getElementById("requestTableBody");
    tbody.innerHTML = "";
    
    // Nếu không có dữ liệu
    if(data.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; padding: 40px; color: #999;">
                    <i class="fa-solid fa-inbox" style="font-size: 48px; margin-bottom: 10px;"></i><br>
                    Không có yêu cầu nào
                </td>
            </tr>
        `;
        return;
    }
    
    // Duyệt qua từng yêu cầu để vẽ dòng
    data.forEach(req => {
        // Xử lý Badge trạng thái
        let statusBadge = '';
        if(req.status === 'Chờ duyệt') {
            statusBadge = '<span class="status-badge status-pending">Chờ duyệt</span>';
        } else if(req.status === 'Đã duyệt') {
            statusBadge = '<span class="status-badge status-approved">Đã duyệt</span>';
        } else if(req.status === 'Từ chối') {
            statusBadge = '<span class="status-badge status-rejected">Từ chối</span>';
        }
        
        // Xử lý Nút thao tác
        let actions = '';
        if(req.status === 'Chờ duyệt') {
            actions = `
                <button class="btn-icon" style="color: #3498db;" onclick="viewDetail('${req.id}')" title="Xem chi tiết">
                    <i class="fa-solid fa-eye"></i>
                </button>
                <button class="btn-icon" style="color: #27ae60;" onclick="quickApprove('${req.id}')" title="Duyệt nhanh">
                    <i class="fa-solid fa-check"></i>
                </button>
                <button class="btn-icon" style="color: #e74c3c;" onclick="quickReject('${req.id}')" title="Từ chối">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            `;
        } else {
            actions = `
                <button class="btn-icon" style="color: #95a5a6;" onclick="viewDetail('${req.id}')" title="Xem lại">
                    <i class="fa-solid fa-eye"></i>
                </button>
            `;
        }
        
        // Chèn vào bảng
        tbody.innerHTML += `
            <tr>
                <td><strong>${req.id}</strong></td>
                <td><div style="font-weight: 500;">${req.hoTen}</div></td>
                <td>${req.cccd}</td>
                <td>${req.ngayGui}</td>
                <td>${statusBadge}</td>
                <td style="text-align: right;">${actions}</td>
            </tr>
        `;
    });
}

// --- 3. CÁC HÀM XỬ LÝ MODAL CHI TIẾT ---

// Mở Modal xem chi tiết
window.viewDetail = function(id) {
    const req = requests.find(r => r.id === id);
    if(!req) return;
    
    currentRequestId = id;
    
    // Lấy thông tin hiện tại từ bảng citizens (để so sánh)
    const citizens = getStorageData('citizens');
    const currentCitizen = citizens.find(c => c.cccd === req.cccd);
    
    let comparisonTable = '';
    
    if(currentCitizen && req.status === 'Chờ duyệt') {
        // Hiển thị so sánh: Cũ vs Mới
        comparisonTable = `
            <h4 style="margin: 20px 0 10px 0; color: #333; border-bottom: 2px solid #3498db; padding-bottom: 5px;">So Sánh Thông Tin</h4>
            <table class="data-table" style="margin-bottom: 0;">
                <thead>
                    <tr>
                        <th style="width: 20%;">Trường</th>
                        <th style="background: #fff1f2; width: 40%;">Giá Trị Hiện Tại</th>
                        <th style="background: #ecfdf5; width: 40%;">Giá Trị Mới (Yêu Cầu)</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><strong>Ngày sinh</strong></td>
                        <td style="color: #888;">${currentCitizen.ngaySinh || 'N/A'}</td>
                        <td style="color: #059669; font-weight: 600;">${req.ngaySinh}</td>
                    </tr>
                    <tr>
                        <td><strong>Giới tính</strong></td>
                        <td style="color: #888;">${currentCitizen.gioiTinh || 'N/A'}</td>
                        <td style="color: #059669; font-weight: 600;">${req.gioiTinh}</td>
                    </tr>
                    <tr>
                        <td><strong>Nghề nghiệp</strong></td>
                        <td style="color: #888;">${currentCitizen.ngheNghiep || 'N/A'}</td>
                        <td style="color: #059669; font-weight: 600;">${req.ngheNghiep}</td>
                    </tr>
                    <tr>
                        <td><strong>Số điện thoại</strong></td>
                        <td style="color: #888;">${currentCitizen.sdt || 'N/A'}</td>
                        <td style="color: #059669; font-weight: 600;">${req.sdt}</td>
                    </tr>
                    <tr>
                        <td><strong>Quê quán</strong></td>
                        <td style="color: #888;">${currentCitizen.queQuan || 'N/A'}</td>
                        <td style="color: #059669; font-weight: 600;">${req.queQuan}</td>
                    </tr>
                </tbody>
            </table>
        `;
    } else {
        // Chỉ hiển thị thông tin trong yêu cầu
        comparisonTable = `
            <h4 style="margin: 20px 0 10px 0; color: #333;">Thông Tin Chi Tiết</h4>
            <table class="data-table">
                <tr><td width="30%"><strong>Ngày sinh:</strong></td><td>${req.ngaySinh}</td></tr>
                <tr><td><strong>Giới tính:</strong></td><td>${req.gioiTinh}</td></tr>
                <tr><td><strong>Nghề nghiệp:</strong></td><td>${req.ngheNghiep}</td></tr>
                <tr><td><strong>SĐT:</strong></td><td>${req.sdt}</td></tr>
                <tr><td><strong>Quê quán:</strong></td><td>${req.queQuan}</td></tr>
            </table>
        `;
    }
    
    // Đổ dữ liệu vào Modal Content
    const detailContent = document.getElementById("detailContent");
    detailContent.innerHTML = `
        <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin-bottom: 15px; border: 1px solid #eee;">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                <div><small>Người gửi:</small><div style="font-weight:bold; font-size: 1.1em;">${req.hoTen}</div></div>
                <div><small>Số CCCD:</small><div style="font-weight:bold;">${req.cccd}</div></div>
                <div><small>Mã Yêu Cầu:</small><div>${req.id}</div></div>
                <div><small>Ngày gửi:</small><div>${req.ngayGui}</div></div>
            </div>
            ${req.status === 'Từ chối' ? `<div style="margin-top:10px; padding-top:10px; border-top:1px dashed #ccc; color: #dc2626;"><strong><i class="fa-solid fa-circle-exclamation"></i> Lý do từ chối:</strong> ${req.lyDoTuChoi}</div>` : ''}
        </div>
        
        ${comparisonTable}
        
        ${req.status === 'Đã duyệt' ? '<div style="margin-top:15px; padding:10px; background:#d1fae5; color:#059669; border-radius:4px; text-align:center;"><i class="fa-solid fa-check-circle"></i> Yêu cầu này đã được phê duyệt và cập nhật hệ thống.</div>' : ''}
    `;
    
    // Hiện/ẩn nút duyệt dựa trên trạng thái
    const approvalActions = document.getElementById("approvalActions");
    if(req.status === 'Chờ duyệt') {
        approvalActions.style.display = 'flex';
    } else {
        approvalActions.style.display = 'none';
    }
    
   document.getElementById("detailModal").style.display = "flex"; // Sửa lại thành block để modal hiện đúng
}

window.closeDetailModal = function() {
    document.getElementById("detailModal").style.display = "none";
    currentRequestId = null;
}

// Đóng modal khi click ra ngoài
window.onclick = function(event) {
    const modal = document.getElementById('detailModal');
    if (event.target == modal) {
        closeDetailModal();
    }
}

// --- 4. CÁC HÀM XỬ LÝ DUYỆT / TỪ CHỐI ---

// Phê duyệt yêu cầu (Từ Modal)
window.approveRequest = function() {
    if(!currentRequestId) return;
    
    if(!confirm("Xác nhận PHÊ DUYỆT yêu cầu này?\n\nThông tin nhân khẩu sẽ được cập nhật ngay lập tức.")) return;
    
    const req = requests.find(r => r.id === currentRequestId);
    if(req) {
        req.status = 'Đã duyệt';
        req.ngayDuyet = new Date().toISOString().split('T')[0];
        
        // GỌI HÀM CẬP NHẬT DỮ LIỆU GỐC
        updateCitizenInfo(req);
        
        setStorageData('editRequests', requests);
        
        alert("Đã phê duyệt thành công!");
        closeDetailModal();
        renderRequests(requests);
    }
}

// Từ chối yêu cầu (Từ Modal)
window.rejectRequest = function() {
    if(!currentRequestId) return;
    
    const reason = prompt("Nhập lý do từ chối yêu cầu này:");
    if(reason === null) return; // Người dùng ấn Cancel
    if(reason.trim() === "") {
        alert("Bạn phải nhập lý do từ chối!");
        return;
    }
    
    const req = requests.find(r => r.id === currentRequestId);
    if(req) {
        req.status = 'Từ chối';
        req.lyDoTuChoi = reason;
        req.ngayDuyet = new Date().toISOString().split('T')[0];
        
        setStorageData('editRequests', requests);
        
        alert("Đã từ chối yêu cầu.");
        closeDetailModal();
        renderRequests(requests);
    }
}

// Duyệt nhanh (Từ danh sách)
window.quickApprove = function(id) {
    if(!confirm("Duyệt nhanh yêu cầu này?")) return;
    
    const req = requests.find(r => r.id === id);
    if(req) {
        req.status = 'Đã duyệt';
        req.ngayDuyet = new Date().toISOString().split('T')[0];
        updateCitizenInfo(req);
        setStorageData('editRequests', requests);
        renderRequests(requests);
    }
}

// Từ chối nhanh (Từ danh sách)
window.quickReject = function(id) {
    const reason = prompt("Lý do từ chối:");
    if(reason) {
        const req = requests.find(r => r.id === id);
        if(req) {
            req.status = 'Từ chối';
            req.lyDoTuChoi = reason;
            req.ngayDuyet = new Date().toISOString().split('T')[0];
            setStorageData('editRequests', requests);
            renderRequests(requests);
        }
    }
}

// --- 5. LOGIC CỐT LÕI: CẬP NHẬT THÔNG TIN NHÂN KHẨU ---
function updateCitizenInfo(req) {
    let citizens = getStorageData('citizens');
    const citizenIndex = citizens.findIndex(c => c.cccd === req.cccd);
    
    if(citizenIndex !== -1) {
        // Cập nhật thông tin mới đè lên cũ
        citizens[citizenIndex].ngaySinh = req.ngaySinh;
        citizens[citizenIndex].gioiTinh = req.gioiTinh;
        citizens[citizenIndex].ngheNghiep = req.ngheNghiep;
        citizens[citizenIndex].sdt = req.sdt;
        citizens[citizenIndex].queQuan = req.queQuan;
        
        // Lưu lại bảng citizens
        setStorageData('citizens', citizens);
        console.log(`Đã cập nhật thông tin cho công dân: ${req.hoTen} (${req.cccd})`);
    } else {
        console.error("LỖI: Không tìm thấy CCCD tương ứng trong hệ thống để cập nhật!");
        alert("Cảnh báo: Không tìm thấy hồ sơ gốc của công dân này. Trạng thái đã chuyển sang 'Đã duyệt' nhưng dữ liệu gốc chưa thay đổi.");
    }
}

// --- 6. TÌM KIẾM ---
window.searchRequest = function() {
    const keyword = document.getElementById("searchInput").value.toLowerCase();
    const filtered = requests.filter(r => 
        r.hoTen.toLowerCase().includes(keyword) || 
        r.cccd.includes(keyword) ||
        r.id.toLowerCase().includes(keyword)
    );
    renderRequests(filtered);
}

// --- 7. INIT & DỮ LIỆU MẪU (CHỈ CHẠY 1 LẦN ĐỂ TEST) ---
document.addEventListener("DOMContentLoaded", () => {
    initDummyDataIfEmpty(); // Tạo dữ liệu mẫu nếu chưa có
    renderRequests(requests);
});

function initDummyDataIfEmpty() {
    // 1. Tạo dữ liệu công dân gốc (citizens) để có cái mà sửa
    if(!localStorage.getItem('citizens')) {
        const dummyCitizens = [
            {
                cccd: "048090000123",
                hoTen: "Nguyễn Văn An",
                ngaySinh: "1990-01-01",
                gioiTinh: "Nam",
                queQuan: "Hà Nội",
                ngheNghiep: "Kỹ sư",
                sdt: "0901234567"
            },
            {
                cccd: "048191000456",
                hoTen: "Trần Thị Bích",
                ngaySinh: "1995-05-05",
                gioiTinh: "Nữ",
                queQuan: "Đà Nẵng",
                ngheNghiep: "Giáo viên",
                sdt: "0909888777"
            }
        ];
        localStorage.setItem('citizens', JSON.stringify(dummyCitizens));
    }

    // 2. Tạo dữ liệu yêu cầu (requests)
    if(!localStorage.getItem('editRequests')) {
        const dummyRequests = [
            {
                id: "YC-202401",
                hoTen: "Nguyễn Văn An",
                cccd: "048090000123",
                ngayGui: "2025-12-07",
                status: "Chờ duyệt",
                // Thông tin mới muốn sửa
                ngaySinh: "1990-02-02", // Sửa ngày sinh
                gioiTinh: "Nam",
                queQuan: "Hà Nội",
                ngheNghiep: "Trưởng phòng Kỹ thuật", // Sửa nghề nghiệp
                sdt: "0901234567",
                lyDoTuChoi: ""
            },
            {
                id: "YC-202402",
                hoTen: "Trần Thị Bích",
                cccd: "048191000456",
                ngayGui: "2025-12-06",
                status: "Chờ duyệt",
                ngaySinh: "1995-05-05",
                gioiTinh: "Nữ",
                queQuan: "Hồ Chí Minh", // Sửa quê quán
                ngheNghiep: "Giáo viên",
                sdt: "0909888777",
                lyDoTuChoi: ""
            }
        ];
        localStorage.setItem('editRequests', JSON.stringify(dummyRequests));
        // Cập nhật lại biến requests
        requests = dummyRequests;
    }
}