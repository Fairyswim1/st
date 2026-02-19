// Group Help Examples Viewer
// Displays student responses about how their group members helped them

let allData = [];
let filteredData = [];

document.addEventListener('DOMContentLoaded', function () {
    // Initialize
    loadData();

    // Event listeners
    document.getElementById('refreshBtn').addEventListener('click', loadData);
    document.getElementById('searchInput').addEventListener('input', filterData);
});

/**
 * Load data from Google Sheets
 */
async function loadData() {
    const loadingState = document.getElementById('loadingState');
    const emptyState = document.getElementById('emptyState');
    const tableBody = document.getElementById('tableBody');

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

        allData = data.data || [];
        filteredData = [...allData];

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
 * Filter data based on search
 */
function filterData() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();

    filteredData = allData.filter(item => {
        return item['학번'].toString().toLowerCase().includes(searchTerm) ||
            item['이름'].toLowerCase().includes(searchTerm) ||
            item['질문3: 친구의 도움'].toLowerCase().includes(searchTerm);
    });

    renderTable();
}

/**
 * Render the data table
 */
function renderTable() {
    const tableBody = document.getElementById('tableBody');
    const emptyState = document.getElementById('emptyState');
    const tableInfo = document.getElementById('tableInfo');

    tableBody.innerHTML = '';

    if (filteredData.length === 0) {
        emptyState.classList.remove('hidden');
        tableInfo.textContent = '총 0개의 사례';
        return;
    }

    emptyState.classList.add('hidden');
    tableInfo.textContent = `총 ${filteredData.length}개의 사례`;

    filteredData.forEach(item => {
        const row = document.createElement('tr');

        // Format timestamp
        const timestamp = new Date(item['제출 시간']);
        const formattedTime = timestamp.toLocaleString('ko-KR', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });

        row.innerHTML = `
      <td><strong>${item['학번']}</strong></td>
      <td>${item['이름']}</td>
      <td>${formattedTime}</td>
      <td style="white-space: pre-wrap; max-width: 600px;">${item['질문3: 친구의 도움']}</td>
    `;

        tableBody.appendChild(row);
    });
}
