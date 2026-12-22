import React, { useEffect, useRef, useState } from 'react';
import { LESSONS } from '../data/lessons.js';
import {
  OPTION_LETTERS,
  getQuestionTypeLabel,
  hasAnswer,
  isCorrect,
} from '../utils/quizEngine.js';

export default function QuestionCard({
  lessonId,
  question,
  index,
  total,
  answer,
  answeredCount,
  isMarked,
  isRevealed,
  keyVisible,
  isSubmitted,
  canAdvance,
  canJumpTo,
  pulseAttention,
  onChangeAnswer,
  onToggleBookmark,
  onToggleReveal,
  onToggleAllKeys,
  onShuffle,
  onReset,
  onSelectLesson,
  onPrev,
  onNext,
  onJumpTo,
}) {
  const [pillOpen, setPillOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [selectedPill, setSelectedPill] = useState(null);
  const [dragOverKey, setDragOverKey] = useState(null);
  const scrollBodyRef = useRef(null);
  const pillWrapRef = useRef(null);
  const toolsWrapRef = useRef(null);

  useEffect(() => {
    setPillOpen(false);
    setToolsOpen(false);
    setSelectedPill(null);
    setDragOverKey(null);
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  }, [index, question]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (pillWrapRef.current && !pillWrapRef.current.contains(e.target)) {
        setPillOpen(false);
      }
      if (toolsWrapRef.current && !toolsWrapRef.current.contains(e.target)) {
        setToolsOpen(false);
      }
      if (!e.target.closest('.pill')) {
        setSelectedPill(null);
      }
    };
    document.addEventListener('click', handleOutside);
    return () => document.removeEventListener('click', handleOutside);
  }, []);

  const showGrading = isRevealed || isSubmitted;
  const userHasAnswer = hasAnswer(question, answer);
  const qCorrect = isCorrect(question, answer);

  const handleSingleChange = (opt) => {
    onChangeAnswer([opt]);
  };

  const handleMultiChange = (opt) => {
    const cur = Array.isArray(answer) ? answer : [];
    if (cur.includes(opt)) {
      onChangeAnswer(cur.filter((x) => x !== opt));
    } else {
      onChangeAnswer([...cur, opt]);
    }
  };

  const handleTfChange = (si, val) => {
    const cur = Array.isArray(answer)
      ? [...answer]
      : question.statements.map(() => null);
    cur[si] = val === 'Đúng';
    onChangeAnswer(cur);
  };

  // Drag & click-to-place helpers for drag_pairs
  const placedPairValues =
    question.type === 'drag_pairs' ? Object.values(answer || {}) : [];
  const pairPoolItems =
    question.type === 'drag_pairs'
      ? (question.__pool || []).filter((txt) => !placedPairValues.includes(txt))
      : [];

  const placeInPairZone = (promptKey, txt) => {
    if (!txt) return;
    const next = { ...(answer || {}) };
    // Remove txt from any other prompt first
    Object.keys(next).forEach((k) => {
      if (next[k] === txt) delete next[k];
    });
    next[promptKey] = txt;
    onChangeAnswer(next);
    setSelectedPill(null);
  };

  const returnPairPillToPool = (promptKey) => {
    const next = { ...(answer || {}) };
    delete next[promptKey];
    onChangeAnswer(next);
    setSelectedPill(null);
  };

  // Drag & click-to-place helpers for drag_groups
  const placedGroupValues =
    question.type === 'drag_groups'
      ? Object.values(answer || {}).flat()
      : [];
  const groupPoolItems =
    question.type === 'drag_groups'
      ? (question.__items || []).filter((txt) => !placedGroupValues.includes(txt))
      : [];

  const placeInGroupZone = (gname, txt) => {
    if (!txt) return;
    const next = {};
    (question.__groupNames || []).forEach((g) => {
      next[g] = ((answer && answer[g]) || []).filter((item) => item !== txt);
    });
    next[gname] = [...(next[gname] || []), txt];
    onChangeAnswer(next);
    setSelectedPill(null);
  };

  const returnGroupPillToPool = (gname, txt) => {
    const next = { ...(answer || {}) };
    next[gname] = (next[gname] || []).filter((item) => item !== txt);
    onChangeAnswer(next);
    setSelectedPill(null);
  };

  return (
    <div className="card quiz-card">
      {/* Top Bar */}
      <div className="qcard-top-row">
        <div className="qcard-left-tags">
          <div className="qpill-dropdown-wrap" ref={pillWrapRef}>
            <button
              type="button"
              className="btn-qpill"
              onClick={(e) => {
                e.stopPropagation();
                setPillOpen((o) => !o);
              }}
            >
              <span>
                Câu {index + 1}/{total}
              </span>
              <svg width="12" height="12" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
            {pillOpen && (
              <div className="qpill-menu">
                {Array.from({ length: total }, (_, k) => (
                  <button
                    key={k}
                    type="button"
                    className={`qpill-jump-btn${k === index ? ' current' : ''}${
                      !canJumpTo(k) ? ' locked' : ''
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setPillOpen(false);
                      onJumpTo(k);
                    }}
                  >
                    {k + 1}
                  </button>
                ))}
              </div>
            )}
          </div>

          <span className="qtype-badge">{getQuestionTypeLabel(question)}</span>
        </div>

        <div className="qcard-right-tools">
          <button
            type="button"
            className={`quiz-tool-btn btn-tool-key${isRevealed ? ' active' : ''}`}
            title="Kiểm tra & xem đáp án câu này"
            onClick={onToggleReveal}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            <span>Đáp án</span>
          </button>

          <button
            type="button"
            className={`quiz-tool-btn btn-tool-mark${isMarked ? ' marked' : ''}${
              pulseAttention ? ' needs-action-pulse' : ''
            }`}
            title="Đánh dấu câu này để có thể chuyển qua và làm lại sau"
            onClick={onToggleBookmark}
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
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
            <span>{isMarked ? 'Đã đánh dấu' : 'Đánh dấu'}</span>
          </button>

          <div className="nav-dropdown-wrap" ref={toolsWrapRef}>
            <button
              type="button"
              className={`quiz-tool-btn btn-tool-more${toolsOpen ? ' active' : ''}`}
              title="Chức năng khác (Chọn bài, Đáp án bài, Đảo câu, Làm lại)"
              aria-label="Chức năng khác"
              onClick={(e) => {
                e.stopPropagation();
                setToolsOpen((o) => !o);
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="1" />
                <circle cx="19" cy="12" r="1" />
                <circle cx="5" cy="12" r="1" />
              </svg>
            </button>

            {toolsOpen && (
              <div className="card-tools-popover">
                <button
                  type="button"
                  className={`popover-action-item${keyVisible ? ' active' : ''}`}
                  onClick={() => {
                    setToolsOpen(false);
                    onToggleAllKeys();
                  }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                  <span>{keyVisible ? 'Ẩn đáp án toàn bài' : 'Xem đáp án toàn bài'}</span>
                </button>

                <button
                  type="button"
                  className="popover-action-item"
                  onClick={() => {
                    setToolsOpen(false);
                    onShuffle();
                  }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="16 3 21 3 21 8" />
                    <line x1="4" y1="20" x2="21" y2="3" />
                    <polyline points="21 16 21 21 16 21" />
                    <line x1="15" y1="15" x2="21" y2="21" />
                    <line x1="4" y1="4" x2="9" y2="9" />
                  </svg>
                  <span>Đảo câu &amp; đáp án</span>
                </button>

                <button
                  type="button"
                  className="popover-action-item"
                  onClick={() => {
                    setToolsOpen(false);
                    onReset();
                  }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
                    <path d="M21 3v5h-5" />
                  </svg>
                  <span>Làm lại bài</span>
                </button>

                <div className="popover-divider" />
                <div className="popover-section-label">Chọn bài ôn</div>
                {LESSONS.map((l) => (
                  <a
                    key={l.id}
                    href={`#/bai/${l.id}`}
                    className={`dropdown-item${l.id === lessonId ? ' current' : ''}`}
                    onClick={(e) => {
                      e.preventDefault();
                      setToolsOpen(false);
                      onSelectLesson(l.id);
                    }}
                  >
                    {l.shortTag}: {l.shortTitle}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="qcard-body-scroll" ref={scrollBodyRef}>
        <div className="qtitle">{question.title}</div>

        <div className={`answers${pulseAttention ? ' needs-action-pulse' : ''}`}>
          {(question.type === 'single' || question.type === 'multi') &&
            question.options.map((opt, oi) => {
              const checked = Array.isArray(answer) && answer.includes(opt);
              const isRightOpt = question.answer.includes(opt);
              let gradeClass = '';
              if (showGrading) {
                if (isRightOpt) gradeClass = ' opt-correct';
                else if (checked) gradeClass = ' opt-wrong';
              }

              return (
                <label
                  key={oi}
                  className={`option-item${checked ? ' checked' : ''}${gradeClass}`}
                >
                  <input
                    type={question.type === 'single' ? 'radio' : 'checkbox'}
                    name={`q_${index}`}
                    value={opt}
                    checked={checked}
                    className="sr-only"
                    onChange={() =>
                      question.type === 'single'
                        ? handleSingleChange(opt)
                        : handleMultiChange(opt)
                    }
                  />
                  <span className="option-letter">
                    {OPTION_LETTERS[oi] || String(oi + 1)}
                  </span>
                  <span className="option-text">{opt}</span>
                  <span
                    className={`option-indicator ${
                      question.type === 'single' ? 'indicator-radio' : 'indicator-checkbox'
                    }`}
                  >
                    <svg viewBox="0 0 20 20" fill="currentColor">
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </span>
                </label>
              );
            })}

          {question.type === 'tfset' &&
            question.statements.map((st, si) => {
              const val = Array.isArray(answer) ? answer[si] : null;
              const expectedText = st.answer ? 'Đúng' : 'Sai';
              const pickedText = val === null ? null : val ? 'Đúng' : 'Sai';
              let itemGradeClass = '';
              if (showGrading && pickedText !== null) {
                itemGradeClass =
                  pickedText === expectedText ? ' tf-correct' : ' tf-wrong';
              }

              return (
                <div key={si} className={`tf-item${itemGradeClass}`}>
                  <div className="tf-text">
                    {si + 1}. {st.text}
                  </div>
                  <div className="tf-row">
                    {['Đúng', 'Sai'].map((choice) => {
                      const isChecked = pickedText === choice;
                      let lblGrade = '';
                      if (showGrading) {
                        if (choice === expectedText) lblGrade = ' tf-opt-correct';
                        else if (isChecked) lblGrade = ' tf-opt-wrong';
                      }
                      return (
                        <label
                          key={choice}
                          className={`${isChecked ? 'checked' : ''}${lblGrade}`}
                        >
                          <input
                            type="radio"
                            name={`q_${index}_s_${si}`}
                            value={choice}
                            checked={isChecked}
                            onChange={() => handleTfChange(si, choice)}
                          />
                          <span>{choice}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })}

          {question.type === 'drag_pairs' && (
            <div className="dragwrap">
              <div className="dragzone">
                {(question.__prompts || []).map((promptText) => {
                  const placed = (answer || {})[promptText];
                  const expected = question.pairs[promptText];
                  let zoneGrade = '';
                  let pillGrade = '';
                  if (showGrading) {
                    if (placed) {
                      const ok = placed === expected;
                      zoneGrade = ok ? ' zone-correct' : ' zone-wrong';
                      pillGrade = ok ? ' pill-correct' : ' pill-wrong';
                    } else if (isSubmitted) {
                      zoneGrade = ' zone-wrong';
                    }
                  }

                  return (
                    <div
                      key={promptText}
                      className={`zone${dragOverKey === promptText ? ' dragover' : ''}${zoneGrade}`}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragOverKey(promptText);
                      }}
                      onDragLeave={() => setDragOverKey(null)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setDragOverKey(null);
                        const txt = e.dataTransfer.getData('text/plain');
                        placeInPairZone(promptText, txt);
                      }}
                      onClick={() => {
                        if (selectedPill) placeInPairZone(promptText, selectedPill);
                      }}
                    >
                      <h4>{promptText}</h4>
                      <div className="droparea">
                        {placed && (
                          <div
                            className={`pill${pillGrade}`}
                            draggable
                            onDragStart={(e) =>
                              e.dataTransfer.setData('text/plain', placed)
                            }
                            onClick={(e) => {
                              e.stopPropagation();
                              returnPairPillToPool(promptText);
                            }}
                            title="Bấm để trả lại kho"
                          >
                            {placed}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div
                className="pool"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const txt = e.dataTransfer.getData('text/plain');
                  const next = { ...(answer || {}) };
                  Object.keys(next).forEach((k) => {
                    if (next[k] === txt) delete next[k];
                  });
                  onChangeAnswer(next);
                }}
              >
                {pairPoolItems.map((optText) => (
                  <div
                    key={optText}
                    className={`pill${selectedPill === optText ? ' selected' : ''}`}
                    draggable
                    onDragStart={(e) =>
                      e.dataTransfer.setData('text/plain', optText)
                    }
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedPill((cur) => (cur === optText ? null : optText));
                    }}
                  >
                    {optText}
                  </div>
                ))}
              </div>
            </div>
          )}

          {question.type === 'drag_groups' && (
            <div className="dragwrap">
              <div className="dragzone">
                {(question.__groupNames || []).map((gname) => {
                  const placedList = ((answer || {})[gname]) || [];
                  const expectedArr = question.groups[gname] || [];
                  let zoneGrade = '';
                  if (showGrading && (placedList.length > 0 || isSubmitted)) {
                    const allOk =
                      placedList.length === expectedArr.length &&
                      placedList.every((item) => expectedArr.includes(item));
                    zoneGrade = allOk ? ' zone-correct' : ' zone-wrong';
                  }

                  return (
                    <div
                      key={gname}
                      className={`zone${dragOverKey === gname ? ' dragover' : ''}${zoneGrade}`}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragOverKey(gname);
                      }}
                      onDragLeave={() => setDragOverKey(null)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setDragOverKey(null);
                        const txt = e.dataTransfer.getData('text/plain');
                        placeInGroupZone(gname, txt);
                      }}
                      onClick={() => {
                        if (selectedPill) placeInGroupZone(gname, selectedPill);
                      }}
                    >
                      <h4>{gname}</h4>
                      <div className="droparea">
                        {placedList.map((txt) => {
                          const pillGrade = showGrading
                            ? expectedArr.includes(txt)
                              ? ' pill-correct'
                              : ' pill-wrong'
                            : '';
                          return (
                            <div
                              key={txt}
                              className={`pill${pillGrade}`}
                              draggable
                              onDragStart={(e) =>
                                e.dataTransfer.setData('text/plain', txt)
                              }
                              onClick={(e) => {
                                e.stopPropagation();
                                returnGroupPillToPool(gname, txt);
                              }}
                              title="Bấm để trả lại kho"
                            >
                              {txt}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div
                className="pool"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const txt = e.dataTransfer.getData('text/plain');
                  const next = {};
                  (question.__groupNames || []).forEach((g) => {
                    next[g] = ((answer && answer[g]) || []).filter(
                      (item) => item !== txt
                    );
                  });
                  onChangeAnswer(next);
                }}
              >
                {groupPoolItems.map((item) => (
                  <div
                    key={item}
                    className={`pill${selectedPill === item ? ' selected' : ''}`}
                    draggable
                    onDragStart={(e) =>
                      e.dataTransfer.setData('text/plain', item)
                    }
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedPill((cur) => (cur === item ? null : item));
                    }}
                  >
                    {item}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Result Badge */}
        {showGrading && (userHasAnswer || isSubmitted) && (
          <div className={`result ${qCorrect ? 'r-good' : 'r-bad'}`}>
            {qCorrect ? '✔ Đúng' : '✘ Sai'}
          </div>
        )}

        {/* Answer Key Box */}
        {showGrading && (
          <div className="result-hint">
            <div className="hint-box">
              <strong>Đáp án đúng:</strong>
              {(question.type === 'single' || question.type === 'multi') &&
                question.answer.map((ansText, idx) => {
                  const optIdx = question.options.indexOf(ansText);
                  return (
                    <div key={idx} style={{ marginTop: 4 }}>
                      {optIdx >= 0 && (
                        <span className="hint-ans-badge">
                          {OPTION_LETTERS[optIdx] || optIdx + 1}
                        </span>
                      )}
                      <b>{ansText}</b>
                    </div>
                  );
                })}

              {question.type === 'tfset' &&
                question.statements.map((st, idx) => (
                  <div key={idx} style={{ marginTop: 4 }}>
                    • Phát biểu {idx + 1}: <b>{st.answer ? 'Đúng' : 'Sai'}</b>
                  </div>
                ))}

              {question.type === 'drag_pairs' &&
                Object.entries(question.pairs).map(([prompt, ans], idx) => (
                  <div key={idx} style={{ marginTop: 4 }}>
                    • <em>{prompt}</em> → <strong>{ans}</strong>
                  </div>
                ))}

              {question.type === 'drag_groups' &&
                Object.entries(question.groups).map(([group, items], idx) => (
                  <div key={idx} style={{ marginTop: 4 }}>
                    • <strong>{group}:</strong> {items.join('; ')}
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Card Bottom Navigation */}
      <div className="qcard-bottom-row">
        <div className="card-nav-btns">
          <button
            type="button"
            className="btn-nav-prev"
            disabled={index === 0}
            onClick={onPrev}
          >
            ← Câu Trước
          </button>

          <button
            type="button"
            className={`btn-nav-next${!isSubmitted && !canAdvance ? ' locked' : ''}`}
            title={
              canAdvance || isSubmitted
                ? ''
                : 'Chọn đáp án hoặc bấm Đánh dấu để chuyển câu'
            }
            onClick={onNext}
          >
            {index === total - 1
              ? isSubmitted
                ? 'Xem Kết Quả ✓'
                : 'Nộp Bài Hoàn Thành ✓'
              : canAdvance
                ? 'Câu Tiếp →'
                : 'Câu Tiếp 🔒'}
          </button>
        </div>

        <div className="card-status-info">
          Đã trả lời <strong>{answeredCount}</strong> / {total} câu
        </div>
      </div>
    </div>
  );
}

