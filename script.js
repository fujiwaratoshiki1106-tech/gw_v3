// グローバル変数
let currentWeekStart = new Date();
let scheduleData = {};

// DOMが読み込まれた時の初期化
document.addEventListener('DOMContentLoaded', function() {
    initializeScheduler();
    initializeFileUpload();
    initializeFaq();
    generateSampleData();
});

// スケジューラーの初期化
function initializeScheduler() {
    // 今週の月曜日を取得
    const today = new Date();
    const dayOfWeek = today.getDay();
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    currentWeekStart = new Date(today);
    currentWeekStart.setDate(today.getDate() + mondayOffset);
    
    // イベントリスナーの設定
    document.getElementById('prevWeek').addEventListener('click', () => changeWeek(-1));
    document.getElementById('nextWeek').addEventListener('click', () => changeWeek(1));
    
    // 初期表示
    updateSchedulerView();
}

// 週を変更する関数
function changeWeek(direction) {
    currentWeekStart.setDate(currentWeekStart.getDate() + (direction * 7));
    updateSchedulerView();
}

// スケジューラー表示を更新
function updateSchedulerView() {
    // 週表示の更新
    const weekEnd = new Date(currentWeekStart);
    weekEnd.setDate(currentWeekStart.getDate() + 6);
    
    const formatDate = (date) => {
        return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
    };
    
    document.getElementById('currentWeek').textContent = 
        `${formatDate(currentWeekStart)} - ${formatDate(weekEnd)}`;
    
    // 日付カラムの生成
    generateScheduleColumns();
}

// スケジュールカラムを生成
function generateScheduleColumns() {
    const container = document.getElementById('daysContainer');
    container.innerHTML = '';
    
    const dayNames = ['月', '火', '水', '木', '金', '土', '日'];
    const timeSlots = ['9:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
    
    for (let i = 0; i < 7; i++) {
        const dayDate = new Date(currentWeekStart);
        dayDate.setDate(currentWeekStart.getDate() + i);
        
        const dayColumn = document.createElement('div');
        dayColumn.className = 'day-column';
        
        // 日付ヘッダー
        const dayHeader = document.createElement('div');
        dayHeader.className = 'day-header';
        dayHeader.textContent = `${dayNames[i]} ${dayDate.getDate()}`;
        dayColumn.appendChild(dayHeader);
        
        // タイムスロット
        const daySlots = document.createElement('div');
        daySlots.className = 'day-slots';
        
        timeSlots.forEach((time, timeIndex) => {
            const slot = document.createElement('div');
            slot.className = 'schedule-slot';
            slot.dataset.day = i;
            slot.dataset.time = timeIndex;
            
            // サンプルイベントの追加
            const eventKey = `${dayDate.toDateString()}-${timeIndex}`;
            if (scheduleData[eventKey]) {
                const event = document.createElement('div');
                event.className = 'schedule-event';
                event.textContent = scheduleData[eventKey];
                event.title = scheduleData[eventKey];
                slot.appendChild(event);
            }
            
            daySlots.appendChild(slot);
        });
        
        dayColumn.appendChild(daySlots);
        container.appendChild(dayColumn);
    }
}

// ファイルアップロードの初期化
function initializeFileUpload() {
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('fileInput');
    
    // ドラッグ&ドロップイベント
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.style.background = 'rgba(74, 92, 232, 0.1)';
        uploadArea.style.borderColor = 'rgba(74, 92, 232, 0.7)';
    });
    
    uploadArea.addEventListener('dragleave', (e) => {
        e.preventDefault();
        uploadArea.style.background = 'rgba(74, 92, 232, 0.02)';
        uploadArea.style.borderColor = 'rgba(74, 92, 232, 0.3)';
    });
    
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.style.background = 'rgba(74, 92, 232, 0.02)';
        uploadArea.style.borderColor = 'rgba(74, 92, 232, 0.3)';
        
        const files = e.dataTransfer.files;
        handleFileUpload(files);
    });
    
    // ファイル選択イベント
    fileInput.addEventListener('change', (e) => {
        handleFileUpload(e.target.files);
    });
}

// ファイルアップロード処理
function handleFileUpload(files) {
    for (let file of files) {
        // ファイルサイズチェック（100MB制限）
        if (file.size > 100 * 1024 * 1024) {
            alert(`${file.name} はファイルサイズが大きすぎます（最大100MB）`);
            continue;
        }
        
        // アップロード進行表示（模擬）
        showUploadProgress(file.name);
        
        // 実際のアップロード処理はここに実装
        // この例では模擬的な処理を行う
        setTimeout(() => {
            addFileToList(file.name, getCurrentUser(), new Date());
            hideUploadProgress();
        }, 2000);
    }
}

// アップロード進行表示
function showUploadProgress(fileName) {
    const uploadArea = document.getElementById('uploadArea');
    uploadArea.innerHTML = `
        <div class="upload-progress">
            <div class="upload-icon">⏳</div>
            <p>アップロード中: ${fileName}</p>
            <div class="progress-bar">
                <div class="progress-fill"></div>
            </div>
        </div>
    `;
    
    // プログレスバーのアニメーション
    setTimeout(() => {
        const progressFill = uploadArea.querySelector('.progress-fill');
        if (progressFill) {
            progressFill.style.width = '100%';
        }
    }, 100);
}

// アップロード進行非表示
function hideUploadProgress() {
    const uploadArea = document.getElementById('uploadArea');
    uploadArea.innerHTML = `
        <div class="upload-icon">+</div>
        <p>ファイルをドラッグ&ドロップ</p>
        <input type="file" id="fileInput" multiple hidden>
        <button class="upload-btn" onclick="document.getElementById('fileInput').click()">ファイル選択</button>
    `;
    
    // イベントリスナーを再設定
    document.getElementById('fileInput').addEventListener('change', (e) => {
        handleFileUpload(e.target.files);
    });
}

// ファイルリストに追加
function addFileToList(fileName, userName, date) {
    const filesContainer = document.querySelector('.files-container');
    const uploadArea = filesContainer.querySelector('.upload-area');
    
    const fileItem = document.createElement('div');
    fileItem.className = 'file-item';
    
    // ファイルタイプの判定
    const extension = fileName.split('.').pop().toLowerCase();
    let iconClass = 'document';
    if (['xlsx', 'xls', 'csv'].includes(extension)) {
        iconClass = 'spreadsheet';
    } else if (['pptx', 'ppt'].includes(extension)) {
        iconClass = 'presentation';
    }
    
    fileItem.innerHTML = `
        <div class="file-icon ${iconClass}"></div>
        <div class="file-info">
            <span class="file-name">${fileName}</span>
            <span class="file-meta">${userName} • ${formatDate(date)}</span>
        </div>
        <button class="file-action">ダウンロード</button>
    `;
    
    // アップロードエリアの前に挿入
    uploadArea.parentNode.insertBefore(fileItem, uploadArea);
    
    // アニメーション効果
    fileItem.style.opacity = '0';
    fileItem.style.transform = 'translateY(-10px)';
    setTimeout(() => {
        fileItem.style.transition = 'all 0.3s ease';
        fileItem.style.opacity = '1';
        fileItem.style.transform = 'translateY(0)';
    }, 100);
}

// FAQの初期化
function initializeFaq() {
    const searchInput = document.getElementById('faqSearch');
    const searchBtn = document.querySelector('.search-btn');
    
    // 検索機能
    searchBtn.addEventListener('click', searchFaq);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            searchFaq();
        }
    });
    
    // リアルタイム検索
    searchInput.addEventListener('input', searchFaq);
}

// FAQ検索機能
function searchFaq() {
    const searchTerm = document.getElementById('faqSearch').value.toLowerCase();
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question span').textContent.toLowerCase();
        const answer = item.querySelector('.faq-answer p').textContent.toLowerCase();
        
        if (question.includes(searchTerm) || answer.includes(searchTerm)) {
            item.style.display = 'block';
            // 検索語句をハイライト
            highlightSearchTerm(item, searchTerm);
        } else {
            item.style.display = searchTerm ? 'none' : 'block';
        }
    });
}

// 検索語句ハイライト
function highlightSearchTerm(item, searchTerm) {
    if (!searchTerm) return;
    
    const questionSpan = item.querySelector('.faq-question span');
    const originalText = questionSpan.dataset.original || questionSpan.textContent;
    questionSpan.dataset.original = originalText;
    
    const highlightedText = originalText.replace(
        new RegExp(`(${searchTerm})`, 'gi'),
        '<mark style="background: rgba(74, 92, 232, 0.2); color: #4a5ce8;">$1</mark>'
    );
    
    questionSpan.innerHTML = highlightedText;
}

// FAQ項目の開閉
function toggleFaq(element) {
    const faqItem = element.parentElement;
    const isActive = faqItem.classList.contains('active');
    
    // 他のFAQ項目を閉じる
    document.querySelectorAll('.faq-item.active').forEach(item => {
        if (item !== faqItem) {
            item.classList.remove('active');
        }
    });
    
    // 現在の項目を開閉
    faqItem.classList.toggle('active', !isActive);
}

// サンプルデータの生成
function generateSampleData() {
    // スケジュールデータの生成
    const today = new Date();
    const sampleEvents = [
        '会議A', '会議B', 'プレゼン', '面談', '研修',
        '打ち合わせ', 'レビュー', '企画会議', '報告会', '相談'
    ];
    
    // 今週のランダムなイベントを生成
    for (let day = 0; day < 7; day++) {
        const date = new Date(currentWeekStart);
        date.setDate(currentWeekStart.getDate() + day);
        
        // 各日に0-3個のランダムなイベントを追加
        const eventCount = Math.floor(Math.random() * 4);
        for (let i = 0; i < eventCount; i++) {
            const timeSlot = Math.floor(Math.random() * 9);
            const eventKey = `${date.toDateString()}-${timeSlot}`;
            if (!scheduleData[eventKey]) {
                scheduleData[eventKey] = sampleEvents[Math.floor(Math.random() * sampleEvents.length)];
            }
        }
    }
}

// ユーティリティ関数
function getCurrentUser() {
    return '山田太郎'; // 実際の実装では認証システムから取得
}

function formatDate(date) {
    return `${date.getFullYear()}/${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')}`;
}

// 通知機能
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-icon">${type === 'success' ? '✓' : 'ℹ'}</span>
            <span class="notification-message">${message}</span>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
        </div>
    `;
    
    // 通知スタイルを動的に追加
    if (!document.querySelector('#notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                background: rgba(255, 255, 255, 0.95);
                backdrop-filter: blur(10px);
                border-radius: 12px;
                box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
                border-left: 4px solid #4a5ce8;
                z-index: 10000;
                animation: slideInRight 0.3s ease;
                max-width: 350px;
            }
            
            .notification.success {
                border-left-color: #4caf50;
            }
            
            .notification-content {
                padding: 15px 20px;
                display: flex;
                align-items: center;
                gap: 10px;
            }
            
            .notification-icon {
                color: #4a5ce8;
                font-weight: bold;
                font-size: 16px;
            }
            
            .notification.success .notification-icon {
                color: #4caf50;
            }
            
            .notification-message {
                flex: 1;
                font-size: 14px;
                color: #333;
            }
            
            .notification-close {
                background: none;
                border: none;
                color: #999;
                cursor: pointer;
                font-size: 16px;
                padding: 0;
                width: 20px;
                height: 20px;
            }
            
            .notification-close:hover {
                color: #666;
            }
            
            @keyframes slideInRight {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(notification);
    
    // 5秒後に自動削除
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

// エラーハンドリング
window.addEventListener('error', function(e) {
    console.error('JavaScript Error:', e.error);
    showNotification('システムエラーが発生しました。', 'error');
});

// パフォーマンス最適化のためのデバウンス関数
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// リサイズ時の処理を最適化
window.addEventListener('resize', debounce(() => {
    // レスポンシブ対応の処理
    updateSchedulerView();
}, 250));

// 追加のCSS（プログレスバー用）
const additionalStyles = `
    .upload-progress {
        text-align: center;
    }
    
    .progress-bar {
        width: 100%;
        height: 4px;
        background: rgba(74, 92, 232, 0.2);
        border-radius: 2px;
        margin-top: 10px;
        overflow: hidden;
    }
    
    .progress-fill {
        height: 100%;
        background: linear-gradient(135deg, #4a5ce8, #667eea);
        border-radius: 2px;
        width: 0%;
        transition: width 2s ease;
    }
`;

// 追加スタイルをドキュメントに挿入
if (!document.querySelector('#additional-styles')) {
    const style = document.createElement('style');
    style.id = 'additional-styles';
    style.textContent = additionalStyles;
    document.head.appendChild(style);
}