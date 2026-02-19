// Admin Dashboard Handler
// Manages student responses, filtering, and 세특 generation

let allResponses = [];
let filteredResponses = [];
let currentStudent = null;

document.addEventListener('DOMContentLoaded', function () {
    // Password Protection
    const password = prompt("관리자 비밀번호를 입력하세요:");
    if (password !== "admin1234") { // Change this password!
        alert("접근이 거부되었습니다.");
        window.location.href = "index.html";
        return;
    }

    // Reveal content
    document.body.style.display = 'block';

    // Initialize
    loadResponses();

    // Event listeners
    document.getElementById('refreshBtn').addEventListener('click', loadResponses);
    document.getElementById('generateAllBtn').addEventListener('click', generateAllSetech);
    document.getElementById('searchInput').addEventListener('input', filterResponses);
    document.getElementById('filterStatus').addEventListener('change', filterResponses);

    // Save Setech Button
    const saveSetechBtn = document.getElementById('saveSetechBtn');
    if (saveSetechBtn) {
        saveSetechBtn.addEventListener('click', async function () {
            const modal = document.getElementById('setechModal');
            const studentId = modal.getAttribute('data-student-id');
            const studentName = modal.getAttribute('data-student-name');
            const setechContent = document.getElementById('setechText').value;

            if (!studentId || !studentName) return;

            const loadingOverlay = document.getElementById('loadingOverlay');
            if (loadingOverlay) {
                document.getElementById('loadingText').textContent = '저장 중...';
                loadingOverlay.classList.add('active');
            }

            try {
                await saveSetechToSheet(studentId, studentName, setechContent);
                alert('저장되었습니다.');
                updateStats(); // Update stats if status changed
                renderTable(); // Re-render table
            } catch (error) {
                alert('저장 실패: ' + error.message);
            } finally {
                if (loadingOverlay) loadingOverlay.classList.remove('active');
            }
        });
    }

    // Google Sheets button
    const openSheetsBtn = document.getElementById('openSheetsBtn');
    if (openSheetsBtn) {
        openSheetsBtn.addEventListener('click', openGoogleSheets);
    }

    // Modal controls
    document.getElementById('closeModal').addEventListener('click', closeResponseModal);
    document.getElementById('modalCloseBtn').addEventListener('click', closeResponseModal);
    document.getElementById('generateSetechBtn').addEventListener('click', generateSetechForStudent);

    document.getElementById('closeSetechModal').addEventListener('click', closeSetechModal);
    document.getElementById('closeSetechModalBtn').addEventListener('click', closeSetechModal);
    document.getElementById('copySetechBtn').addEventListener('click', copySetech);

    // Close modals on overlay click
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', function (e) {
            if (e.target === this) {
                closeResponseModal();
                closeSetechModal();
            }
        });
    });
});

/**
 * Load responses from Google Sheets
 */
async function loadResponses() {
    const loadingState = document.getElementById('loadingState');
    const emptyState = document.getElementById('emptyState');
    const tableBody = document.getElementById('responsesTableBody');

    loadingState.classList.remove('hidden');
    emptyState.classList.add('hidden');
    tableBody.innerHTML = '';

    try {
        // Check if Google Script URL is configured
        if (!CONFIG.GOOGLE_SCRIPT_URL || CONFIG.GOOGLE_SCRIPT_URL === 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE') {
            throw new Error('Google Apps Script URL이 설정되지 않았습니다. config.js 파일을 확인해주세요.');
        }

        const response = await fetch(CONFIG.GOOGLE_SCRIPT_URL);
        const data = await response.json();

        if (data.status === 'error') {
            throw new Error(data.message);
        }

        allResponses = data.data || [];
        filteredResponses = [...allResponses];

        updateStats();
        renderTable();

    } catch (error) {
        console.error('데이터 로드 오류:', error);
        alert('데이터를 불러오는 중 오류가 발생했습니다.\n\n' + error.message);
        emptyState.classList.remove('hidden');
    } finally {
        loadingState.classList.add('hidden');
    }
}

/**
 * Update statistics cards
 */
function updateStats() {
    const total = allResponses.length;
    const completed = allResponses.filter(r => r['세특 생성 여부'] === '생성완료').length;
    const pending = total - completed;

    document.getElementById('totalResponses').textContent = total;
    document.getElementById('completedSetech').textContent = completed;
    document.getElementById('pendingSetech').textContent = pending;
}

/**
 * Filter responses based on search and status
 */
function filterResponses() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const statusFilter = document.getElementById('filterStatus').value;

    filteredResponses = allResponses.filter(response => {
        // Search filter
        const matchesSearch =
            response['학번'].toString().toLowerCase().includes(searchTerm) ||
            response['이름'].toLowerCase().includes(searchTerm);

        // Status filter
        let matchesStatus = true;
        if (statusFilter === 'pending') {
            matchesStatus = response['세특 생성 여부'] !== '생성완료';
        } else if (statusFilter === 'completed') {
            matchesStatus = response['세특 생성 여부'] === '생성완료';
        }

        return matchesSearch && matchesStatus;
    });

    renderTable();
}

/**
 * Render the responses table
 */
function renderTable() {
    const tableBody = document.getElementById('responsesTableBody');
    const emptyState = document.getElementById('emptyState');
    const tableInfo = document.getElementById('tableInfo');

    tableBody.innerHTML = '';

    if (filteredResponses.length === 0) {
        emptyState.classList.remove('hidden');
        tableInfo.textContent = '총 0개의 응답';
        return;
    }

    emptyState.classList.add('hidden');
    tableInfo.textContent = `총 ${filteredResponses.length}개의 응답`;

    filteredResponses.forEach((response, index) => {
        const row = document.createElement('tr');

        const isCompleted = response['세특 생성 여부'] === '생성완료';
        const statusClass = isCompleted ? 'status-completed' : 'status-pending';
        const statusText = isCompleted ? '생성완료' : '미생성';

        // Format timestamp
        const timestamp = new Date(response['제출 시간']);
        const formattedTime = timestamp.toLocaleString('ko-KR', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });

        row.innerHTML = `
      <td><strong>${response['학번']}</strong></td>
      <td>${response['이름']}</td>
      <td>${formattedTime}</td>
      <td><span class="status-badge ${statusClass}">${statusText}</span></td>
      <td>
        <div class="action-buttons">
          <button class="btn btn-outline btn-sm view-detail-btn" data-student-id="${response['학번']}" data-student-name="${response['이름']}">
            상세보기
          </button>
          <button class="btn btn-outline btn-sm delete-student-btn" style="color: var(--accent-color); border-color: var(--accent-color);" data-student-id="${response['학번']}" data-student-name="${response['이름']}">
            삭제
          </button>
          ${!isCompleted ? `
            <button class="btn btn-primary btn-sm generate-setech-btn" data-student-id="${response['학번']}" data-student-name="${response['이름']}">
              세특 생성
            </button>
          ` : ''}
        </div>
      </td>
    `;

        tableBody.appendChild(row);
    });

    // Add event listeners to buttons
    document.querySelectorAll('.view-detail-btn').forEach(btn => {
        btn.addEventListener('click', function () {
            const studentId = this.getAttribute('data-student-id');
            const studentName = this.getAttribute('data-student-name');
            viewResponse(studentId, studentName);
        });
    });

    // Add event listeners to delete buttons
    document.querySelectorAll('.delete-student-btn').forEach(btn => {
        btn.addEventListener('click', function () {
            const studentId = this.getAttribute('data-student-id');
            const studentName = this.getAttribute('data-student-name');
            deleteStudent(studentId, studentName);
        });
    });

    document.querySelectorAll('.generate-setech-btn').forEach(btn => {
        btn.addEventListener('click', function () {
            const studentId = this.getAttribute('data-student-id');
            const studentName = this.getAttribute('data-student-name');
            generateSetechForStudentById(studentId, studentName);
        });
    });
}

/**
 * View response details in modal
 */

/**
 * View response details in modal
 */
function viewResponse(studentId, studentName) {
    console.log('viewResponse 호출:', studentId, studentName);
    console.log('전체 응답 수:', allResponses.length);

    const response = allResponses.find(r => {
        const idMatch = String(r['학번']) === String(studentId);
        const nameMatch = r['이름'] === studentName;
        return idMatch && nameMatch;
    });

    if (!response) {
        console.error('학생을 찾을 수 없습니다:', studentId, studentName);
        console.log('첫 번째 응답 예시:', allResponses[0]);
        alert('학생 정보를 찾을 수 없습니다.');
        return;
    }

    console.log('학생 찾음:', response);

    currentStudent = response;

    // Clear previous teacher feedback
    const teacherFeedbackInput = document.getElementById('teacherFeedback');
    if (teacherFeedbackInput) {
        teacherFeedbackInput.value = '';
    }

    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');

    modalTitle.textContent = `${studentName} (${studentId}) - 응답 상세`;

    modalBody.innerHTML = `
    <div class="response-detail">
      <h3>기본 정보</h3>
      <p><strong>학번:</strong> ${response['학번']}</p>
      <p><strong>이름:</strong> ${response['이름']}</p>
      <p><strong>제출 시간:</strong> ${new Date(response['제출 시간']).toLocaleString('ko-KR')}</p>
    </div>
    
    <div class="section-divider" style="margin: var(--spacing-xl) 0; padding: var(--spacing-md); background: linear-gradient(135deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1)); border-left: 4px solid var(--primary-color); border-radius: var(--radius-md);">
      <h3 style="margin: 0; color: var(--primary-color); font-size: var(--font-size-lg);">📝 세특 생성 자료 (질문 1, 2, 4)</h3>
      <p style="margin: var(--spacing-xs) 0 0 0; font-size: var(--font-size-sm); color: var(--text-muted);">아래 내용이 AI 세특 생성에 사용됩니다</p>
    </div>
    
    <div class="response-detail">
      <h3>1. 기억에 남는 수업과 배운 점</h3>
      <p>${response['질문1: 기억에 남는 수업']}</p>
    </div>
    
    <div class="response-detail">
      <h3>2. 수학 시간의 자기 평가</h3>
      <p>${response['질문2: 자기 평가']}</p>
    </div>
    
    <div class="response-detail">
      <h3>4. 느낀점과 성장</h3>
      <p>${response['질문4: 느낀점과 성장']}</p>
    </div>
    
    <div class="section-divider" style="margin: var(--spacing-xl) 0; padding: var(--spacing-md); background: linear-gradient(135deg, rgba(240, 147, 251, 0.1), rgba(245, 87, 108, 0.1)); border-left: 4px solid var(--accent-color); border-radius: var(--radius-md);">
      <h3 style="margin: 0; color: var(--accent-color); font-size: var(--font-size-lg);">👥 교사 참고 자료</h3>
      <p style="margin: var(--spacing-xs) 0 0 0; font-size: var(--font-size-sm); color: var(--text-muted);">세특 생성에는 사용되지 않으며, 교사 참고용입니다</p>
    </div>
    
    <div class="response-detail">
      <h3>3. 모둠 친구의 도움 사례</h3>
      <p>${response['질문3: 친구의 도움']}</p>
    </div>
    
    <div class="response-detail">
      <h3>증명 순서 맞추기 프로그램 설문</h3>
      <p><strong>도움 정도:</strong> ${response['설문1: 척도 레이블']} (${response['설문1: 프로그램 도움 정도']}/5)</p>
      <p><strong>소감:</strong> ${response['설문2: 프로그램 소감']}</p>
    </div>
    `;

    document.getElementById('responseModal').classList.remove('hidden');
}

/**
 * Close response modal
 */
function closeResponseModal() {
    document.getElementById('responseModal').classList.add('hidden');
    currentStudent = null;
}

/**
 * Generate 세특 for current student in modal
 */
async function generateSetechForStudent() {
    if (!currentStudent) return;

    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');

    loadingText.textContent = '세특을 생성하는 중입니다...';
    loadingOverlay.classList.add('active');

    try {
        // Read teacher feedback
        const teacherFeedback = document.getElementById('teacherFeedback').value.trim();

        // Prepare student data (only questions 1, 2, 4 for 세특 generation + Teacher Feedback)
        const studentData = {
            studentId: currentStudent['학번'],
            studentName: currentStudent['이름'],
            question1: currentStudent['질문1: 기억에 남는 수업'],
            question2: currentStudent['질문2: 자기 평가'],
            question4: currentStudent['질문4: 느낀점과 성장'],
            teacherFeedback: teacherFeedback
        };

        // Generate 세특 using AI
        const setechContent = await generateSetech(studentData);

        // Save to Google Sheets
        await saveSetechToSheet(studentData.studentId, studentData.studentName, setechContent);

        // Update local data
        currentStudent['세특 생성 여부'] = '생성완료';

        // Show generated 세특
        showSetechModal(studentData.studentId, studentData.studentName, setechContent);

        // Close response modal
        closeResponseModal();

        // Refresh table
        updateStats();
        renderTable();

    } catch (error) {
        console.error('세특 생성 오류:', error);
        alert('세특 생성 중 오류가 발생했습니다.\n\n' + error.message);
    } finally {
        loadingOverlay.classList.remove('active');
    }
}

/**
 * Generate 세특 for student by ID (called from table button)
 */
async function generateSetechForStudentById(studentId, studentName) {
    console.log('generateSetechForStudentById 호출:', studentId, studentName);

    const response = allResponses.find(r => String(r['학번']) === String(studentId) && r['이름'] === studentName);

    if (!response) {
        console.error('학생을 찾을 수 없습니다:', studentId, studentName);
        alert('학생 정보를 찾을 수 없습니다.');
        return;
    }

    currentStudent = response;
    await generateSetechForStudent();
}

/**
 * Generate 세특 for all pending students
 */
async function generateAllSetech() {
    const pendingStudents = allResponses.filter(r => r['세특 생성 여부'] !== '생성완료');

    if (pendingStudents.length === 0) {
        alert('모든 학생의 세특이 이미 생성되었습니다.');
        return;
    }

    const confirm = window.confirm(`${pendingStudents.length}명의 학생에 대해 세특을 생성하시겠습니까?\n\n이 작업은 시간이 걸릴 수 있습니다.`);
    if (!confirm) return;

    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');

    loadingOverlay.classList.add('active');

    let successCount = 0;
    let errorCount = 0;

    for (let i = 0; i < pendingStudents.length; i++) {
        const student = pendingStudents[i];

        loadingText.textContent = `세특 생성 중... (${i + 1}/${pendingStudents.length})`;

        try {
            const studentData = {
                studentId: student['학번'],
                studentName: student['이름'],
                question1: student['질문1: 기억에 남는 수업'],
                question2: student['질문2: 자기 평가'],
                question4: student['질문4: 느낀점과 성장']
            };

            const setechContent = await generateSetech(studentData);
            await saveSetechToSheet(studentData.studentId, studentData.studentName, setechContent);

            student['세특 생성 여부'] = '생성완료';
            successCount++;

            // Add delay to avoid rate limiting
            await new Promise(resolve => setTimeout(resolve, 1000));

        } catch (error) {
            console.error(`${student['이름']} 세특 생성 오류: `, error);
            errorCount++;
        }
    }

    loadingOverlay.classList.remove('active');

    alert(`세특 생성 완료!\n\n성공: ${successCount} 명\n실패: ${errorCount} 명`);

    updateStats();
    renderTable();
}

/**
 * Show generated 세특 in modal
 */
function showSetechModal(studentId, studentName, setechContent) {
    const modal = document.getElementById('setechModal');
    modal.setAttribute('data-student-id', studentId);
    modal.setAttribute('data-student-name', studentName);

    document.getElementById('setechStudentId').textContent = studentId;
    document.getElementById('setechStudentName').textContent = studentName;
    document.getElementById('setechText').value = setechContent;

    modal.classList.remove('hidden');
}

/**
 * Close 세특 modal
 */
function closeSetechModal() {
    document.getElementById('setechModal').classList.add('hidden');
}

/**
 * Copy 세특 to clipboard
 */
async function copySetech() {
    const setechText = document.getElementById('setechText').value;

    try {
        await navigator.clipboard.writeText(setechText);

        const btn = document.getElementById('copySetechBtn');
        const originalText = btn.innerHTML;

        btn.innerHTML = `
    < svg width = "20" height = "20" viewBox = "0 0 20 20" fill = "none" xmlns = "http://www.w3.org/2000/svg" >
        <path d="M16 5L7 14L3 10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      </svg >
    복사됨!
        `;

        setTimeout(() => {
            btn.innerHTML = originalText;
        }, 2000);

    } catch (error) {
        console.error('복사 오류:', error);
        alert('복사에 실패했습니다.');
    }
}

/**
 * Open Google Sheets in new tab
 */
function openGoogleSheets() {
    // Extract spreadsheet ID from Apps Script URL
    // Apps Script URL format: https://script.google.com/macros/s/{SCRIPT_ID}/exec
    // We need to open: https://docs.google.com/spreadsheets/d/{SPREADSHEET_ID}/edit

    const scriptUrl = CONFIG.GOOGLE_SCRIPT_URL;

    if (!scriptUrl || scriptUrl === 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE') {
        alert('Google Apps Script URL이 설정되지 않았습니다.');
        return;
    }

    // For now, just alert the user to manually open Google Sheets
    // In a real implementation, you would need to store the spreadsheet ID in config
    alert('Google Sheets를 열려면:\n\n1. Google Drive로 이동\n2. 연결된 스프레드시트를 찾아 열기\n\n또는 Google Apps Script 편집기에서 "배포" → "배포 관리"에서 스프레드시트 링크를 확인하세요.');
}

/**
 * Delete student data
 */
async function deleteStudent(studentId, studentName) {
    if (!confirm(`${studentName} (${studentId}) 학생의 모든 데이터를 삭제하시겠습니까 ?\n\n이 작업은 되돌릴 수 없습니다.`)) {
        return;
    }

    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');

    loadingText.textContent = '데이터 삭제 중...';
    loadingOverlay.classList.add('active');

    try {
        const response = await fetch(CONFIG.GOOGLE_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                action: 'deleteStudent',
                studentId: studentId
            })
        });

        // Due to no-cors, we can't read the response. We assume success if no error thrown.
        // But to be safer, we should reload data.

        loadingOverlay.classList.remove('active');

        alert('삭제 요청이 전송되었습니다.\n잠시 후 목록이 갱신됩니다.');

        // Wait a bit for the script to process
        setTimeout(() => {
            loadResponses();
        }, 2000);

    } catch (error) {
        console.error('삭제 오류:', error);
        alert('삭제 중 오류가 발생했습니다.');
        loadingOverlay.classList.remove('active');
    }
}

// Make functions globally accessible
window.viewResponse = viewResponse;
window.generateSetechForStudentById = generateSetechForStudentById;
window.deleteStudent = deleteStudent;
