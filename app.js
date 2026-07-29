document.addEventListener('DOMContentLoaded', () => {
    const memoForm = document.getElementById('memo-form');
    const memoTitleInput = document.getElementById('memo-title');
    const memoContentInput = document.getElementById('memo-content');
    const memoList = document.getElementById('memo-list');
    const memoCount = document.getElementById('memo-count');
    const toast = document.getElementById('toast');
    const btnReset = document.getElementById('btn-reset');

    const STORAGE_KEY = 'vibe_memos';

    // LocalStorage에서 메모 가져오기
    function getMemos() {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved ? JSON.parse(saved) : [];
    }

    // LocalStorage에 메모 저장하기
    function saveMemosToStorage(memos) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(memos));
    }

    // 날짜 포맷 함수 (YYYY. MM. DD. HH:mm)
    function formatDate(dateString) {
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${year}.${month}.${day} ${hours}:${minutes}`;
    }

    // 토스트 알림 보여주기
    function showToast(message = '메모가 저장되었습니다!') {
        toast.textContent = message;
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 2500);
    }

    // XSS 방지를 위한 HTML 이스케이프 함수
    function escapeHTML(str) {
        return str
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    // 메모 목록 렌더링
    function renderMemos() {
        const memos = getMemos();
        memoCount.textContent = `${memos.length}개`;

        if (memos.length === 0) {
            memoList.innerHTML = `
                <div class="empty-memo">
                    저장된 메모가 없습니다. 첫 메모를 작성해보세요!
                </div>
            `;
            return;
        }

        memoList.innerHTML = memos.map(memo => `
            <article class="memo-card" data-id="${memo.id}">
                <div class="memo-card-header">
                    <h3 class="memo-card-title">${escapeHTML(memo.title)}</h3>
                    <span class="memo-card-time">${formatDate(memo.createdAt)}</span>
                </div>
                <p class="memo-card-content">${escapeHTML(memo.content)}</p>
                <div class="memo-card-footer">
                    <button type="button" class="btn-icon btn-delete" data-id="${memo.id}">삭제</button>
                </div>
            </article>
        `).join('');
    }

    // 메모 저장 핸들러
    memoForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const title = memoTitleInput.value.trim();
        const content = memoContentInput.value.trim();

        if (!title || !content) {
            alert('제목과 내용을 모두 입력해주세요.');
            return;
        }

        const newMemo = {
            id: Date.now().toString(),
            title: title,
            content: content,
            createdAt: new Date().toISOString()
        };

        const memos = getMemos();
        memos.unshift(newMemo); // 최신 메모가 위에 오도록 추가
        saveMemosToStorage(memos);

        renderMemos();
        memoForm.reset();
        memoTitleInput.focus();
        showToast('메모가 저장되었습니다!');
    });

    // 초기화 버튼 이벤트 (입력창 비우고 첫 입력창에 포커스)
    btnReset.addEventListener('click', () => {
        setTimeout(() => {
            memoTitleInput.focus();
        }, 0);
    });

    // 메모 삭제 이벤트 위임 (Event Delegation)
    memoList.addEventListener('click', (e) => {
        if (e.target.classList.contains('btn-delete')) {
            const id = e.target.getAttribute('data-id');
            if (confirm('이 메모를 삭제하시겠습니까?')) {
                let memos = getMemos();
                memos = memos.filter(memo => memo.id !== id);
                saveMemosToStorage(memos);
                renderMemos();
                showToast('메모가 삭제되었습니다.');
            }
        }
    });

    // 초기 렌더링
    renderMemos();
});
