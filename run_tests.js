import fs from 'fs';
import path from 'path';
import assert from 'assert';
import {
  createEmptyAnswer,
  hasAnswer,
  isCorrect,
  prepareQuizSession,
} from './src/utils/quizEngine.js';

let allPassed = true;

function check(label, fn) {
  try {
    fn();
    console.log('OK:', label);
  } catch (err) {
    console.error('FAIL:', label, '-', err.message);
    allPassed = false;
  }
}

// 1. Verify md/ folder
check('md/ contains all 6 LSĐ Markdown files', () => {
  const mdFiles = fs.readdirSync('md').sort();
  const expectedMd = [1, 2, 3, 4, 5, 6].map(
    (i) => `LỊCH SỬ ĐẢNG CỘNG SẢN VIỆT NAM - BÀI ${i}.md`
  );
  assert.deepStrictEqual(mdFiles, expectedMd);
});

// 2. Verify legacy bai1..bai6.html were replaced by React architecture
check('Legacy bai1..bai6.html removed', () => {
  for (let i = 1; i <= 6; i++) {
    assert(!fs.existsSync(`bai${i}.html`), `bai${i}.html still exists`);
  }
});

// 3. Verify React project files exist
check('React + Vite project structure complete', () => {
  const required = [
    'package.json',
    'vite.config.js',
    'app.html',
    'index.html',
    '.nojekyll',
    'src/main.jsx',
    'src/App.jsx',
    'src/data/lessons.js',
    'src/utils/quizEngine.js',
    'src/components/HomePage.jsx',
    'src/components/QuizPage.jsx',
    'src/components/QuestionCard.jsx',
    'src/components/QuestionMatrix.jsx',
    'src/components/QuizModals.jsx',
    'src/components/Footer.jsx',
    'src/styles/global.css',
    'src/styles/home.css',
    'src/styles/quiz.css',
  ];
  for (const f of required) {
    assert(fs.existsSync(f), `Missing ${f}`);
  }
});

// 4. Verify all 6 question bank JSON files & quizEngine grading/shuffle logic
const expectedCounts = { 1: 44, 2: 44, 3: 44, 4: 45, 5: 44, 6: 29 };

for (const i of [1, 2, 3, 4, 5, 6]) {
  const filePath = path.join('src', 'data', 'banks', `bai${i}.json`);
  const bank = JSON.parse(fs.readFileSync(filePath, 'utf8'));

  check(`bai${i}.json has ${expectedCounts[i]} valid questions`, () => {
    assert.strictEqual(bank.length, expectedCounts[i]);
  });

  check(`bai${i}.json prepareQuizSession shuffles and initializes all questions`, () => {
    const session = prepareQuizSession(bank, true);
    assert.strictEqual(session.length, expectedCounts[i]);
    session.forEach((q) => {
      const empty = createEmptyAnswer(q);
      assert.strictEqual(hasAnswer(q, empty), false, `Q${q.id} empty should have hasAnswer=false`);
    });
  });

  check(`bai${i}.json isCorrect & hasAnswer accurate on all ${bank.length} questions`, () => {
    bank.forEach((q) => {
      let correctAns = null;
      let wrongAns = null;
      let partialAns = null;

      if (q.type === 'single') {
        correctAns = [q.answer[0]];
        wrongAns = ['WRONG_VALUE'];
        partialAns = [q.options[0]];
      } else if (q.type === 'multi') {
        correctAns = [...q.answer];
        wrongAns = ['WRONG_VALUE'];
        partialAns = [q.options[0]];
      } else if (q.type === 'tfset') {
        correctAns = q.statements.map((s) => s.answer);
        wrongAns = q.statements.map((s) => !s.answer);
        partialAns = q.statements.map((_, idx) => (idx === 0 ? true : null));
      } else if (q.type === 'drag_pairs') {
        correctAns = { ...q.pairs };
        wrongAns = {};
        Object.keys(q.pairs).forEach((k) => (wrongAns[k] = 'WRONG'));
        const firstKey = Object.keys(q.pairs)[0];
        partialAns = { [firstKey]: q.pairs[firstKey] };
      } else if (q.type === 'drag_groups') {
        correctAns = {};
        wrongAns = {};
        partialAns = {};
        Object.entries(q.groups).forEach(([g, arr]) => {
          correctAns[g] = [...arr];
          wrongAns[g] = ['WRONG_ITEM'];
          partialAns[g] = [];
        });
        const firstGroup = Object.keys(q.groups)[0];
        partialAns[firstGroup] = [q.groups[firstGroup][0]];
      } else {
        throw new Error(`Unknown question type: ${q.type}`);
      }

      assert.strictEqual(isCorrect(q, correctAns), true, `Q${q.id} correct answer failed`);
      assert.strictEqual(isCorrect(q, wrongAns), false, `Q${q.id} wrong answer passed`);
      assert.strictEqual(hasAnswer(q, partialAns), true, `Q${q.id} partial answer hasAnswer=false`);
    });
  });
}

// 5. Verify production build output at root (for GitHub Pages) & dist
check('Root index.html is compiled production bundle (no raw .jsx script)', () => {
  const rootHtml = fs.readFileSync('index.html', 'utf8');
  assert(rootHtml.includes('<div id="root"></div>'), 'index.html missing #root');
  assert(!rootHtml.includes('/src/main.jsx'), 'index.html still points to raw /src/main.jsx!');
  assert(rootHtml.includes('./assets/'), 'index.html missing relative ./assets/ bundle path');
  assert(fs.existsSync('assets') && fs.readdirSync('assets').length >= 2, 'assets/ bundle files missing');
});

console.log('====================================');
console.log(allPassed ? '>>> ALL TESTS PASSED SUCCESSFULLY! <<<' : '>>> SOME TESTS FAILED! <<<');
console.log('====================================');
process.exit(allPassed ? 0 : 1);
