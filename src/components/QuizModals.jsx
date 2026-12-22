import React from 'react';

export function ConfirmModal({ dialog, onClose }) {
  if (!dialog) return null;

  return (
    <div
      className="score-modal-backdrop visible"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="score-modal">
        <div className="score-badge">{dialog.badge || '⚠️'}</div>
        <h2 className="score-title">{dialog.title}</h2>
        <p className="score-msg">
          {dialog.lines.map((line, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 && <br />}
              {line}
            </React.Fragment>
          ))}
        </p>
        <div className="score-actions">
          {dialog.actions.map((act, idx) => (
            <button
              key={idx}
              type="button"
              className={act.className || 'btn-secondary'}
              onClick={() => {
                onClose();
                if (act.onClick) act.onClick();
              }}
            >
              {act.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ScoreModal({
  visible,
  correct,
  total,
  pct,
  nextLesson,
  onClose,
  onRetry,
  onNavigate,
}) {
  if (!visible) return null;

  let gradeMsg = 'Cần cố gắng thêm! Hãy xem lại các đáp án sai và luyện tập lại nhé.';
  let gradeBadge = '🌱';
  if (pct >= 90) {
    gradeMsg = 'Xuất sắc! Bạn đã nắm rất vững kiến thức và sẵn sàng thi đạt điểm cao.';
    gradeBadge = '🏆';
  } else if (pct >= 75) {
    gradeMsg = 'Rất tốt! Bạn đã nắm chắc hầu hết các nội dung trọng tâm.';
    gradeBadge = '⭐';
  } else if (pct >= 50) {
    gradeMsg = 'Đạt yêu cầu! Hãy ôn luyện lại một số phần để tự tin hơn khi làm bài.';
    gradeBadge = '📈';
  }

  return (
    <div
      className="score-modal-backdrop visible"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="score-modal">
        <div className="score-badge">{gradeBadge}</div>
        <h2 className="score-title">Kết Quả Bài Làm</h2>
        <div className="score-number">
          {correct} / {total}
        </div>
        <div className="score-pct">{pct}% chính xác</div>
        <p className="score-msg">{gradeMsg}</p>
        <div className="score-actions">
          {nextLesson ? (
            <a
              href={`#/bai/${nextLesson.id}`}
              className="btn-primary"
              onClick={(e) => {
                e.preventDefault();
                onClose();
                onNavigate(`/bai/${nextLesson.id}`);
              }}
            >
              {nextLesson.title} →
            </a>
          ) : (
            <a
              href="#/"
              className="btn-primary"
              onClick={(e) => {
                e.preventDefault();
                onClose();
                onNavigate('/');
              }}
            >
              Hoàn thành! Về trang chủ →
            </a>
          )}
          <button
            type="button"
            className="btn-primary"
            style={{ background: 'linear-gradient(135deg,#0284c7,#2563eb)' }}
            onClick={onClose}
          >
            👁 Xem lại bài trong ma trận
          </button>
          <button type="button" className="btn-secondary" onClick={onRetry}>
            ↻ Làm lại bài này
          </button>
          <a
            href="#/"
            className="btn-ghost"
            onClick={(e) => {
              e.preventDefault();
              onClose();
              onNavigate('/');
            }}
          >
            🏠 Về bảng điều khiển
          </a>
          <button type="button" className="btn-ghost" onClick={onClose}>
            Đóng cửa sổ
          </button>
        </div>
      </div>
    </div>
  );
}

