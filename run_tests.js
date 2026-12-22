const fs = require('fs');
const vm = require('vm');

let allPassed = true;

// 0. Verify md/ folder contains all 6 LSĐ md files
const mdFiles = fs.readdirSync('md').sort();
const expectedMd = [1, 2, 3, 4, 5, 6].map(
  (i) => `LỊCH SỬ ĐẢNG CỘNG SẢN VIỆT NAM - BÀI ${i}.md`
);
if (JSON.stringify(mdFiles) !== JSON.stringify(expectedMd)) {
  console.error('FAIL: md/ contents mismatch. Got:', mdFiles);
  allPassed = false;
} else {
  console.log('OK: md/ contains all 6 LSĐ Markdown files');
}

// 1. Verify index.html links
const indexHtml = fs.readFileSync('index.html', 'utf8');
const linkMatches = indexHtml.match(/href="([^"]+)"/g) || [];
const links = linkMatches.map(m => m.replace('href="', '').replace('"', ''));
console.log('Index.html links found:', links.length);
links.forEach(l => {
  if (!l.startsWith('http') && !l.startsWith('#')) {
    if (!fs.existsSync(l)) {
      console.error('FAIL: Link does not exist: ' + l);
      allPassed = false;
    } else {
      console.log('OK: Link exists -> ' + l);
    }
  }
});

// 2. Verify all 6 unlocked lesson HTML files
const expectedCounts = { 1: 44, 2: 44, 3: 44, 4: 45, 5: 44, 6: 29 };

for (const i of [1, 2, 3, 4, 5, 6]) {
  const file = 'bai' + i + '.html';
  console.log('--- Testing ' + file + ' ---');
  if (!fs.existsSync(file)) {
    console.error('FAIL: File missing: ' + file);
    allPassed = false;
    continue;
  }
  const content = fs.readFileSync(file, 'utf8');
  if (content.includes('dropdown-item locked') || content.includes('CHƯA MỞ KHÓA')) {
    console.error('FAIL: ' + file + ' still contains locked marker!');
    allPassed = false;
  }

  const scriptMatch = content.match(/<script>([\s\S]*?)<\/script>/);
  if (!scriptMatch) {
    console.error('FAIL: No script tag in ' + file);
    allPassed = false;
    continue;
  }
  const scriptCode = scriptMatch[1];

  try {
    new vm.Script(scriptCode);
    console.log('OK: ' + file + ' script syntax valid');
  } catch (err) {
    console.error('FAIL: ' + file + ' script syntax error: ' + err.message);
    allPassed = false;
    continue;
  }

  const bankMatch = scriptCode.match(/const BANK = (\[[\s\S]*?\]);(?:\s*\n\s*(?:let|const|var|function))/);
  if (!bankMatch) {
    console.error('FAIL: BANK not matched in ' + file);
    allPassed = false;
    continue;
  }

  let bank;
  try {
    bank = JSON.parse(bankMatch[1]);
    console.log('OK: ' + file + ' BANK is valid JSON with ' + bank.length + ' questions');
  } catch (err) {
    console.error('FAIL: ' + file + ' BANK is not valid JSON: ' + err.message);
    allPassed = false;
    continue;
  }

  if (bank.length !== expectedCounts[i]) {
    console.error('FAIL: Question count mismatch for ' + file + ': expected ' + expectedCounts[i] + ', got ' + bank.length);
    allPassed = false;
  }

  const docElements = {};
  const mockElement = (id = '') => ({
    id: id,
    textContent: '',
    innerHTML: '',
    style: {},
    append: () => {},
    appendChild: () => {},
    addEventListener: () => {},
    setAttribute: () => {},
    classList: { add: () => {}, remove: () => {}, toggle: () => {}, contains: () => false },
    dataset: {},
    closest: () => mockElement(),
    querySelector: () => mockElement(),
    querySelectorAll: () => []
  });

  const lessonStore = {};
  const sandbox = {
    console: console,
    window: {
      scrollTo: () => {},
      addEventListener: () => {}
    },
    document: {
      createElement: (tag) => mockElement(tag),
      getElementById: (id) => {
        if (!docElements[id]) docElements[id] = mockElement(id);
        return docElements[id];
      },
      querySelector: () => mockElement(),
      querySelectorAll: () => [],
      addEventListener: () => {},
      body: mockElement()
    },
    localStorage: {
      getItem: (k) => lessonStore[k] || null,
      setItem: (k, v) => { lessonStore[k] = String(v); },
      removeItem: (k) => { delete lessonStore[k]; }
    },
    navigator: {}
  };
  vm.createContext(sandbox);

  try {
    vm.runInContext(scriptCode, sandbox);
    console.log('OK: ' + file + ' initialized in sandbox without runtime error');
  } catch (err) {
    console.error('FAIL: ' + file + ' runtime error during initialization: ' + err.message);
    allPassed = false;
    continue;
  }

  if (typeof sandbox.updateSavedScoreBadge === 'function') {
    const metaPrevScoreEl = sandbox.document.getElementById('metaPrevScore');
    lessonStore['lsd_score_bai_' + i] = JSON.stringify({ score: 25, total: expectedCounts[i], pct: 85 });
    sandbox.updateSavedScoreBadge();
    if (metaPrevScoreEl && metaPrevScoreEl.textContent.includes('✓ Đã làm: 25/' + expectedCounts[i])) {
      console.log('OK: ' + file + ' updateSavedScoreBadge correctly formats saved score');
    } else {
      console.error('FAIL: ' + file + ' updateSavedScoreBadge format mismatch: ' + (metaPrevScoreEl ? metaPrevScoreEl.textContent : 'null'));
      allPassed = false;
    }
  }

  bank.forEach((q) => {
    let dummyCorrectAnswer = null;
    if (q.type === 'single') {
      dummyCorrectAnswer = [q.answer[0]];
    } else if (q.type === 'multi') {
      dummyCorrectAnswer = [...q.answer];
    } else if (q.type === 'tfset') {
      dummyCorrectAnswer = q.statements.map(s => s.answer);
    } else if (q.type === 'drag_pairs') {
      dummyCorrectAnswer = { ...q.pairs };
    } else if (q.type === 'drag_groups') {
      dummyCorrectAnswer = {};
      Object.entries(q.groups).forEach(([g, arr]) => {
        dummyCorrectAnswer[g] = [...arr];
      });
    }

    const res = sandbox.isCorrect(q, dummyCorrectAnswer);
    if (!res) {
      console.error('FAIL in ' + file + ' Q' + q.id + ' (' + q.type + '): correct answer failed isCorrect() evaluation!');
      allPassed = false;
    }

    let dummyWrongAnswer = null;
    if (q.type === 'single' || q.type === 'multi') {
      dummyWrongAnswer = ['WRONG_VALUE'];
    } else if (q.type === 'tfset') {
      dummyWrongAnswer = q.statements.map(s => !s.answer);
    } else if (q.type === 'drag_pairs') {
      dummyWrongAnswer = {};
      Object.keys(q.pairs).forEach(k => dummyWrongAnswer[k] = 'WRONG');
    } else if (q.type === 'drag_groups') {
      dummyWrongAnswer = {};
      Object.keys(q.groups).forEach(g => dummyWrongAnswer[g] = ['WRONG_ITEM']);
    }

    const wrongRes = sandbox.isCorrect(q, dummyWrongAnswer);
    if (wrongRes) {
      console.error('FAIL in ' + file + ' Q' + q.id + ' (' + q.type + '): wrong answer passed isCorrect() evaluation!');
      allPassed = false;
    }

    if (typeof sandbox.hasAnswer === 'function') {
      let emptyAns = null;
      let activeAns = null;
      if (q.type === 'single' || q.type === 'multi') {
        emptyAns = [];
        activeAns = [q.options[0]];
      } else if (q.type === 'tfset') {
        emptyAns = q.statements.map(() => null);
        activeAns = q.statements.map((_, idx) => idx === 0 ? true : null);
      } else if (q.type === 'drag_pairs') {
        emptyAns = {};
        const firstKey = Object.keys(q.pairs)[0];
        activeAns = { [firstKey]: q.pairs[firstKey] };
      } else if (q.type === 'drag_groups') {
        emptyAns = {};
        Object.keys(q.groups).forEach(g => emptyAns[g] = []);
        const firstGroup = Object.keys(q.groups)[0];
        activeAns = { ...emptyAns, [firstGroup]: [q.groups[firstGroup][0]] };
      }

      if (sandbox.hasAnswer(q, emptyAns) !== false) {
        console.error('FAIL in ' + file + ' Q' + q.id + ' (' + q.type + '): empty question returned hasAnswer=true!');
        allPassed = false;
      }
      if (sandbox.hasAnswer(q, activeAns) !== true) {
        console.error('FAIL in ' + file + ' Q' + q.id + ' (' + q.type + '): answered question returned hasAnswer=false!');
        allPassed = false;
      }
    }
  });
}

// 3. Verify index.html State Synchronization
console.log('--- Testing index.html State Synchronization ---');
try {
  const indexScriptMatch = indexHtml.match(/<script>([\s\S]*?)<\/script>/);
  if (indexScriptMatch) {
    const elements = {};
    const getEl = (id) => {
      if (!elements[id]) {
        elements[id] = {
          id: id,
          textContent: '',
          innerHTML: '',
          href: '',
          style: {},
          className: '',
          classList: {
            add: function(c) { this.classes[c] = true; },
            remove: function(c) { delete this.classes[c]; },
            contains: function(c) { return !!this.classes[c]; },
            classes: {}
          },
          listeners: {},
          addEventListener: function(evt, handler) { this.listeners[evt] = handler; },
          querySelectorAll: () => [],
          querySelector: () => null
        };
      }
      return elements[id];
    };

    const store = {};
    const indexSandbox = {
      console: console,
      window: { addEventListener: () => {}, scrollY: 0 },
      document: {
        getElementById: getEl,
        querySelectorAll: () => [],
        querySelector: () => null,
        documentElement: { scrollTop: 0 }
      },
      localStorage: {
        getItem: (k) => store[k] || null,
        setItem: (k, v) => { store[k] = String(v); },
        removeItem: (k) => { delete store[k]; }
      },
      confirm: () => true,
      alert: () => {}
    };
    vm.createContext(indexSandbox);
    vm.runInContext(indexScriptMatch[1], indexSandbox);

    indexSandbox.syncStudyProgress();
    if (getEl('ready_tag_1').textContent !== '✓ SẴN SÀNG' || getEl('ready_tag_4').textContent !== '✓ SẴN SÀNG') {
      console.error('FAIL: Initial ready tag mismatch');
      allPassed = false;
    } else {
      console.log('OK: Initial state is SẴN SÀNG for all lessons');
    }

    store['lsd_score_bai_1'] = JSON.stringify({ score: 42, total: 44, pct: 95 });
    indexSandbox.syncStudyProgress();
    if (getEl('ready_tag_1').textContent !== '↻ LÀM LẠI' || !getEl('done_tag_1').textContent.includes('42/44')) {
      console.error('FAIL: Completed lesson state mismatch');
      allPassed = false;
    } else {
      console.log('OK: Completed lesson state changes to LÀM LẠI and shows exact score 42/44 (95%)');
    }

    for (const i of [1, 2, 3, 4, 5, 6]) {
      store['lsd_score_bai_' + i] = JSON.stringify({ score: expectedCounts[i], total: expectedCounts[i], pct: 100 });
    }
    indexSandbox.syncStudyProgress();
    if (getEl('kpiLessonsDone').textContent !== '6 / 6' || getEl('kpiQuestionsDone').textContent !== '250 / 250') {
      console.error('FAIL: All lessons completed KPI mismatch:', getEl('kpiLessonsDone').textContent, getEl('kpiQuestionsDone').textContent);
      allPassed = false;
    } else {
      console.log('OK: All 6 lessons completed correctly updates KPIs (6/6 lessons, 250/250 questions, 100% accuracy)');
    }

    if (!getEl('heroStartBtn').innerHTML.includes('ÔN TẬP LẠI BÀI 1') || !getEl('journeyMidCtaBtn').innerHTML.includes('ÔN TẬP LẠI BÀI 1')) {
      console.error('FAIL: CTA button text mismatch on all completed');
      allPassed = false;
    } else {
      console.log('OK: Hero CTA & Journey Mid CTA synchronized to ÔN TẬP LẠI BÀI 1');
    }

    const clickListeners = getEl('resetHistoryBtn').listeners || {};
    if (clickListeners['click']) {
      clickListeners['click']();
      if (getEl('ready_tag_1').textContent !== '✓ SẴN SÀNG' || getEl('kpiLessonsDone').textContent !== '0 / 6') {
        console.error('FAIL: Reset history failed to restore initial state');
        allPassed = false;
      } else {
        console.log('OK: Reset history clears all localStorage scores and restores initial UI state');
      }
    }
  }
} catch (err) {
  console.error('FAIL in index state test:', err.message);
  allPassed = false;
}

console.log('====================================');
console.log(allPassed ? '>>> ALL TESTS PASSED SUCCESSFULLY! <<<' : '>>> SOME TESTS FAILED! <<<');
console.log('====================================');
process.exit(allPassed ? 0 : 1);
