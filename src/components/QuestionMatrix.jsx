import React, { useEffect, useRef, useState } from 'react';
import { LESSONS } from '../data/lessons.js';
import { hasAnswer, isCorrect } from '../utils/quizEngine.js';

export default function QuestionMatrix({
  lessonId,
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
  onShuffle,
  onReset,
  onSelectLesson,
  onSubmit,
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const gridRef = useRef(null);
  const dropdownRef = useRef(null);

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

  useEffect(() => {
    const onOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('click', onOutsideClick);
    return () => document.removeEventListener('click', onOutsideClick);
  }, []);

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
            <span>Ma trận ({answeredCount}/{work.length})</span>
          </h3>
          <span className="matrix-status-pill">
            {answeredCount}/{work.length} Đã xong
          </span>
        </div>

        {/* Compact Integrated Toolbar */}
        <div className="matrix-tools-grid">
          <div className="nav-dropdown-wrap" ref={dropdownRef}>
            <button
              type="button"
              className="quiz-tool-btn matrix-tool-btn"
              onClick={(e) => {
                e.stopPropagation();
                setDropdownOpen((o) => !o);
              }}
            >
              <span>Chọn bài</span>
              <svg width="13" height="13" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
            <div className={`nav-dropdown-menu${dropdownOpen ? ' open' : ''}`}>
              {LESSONS.map((l) => (
                <a
                  key={l.id}
                  href={`#/bai/${l.id}`}
                  className={`dropdown-item${l.id === lessonId ? ' current' : ''}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setDropdownOpen(false);
                    onSelectLesson(l.id);
                  }}
                >
                  {l.shortTag}: {l.shortTitle}
                </a>
              ))}
            </div>
          </div>

          <button
            type="button"
            className={`quiz-tool-btn matrix-tool-btn${keyVisible ? ' active' : ''}`}
            title="Kiểm tra & hiện đáp án toàn bộ bài"
            onClick={onToggleAllKeys}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            <span>Đáp án</span>
          </button>

          <button
            type="button"
            className="quiz-tool-btn matrix-tool-btn"
            title="Đảo thứ tự câu hỏi và đáp án"
            onClick={onShuffle}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="16 3 21 3 21 8" />
              <line x1="4" y1="20" x2="21" y2="3" />
              <polyline points="21 16 21 21 16 21" />
              <line x1="15" y1="15" x2="21" y2="21" />
              <line x1="4" y1="4" x2="9" y2="9" />
            </svg>
            <span>Đảo câu</span>
          </button>

          <button
            type="button"
            className="quiz-tool-btn matrix-tool-btn"
            title="Làm lại bài này"
            onClick={onReset}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
              <path d="M21 3v5h-5" />
            </svg>
            <span>Làm lại</span>
          </button>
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
