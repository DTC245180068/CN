import React, { useEffect, useRef } from 'react';
import { hasAnswer, isCorrect } from '../utils/quizEngine.js';

export default function QuestionMatrix({
  work,
  answers,
  currentIndex,
  markedSet,
  isSubmitted,
  answeredCount,
  canJumpTo,
  onSelectQuestion,
  onJumpNextMarked,
  onSubmit,
}) {
  const gridRef = useRef(null);

  useEffect(() => {
    if (!gridRef.current) return;
    if (currentIndex === 0) {
      gridRef.current.scrollTop = 0;
    } else {
      const btn = gridRef.current.querySelector(`#mbtn_${currentIndex}`);
      if (btn && typeof btn.scrollIntoView === 'function') {
        btn.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }
  }, [currentIndex]);

  return (
    <aside className="quiz-sidebar-col">
      <div className="matrix-box-card">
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
            <span>Ma Trận Câu Hỏi</span>
          </h3>
          <span className="matrix-status-pill">
            {answeredCount}/{work.length} Đã xong
          </span>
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
            onClick={onJumpNextMarked}
          >
            <span>🔖 {markedSet.size} câu đánh dấu</span>
            <span>Xem câu tiếp →</span>
          </button>
        )}

        <div className="matrix-grid-area" ref={gridRef}>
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
                onClick={() => onSelectQuestion(qi)}
              >
                {qi + 1}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="btn-submit-action"
          onClick={onSubmit}
        >
          Nộp Bài Hoàn Thành
        </button>
      </div>
    </aside>
  );
}
