import React, { useEffect, useRef } from 'react';
import { hasAnswer, isCorrect } from '../utils/quizEngine.js';

export default function QuestionMatrix({
  visible,
  work,
  answers,
  currentIndex,
  markedSet,
  isSubmitted,
  answeredCount,
  keyVisible,
  canJumpTo,
  onSelectQuestion,
  onJumpNextMarked,
  onToggleAllKeys,
  onSubmit,
  onClose,
}) {
  const gridRef = useRef(null);

  useEffect(() => {
    if (!visible || !gridRef.current) return;
    if (currentIndex === 0) {
      gridRef.current.scrollTop = 0;
    } else {
      const btn = gridRef.current.querySelector(`#mbtn_${currentIndex}`);
      if (btn && typeof btn.scrollIntoView === 'function') {
        btn.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }
  }, [visible, currentIndex]);

  if (!visible) return null;

  return (
    <div
      className="score-modal-backdrop visible"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="matrix-modal-card">
        <div className="matrix-card-header">
          <h3 className="matrix-heading-icon">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#0d9488"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="14" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
            </svg>
            <span>Ma trận ({answeredCount}/{work.length})</span>
          </h3>

          <div className="matrix-header-right">
            <button
              type="button"
              className={`quiz-tool-btn matrix-allkey-btn${keyVisible ? ' active' : ''}`}
              title="Bật/tắt đáp án toàn bộ bài"
              onClick={onToggleAllKeys}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              <span>Đáp án bài</span>
            </button>
            <button
              type="button"
              className="matrix-close-btn"
              aria-label="Đóng ma trận"
              onClick={onClose}
            >
              ✕
            </button>
          </div>
        </div>

        <div className="matrix-legend-row">
          <div className="legend-item">
            <span className="legend-box legend-box-done" />
            <span>Đã làm</span>
          </div>
          <div className="legend-item">
            <span className="legend-dot legend-dot-mark" />
            <span>Đánh dấu</span>
          </div>
          <div className="legend-item">
            <span className="legend-box legend-box-active" />
            <span>Đang xem</span>
          </div>
        </div>

        {markedSet.size > 0 && !isSubmitted && (
          <button
            type="button"
            className="matrix-marked-bar"
            title="Chuyển nhanh tới câu đang đánh dấu"
            onClick={() => {
              onJumpNextMarked();
              onClose();
            }}
          >
            <span>🔖 {markedSet.size} câu đánh dấu</span>
            <span>Xem câu tiếp →</span>
          </button>
        )}

        <div className="matrix-grid-area matrix-modal-grid" ref={gridRef}>
          {work.map((q, qi) => {
            const done = hasAnswer(q, answers[qi]);
            const marked = markedSet.has(qi);
            const viewing = qi === currentIndex;
            const lockedFuture = !canJumpTo(qi);
            let submitClass = '';
            if (isSubmitted) {
              submitClass = isCorrect(q, answers[qi]) ? ' correct' : ' wrong';
            }

            return (
              <button
                key={qi}
                id={`mbtn_${qi}`}
                type="button"
                className={`matrix-btn${viewing ? ' viewing' : ''}${done ? ' done' : ''}${
                  marked ? ' marked' : ''
                }${lockedFuture ? ' locked-future' : ''}${submitClass}`}
                onClick={() => {
                  const ok = onSelectQuestion(qi);
                  if (ok !== false) onClose();
                }}
              >
                {qi + 1}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="btn-submit-action"
          onClick={() => {
            onClose();
            onSubmit();
          }}
        >
          Nộp Bài Hoàn Thành
        </button>
      </div>
    </div>
  );
}
