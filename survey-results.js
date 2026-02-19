// Survey Results Viewer
// Displays proof ordering program survey results with statistics

let allData = [];
let filteredData = [];

document.addEventListener('DOMContentLoaded', function () {
    // Initialize
    loadData();

    // Event listeners
    document.getElementById('refreshBtn').addEventListener('click', loadData);
    document.getElementById('searchInput').addEventListener('input', filterData);
    document.getElementById('filterRating').addEventListener('change', filterData);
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
 * Update statistics
 */
function updateStats() {
    const total = allData.length;
    document.getElementById('totalResponses').textContent = total;

    if (total === 0) {
        document.getElementById('averageRating').textContent = '0.0';
        document.getElementById('positiveRate').textContent = '0%';
        return;
    }

    // Calculate average rating
    const sum = allData.reduce((acc, item) => acc + parseInt(item['설문1: 프로그램 도움 정도']), 0);
    const average = (sum / total).toFixed(1);
    document.getElementById('averageRating').textContent = average;

    // Calculate positive rate (4 or 5)
    const positiveCount = allData.filter(item => parseInt(item['설문1: 프로그램 도움 정도']) >= 4).length;
    const positiveRate = Math.round((positiveCount / total) * 100);
    document.getElementById('positiveRate').textContent = `${positiveRate}%`;
}

/**
 * Filter data based on search and rating
 */
function filterData() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const ratingFilter = document.getElementById('filterRating').value;

    filteredData = allData.filter(item => {
        // Search filter
        const matchesSearch =
            item['학번'].toString().toLowerCase().includes(searchTerm) ||
            item['이름'].toLowerCase().includes(searchTerm) ||
            item['설문2: 프로그램 소감'].toLowerCase().includes(searchTerm);

        // Rating filter
        let matchesRating = true;
        if (ratingFilter !== 'all') {
            matchesRating = item['설문1: 프로그램 도움 정도'].toString() === ratingFilter;
        }

        return matchesSearch && matchesRating;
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
        tableInfo.textContent = '총 0개의 응답';
        return;
    }

    emptyState.classList.add('hidden');
    tableInfo.textContent = `총 ${filteredData.length}개의 응답`;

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

        const rating = item['설문1: 프로그램 도움 정도'];
        const ratingLabel = item['설문1: 척도 레이블'];

        row.innerHTML = `
      <td><strong>${item['학번']}</strong></td>
      <td>${item['이름']}</td>
      <td>${formattedTime}</td>
      <td>
        <span class="rating-badge rating-${rating}">${ratingLabel} (${rating}/5)</span>
      </td>
      <td style="white-space: pre-wrap; max-width: 500px;">${item['설문2: 프로그램 소감']}</td>
    `;

        tableBody.appendChild(row);
    });
}
