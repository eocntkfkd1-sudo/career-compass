/* 진로 나침반 — 앱 로직 (순수 바닐라 JS, 서버 통신 없음) */
'use strict';

(function () {
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var STORAGE = {
    track: 'career-compass-track',
    results: 'career-compass-results-v1'
  };

  var REPORT_EMAIL = 'eocntkfkd1@gmail.com';

  var TRACK_TEXT = {
    school: {
      label: '중·고등학생',
      shortLabel: '중·고등학생',
      heroTitle: '중·고등학생을 위한 <span class="accent">3분 진로·적성 나침반</span>',
      heroLead: '12문항으로 나의 흥미 유형(RIASEC)을 찾고, 어울리는 학과·선택과목·학년별 활동까지 한 번에 정리합니다. 진단 결과는 오직 내 브라우저에만 남습니다.',
      quizLead: '중·고등학교 현실 상황에 맞춘 12문항으로 흥미 유형을 찾습니다. 정답은 없고, 평소의 나와 가까운 쪽을 고르면 됩니다.',
      quizIntroTitle: '중·고등학생용 3분 진로·적성 진단',
      quizIntroDesc: '6가지 흥미 유형(RIASEC)을 각 2문항씩 묻습니다. 결과 화면에서 유형별 점수, 상위 2유형 조합 해석, 추천 계열·학과 4개, 고교 선택과목 방향, 학년별 활동 로드맵 3단계를 바로 확인할 수 있습니다.',
      exploreTitle: '학과·계열 탐색',
      exploreLead: '20개 학과·계열 카드를 눌러 하는 일, 어울리는 성향, 추천 선택과목, 관련 직업, 준비 팁을 확인하세요.',
      searchPlaceholder: '학과·계열·직업 검색 (예: 컴퓨터, 간호, 디자인)',
      qnaTitle: '중·고등학생 고민 Q&A',
      qnaLead: '문과·이과 선택, 내신, 특성화고, 부모님과의 갈등처럼 중·고등학생이 실제로 가장 많이 묻는 8가지에 솔직하게 답했습니다.'
    },
    career: {
      label: '대학생·취준생',
      shortLabel: '대학생·취준생',
      heroTitle: '대학생·취준생을 위한 <span class="accent">3분 직무·적성 나침반</span>',
      heroLead: '12문항으로 나의 흥미 유형(RIASEC)을 찾고, 어울리는 직무·준비 역량·자격·12주 실행 계획까지 한 번에 정리합니다. 진단 결과는 오직 내 브라우저에만 남습니다.',
      quizLead: '대학 생활과 취업 준비의 현실 상황에 맞춘 12문항입니다. 정답은 없고, 평소의 나와 가까운 쪽을 고르면 됩니다.',
      quizIntroTitle: '대학생·취준생용 3분 직무·적성 진단',
      quizIntroDesc: '6가지 흥미 유형(RIASEC)을 각 2문항씩 묻습니다. 결과 화면에서 유형별 점수, 상위 2유형 조합 해석, 추천 직무 4개, 핵심 준비 역량·자격/프로젝트 방향, 12주 실행 체크리스트를 바로 확인할 수 있습니다.',
      exploreTitle: '직무 탐색',
      exploreLead: '18개 직무 카드를 눌러 핵심 업무, 진입 스펙·자격, 포트폴리오 팁, 신입이 자주 하는 실수를 확인하세요.',
      searchPlaceholder: '직무·회사·자격 검색 (예: 백엔드, 마케팅, 공기업)',
      qnaTitle: '대학생·취준생 고민 Q&A',
      qnaLead: '학점, 인턴, 공기업 vs 사기업, 비전공자 개발자처럼 대학생·취준생이 실제로 가장 많이 묻는 8가지에 솔직하게 답했습니다.'
    }
  };

  var SCHOOL_TYPES = {
    school: ['중학교(중3)', '일반고(공립·사립)', '자사고·외고·과고·특목고', '특성화고·마이스터고', '기타(검정고시·홈스쿨 등)'],
    career: ['인서울 4년제', '수도권 4년제', '지방 4년제(거점국립·사립)', '전문대', '휴학·졸업·취준', '기타']
  };

  var state = {
    track: 'school',
    quiz: { phase: 'intro', idx: 0, answers: [] },
    explore: {
      school: { query: '', cat: '전체' },
      career: { query: '', cat: '전체' }
    },
    apply: null
  };
  var results = {};
  var advanceTimer = null;
  var toastTimer = null;

  /* ---------- utils ---------- */
  function storeGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function storeSet(key, val) {
    try { window.localStorage.setItem(key, val); } catch (e) { /* 저장 불가 환경 */ }
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtDate(ts) {
    var d = new Date(ts);
    if (isNaN(d.getTime())) d = new Date();
    return d.getFullYear() + '. ' + (d.getMonth() + 1) + '. ' + d.getDate() + '.';
  }
  function getQuestions(track) { return track === 'school' ? SCHOOL_QUESTIONS : CAREER_QUESTIONS; }
  function getExplore(track) { return track === 'school' ? EXPLORE_SCHOOL : EXPLORE_CAREER; }
  function getQna(track) { return track === 'school' ? QNA_SCHOOL : QNA_CAREER; }

  function typeChip(code) {
    var t = TYPES[code];
    return '<span class="chip chip-brand"><b>' + code + '</b>&nbsp;' + esc(t.name) + '</span>';
  }
  function traitLabel(codes) {
    return String(codes || '').split(',').map(function (c) { return c.trim(); }).filter(Boolean)
      .map(function (c) { return TYPES[c] ? TYPES[c].name : c; }).join('·');
  }

  function toast(msg) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2400);
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function copyText(text, okMsg) {
    var done = function () { toast(okMsg || '복사되었습니다.'); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(function () {
        if (fallbackCopy(text)) done(); else toast('복사에 실패했습니다. 직접 선택해 복사해 주세요.');
      });
    } else if (fallbackCopy(text)) {
      done();
    } else {
      toast('복사에 실패했습니다. 직접 선택해 복사해 주세요.');
    }
  }

  /* ---------- results storage ---------- */
  function loadResults() {
    try {
      var raw = storeGet(STORAGE.results);
      var obj = raw ? JSON.parse(raw) : {};
      if (!obj || typeof obj !== 'object') obj = {};
      ['school', 'career'].forEach(function (k) {
        if (obj[k] && obj[k].pct && obj[k].top && obj[k].comboKey) { /* valid */ } else { delete obj[k]; }
      });
      return obj;
    } catch (e) { return {}; }
  }
  function saveResults() {
    storeSet(STORAGE.results, JSON.stringify(results));
  }

  /* ---------- track ---------- */
  function setTrack(track, opts) {
    opts = opts || {};
    if (track !== 'school' && track !== 'career') track = 'school';
    state.track = track;
    storeSet(STORAGE.track, track);
    $$('.tw-btn').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-track') === track ? 'true' : 'false');
    });
    applyTrackTexts();
    state.quiz = { phase: 'intro', idx: 0, answers: [] };
    clearTimeout(advanceTimer);
    renderQuizIntro();
    renderQuiz();
    renderExploreTrack();
    renderQna();
    syncReportTrack();
    if (opts.scrollQuiz) {
      var quiz = $('#quiz');
      if (quiz) quiz.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function applyTrackTexts() {
    var td = TRACK_TEXT[state.track];
    var set = function (sel, prop, val) { var el = $(sel); if (el) el[prop] = val; };
    set('#hero-h1', 'innerHTML', td.heroTitle);
    set('#hero-lead', 'textContent', td.heroLead);
    set('#quiz-lead', 'textContent', td.quizLead);
    set('#quiz-intro-title', 'textContent', td.quizIntroTitle);
    set('#quiz-intro-desc', 'textContent', td.quizIntroDesc);
    set('#explore-title', 'textContent', td.exploreTitle);
    set('#explore-lead', 'textContent', td.exploreLead);
    set('#explore-search', 'placeholder', td.searchPlaceholder);
    set('#qna-title', 'textContent', td.qnaTitle);
    set('#qna-lead', 'textContent', td.qnaLead);
  }

  /* ---------- quiz ---------- */
  function renderTypeChips() {
    var el = $('#type-chips');
    if (!el) return;
    el.innerHTML = TYPE_ORDER.map(function (code) {
      var t = TYPES[code];
      return '<span class="type-chip" title="' + esc(t.tagline) + '"><b>' + code + '</b> ' + esc(t.name) + '</span>';
    }).join('');
  }

  function renderQuizIntro() {
    var saved = results[state.track];
    var banner = $('#saved-banner');
    var viewBtn = $('#quiz-view-saved');
    if (saved) {
      var combo = COMBOS[saved.comboKey];
      var txt = '이 브라우저에 저장된 지난 진단 결과가 있습니다 — ' + TYPES[saved.top[0]].name + '·' + TYPES[saved.top[1]].name + ' (' + (combo ? combo.title : '') + ', ' + fmtDate(saved.ts) + ')';
      $('#saved-banner-text').textContent = txt;
      banner.hidden = false;
      viewBtn.hidden = true;
    } else {
      banner.hidden = true;
      viewBtn.hidden = true;
    }
  }

  function renderQuiz() {
    var phase = state.quiz.phase;
    $('#quiz-intro').hidden = phase !== 'intro';
    $('#quiz-play').hidden = phase !== 'play';
    $('#quiz-result').hidden = phase !== 'result';
    if (phase === 'intro') {
      renderQuizIntro();
    } else if (phase === 'play') {
      renderQuestion();
    } else {
      renderResult();
    }
  }

  function startQuiz() {
    clearTimeout(advanceTimer);
    state.quiz = { phase: 'play', idx: 0, answers: new Array(12).fill(null) };
    renderQuiz();
    var quiz = $('#quiz');
    if (quiz) quiz.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderQuestion() {
    var q = state.quiz;
    var qs = getQuestions(state.track);
    var item = qs[q.idx];
    var total = qs.length;
    $('#quiz-track-tag').textContent = TRACK_TEXT[state.track].label + ' 트랙';
    $('#quiz-count').textContent = (q.idx + 1) + ' / ' + total;
    $('#q-index').textContent = 'Q' + (q.idx + 1);
    $('#q-text').textContent = item.text;

    var answered = q.answers[q.idx] != null;
    var pct = Math.round(((q.idx + (answered ? 1 : 0)) / total) * 100);
    $('#quiz-progress').style.width = pct + '%';
    var bar = $('#quiz-progressbar');
    bar.setAttribute('aria-valuenow', String(pct));

    var likert = $('#likert');
    likert.innerHTML = LIKERT_LABELS.map(function (label, i) {
      var val = i + 1;
      var pressed = q.answers[q.idx] === val;
      return '<button type="button" class="likert-btn" data-value="' + val + '" aria-pressed="' + (pressed ? 'true' : 'false') + '">' +
        '<span class="num">' + val + '</span><span>' + esc(label) + '</span></button>';
    }).join('');

    var prev = $('#quiz-prev');
    prev.disabled = q.idx === 0;
    var next = $('#quiz-next');
    next.disabled = q.answers[q.idx] == null;
    next.textContent = q.idx === total - 1 ? '결과 보기' : '다음 →';
    $('#quiz-hint').textContent = q.answers[q.idx] == null ? '답을 고르면 다음 문항으로 넘어갑니다.' : '답을 바꿀 수 있고, ‘이전’으로 돌아갈 수도 있습니다.';
  }

  function selectOption(val) {
    var q = state.quiz;
    if (q.phase !== 'play') return;
    q.answers[q.idx] = val;
    var answered = true;
    var total = getQuestions(state.track).length;
    var pct = Math.round(((q.idx + (answered ? 1 : 0)) / total) * 100);
    $('#quiz-progress').style.width = pct + '%';
    $('#quiz-progressbar').setAttribute('aria-valuenow', String(pct));
    $$('#likert .likert-btn').forEach(function (b) {
      b.setAttribute('aria-pressed', Number(b.getAttribute('data-value')) === val ? 'true' : 'false');
    });
    $('#quiz-next').disabled = false;
    $('#quiz-hint').textContent = '답을 바꿀 수 있고, ‘이전’으로 돌아갈 수도 있습니다.';

    var idxAtClick = q.idx;
    clearTimeout(advanceTimer);
    advanceTimer = setTimeout(function () {
      if (state.quiz.phase !== 'play' || state.quiz.idx !== idxAtClick) return;
      if (idxAtClick < total - 1) {
        state.quiz.idx = idxAtClick + 1;
        renderQuestion();
      } else {
        finishQuiz();
      }
    }, 340);
  }

  function goNext() {
    var q = state.quiz;
    var total = getQuestions(state.track).length;
    if (q.answers[q.idx] == null) return;
    clearTimeout(advanceTimer);
    if (q.idx < total - 1) {
      q.idx += 1;
      renderQuestion();
    } else {
      finishQuiz();
    }
  }

  function goPrev() {
    var q = state.quiz;
    clearTimeout(advanceTimer);
    if (q.idx > 0) {
      q.idx -= 1;
      renderQuestion();
    }
  }

  function computeResult(track, answers) {
    var qs = getQuestions(track);
    var sums = {};
    TYPE_ORDER.forEach(function (t) { sums[t] = 0; });
    qs.forEach(function (q, i) { sums[q.type] += (answers[i] || 3); });
    var pct = {};
    TYPE_ORDER.forEach(function (t) { pct[t] = Math.round(((sums[t] - 2) / 8) * 100); });
    var sorted = TYPE_ORDER.slice().sort(function (a, b) {
      if (sums[b] !== sums[a]) return sums[b] - sums[a];
      return TYPE_ORDER.indexOf(a) - TYPE_ORDER.indexOf(b);
    });
    var top = [sorted[0], sorted[1]];
    var comboKey = TYPE_ORDER.filter(function (t) { return top.indexOf(t) !== -1; }).join('');
    return {
      track: track, answers: answers.slice(), sums: sums, pct: pct, top: top,
      comboKey: comboKey, ts: Date.now(), planDone: new Array(12).fill(false)
    };
  }

  function finishQuiz() {
    var track = state.track;
    var res = computeResult(track, state.quiz.answers);
    results[track] = res;
    saveResults();
    state.quiz.phase = 'result';
    renderQuiz();
    var quiz = $('#quiz');
    if (quiz) quiz.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function radarSVG(pct) {
    var W = 360, H = 340, cx = 180, cy = 168, R = 100;
    var angles = TYPE_ORDER.map(function (_, i) { return (-90 + i * 60) * Math.PI / 180; });
    function pt(i, ratio) {
      return [cx + Math.cos(angles[i]) * R * ratio, cy + Math.sin(angles[i]) * R * ratio];
    }
    function ring(ratio) {
      return TYPE_ORDER.map(function (_, i) { var p = pt(i, ratio); return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
    }
    var rings = [0.25, 0.5, 0.75, 1].map(function (r) {
      return '<polygon points="' + ring(r) + '" fill="' + (r === 1 ? '#F8FAFC' : 'none') + '" stroke="#E2E8F0" stroke-width="1"/>';
    }).join('');
    var axes = angles.map(function (_, i) {
      var p = pt(i, 1);
      return '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '" stroke="#E2E8F0" stroke-width="1"/>';
    }).join('');
    var valPts = TYPE_ORDER.map(function (t, i) {
      var p = pt(i, Math.max(pct[t], 4) / 100);
      return p[0].toFixed(1) + ',' + p[1].toFixed(1);
    });
    var dots = TYPE_ORDER.map(function (t, i) {
      var p = pt(i, Math.max(pct[t], 4) / 100);
      return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.6" fill="#2563EB" stroke="#fff" stroke-width="1.5"/>';
    }).join('');
    var labels = TYPE_ORDER.map(function (t, i) {
      var a = angles[i];
      var lx = cx + Math.cos(a) * (R + 30);
      var ly = cy + Math.sin(a) * (R + 27);
      var anchor = Math.abs(Math.cos(a)) < 0.25 ? 'middle' : (Math.cos(a) > 0 ? 'start' : 'end');
      var dy = Math.sin(a) > 0.5 ? 4 : (Math.sin(a) < -0.5 ? -2 : 4);
      return '<text x="' + lx.toFixed(1) + '" y="' + (ly + dy).toFixed(1) + '" text-anchor="' + anchor + '" font-size="12" font-weight="700" fill="#334155">' +
        esc(TYPES[t].short) + ' ' + pct[t] + '</text>';
    }).join('');
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="RIASEC 6유형 레이더 차트: ' +
      TYPE_ORDER.map(function (t) { return TYPES[t].name + ' ' + pct[t] + '점'; }).join(', ') + '">' +
      '<title>RIASEC 6유형 레이더 차트</title>' + rings + axes +
      '<polygon points="' + valPts.join(' ') + '" fill="rgba(37,99,235,0.16)" stroke="#2563EB" stroke-width="2" stroke-linejoin="round"/>' +
      dots + labels + '</svg>';
  }

  function mergePick(pool1, pool2, code1, code2, n) {
    var out = [];
    var seen = {};
    function take(list, code) {
      for (var i = 0; i < list.length && out.length < n; i++) {
        if (seen[list[i].name]) continue;
        seen[list[i].name] = true;
        var copy = {};
        for (var k in list[i]) { if (Object.prototype.hasOwnProperty.call(list[i], k)) copy[k] = list[i][k]; }
        copy._type = code;
        out.push(copy);
      }
    }
    take(pool1.slice(0, 2), code1);
    take(pool2.slice(0, 2), code2);
    if (out.length < n) take(pool1, code1);
    if (out.length < n) take(pool2, code2);
    return out.slice(0, n);
  }

  function recCard(r) {
    return '<div class="rec-card">' +
      '<div class="rec-top"><span class="rec-field">' + esc(r.field) + '</span><span class="rec-tag">' + esc(TYPES[r._type].short) + '형 추천</span></div>' +
      '<div class="rec-name">' + esc(r.name) + '</div>' +
      '<p class="rec-why">' + esc(r.why) + '</p></div>';
  }

  function schoolRecs(res) {
    return mergePick(SCHOOL_DATA.majors[res.top[0]], SCHOOL_DATA.majors[res.top[1]], res.top[0], res.top[1], 4);
  }
  function careerJobs(res) {
    return mergePick(CAREER_DATA.jobs[res.top[0]], CAREER_DATA.jobs[res.top[1]], res.top[0], res.top[1], 4);
  }

  function buildResultText(res) {
    var track = res.track;
    var t1 = res.top[0], t2 = res.top[1];
    var combo = COMBOS[res.comboKey];
    var lines = [];
    lines.push('[진로 나침반] ' + TRACK_TEXT[track].label + ' 트랙 · 3분 진로·적성 진단 결과 (' + fmtDate(res.ts) + ')');
    lines.push('');
    lines.push('■ RIASEC 유형 점수 (0~100)');
    TYPE_ORDER.forEach(function (t) {
      lines.push('- ' + TYPES[t].name + '(' + t + '): ' + res.pct[t]);
    });
    lines.push('');
    lines.push('■ 상위 2유형: ' + TYPES[t1].name + '(' + t1 + ') + ' + TYPES[t2].name + '(' + t2 + ') — ' + combo.title);
    lines.push(combo.desc);
    lines.push('강점 키워드: ' + TYPES[t1].strengths.concat(TYPES[t2].strengths).join(', '));
    if (track === 'school') {
      lines.push('');
      lines.push('■ 추천 계열·학과 4개');
      schoolRecs(res).forEach(function (r, i) {
        lines.push((i + 1) + '. ' + r.name + ' [' + r.field + '] — ' + r.why);
      });
      lines.push('');
      lines.push('■ 고교 선택과목 방향');
      [t1, t2].forEach(function (t) {
        var s = SCHOOL_DATA.subjects[t];
        lines.push('- ' + TYPES[t].name + ': ' + s.items.join(', ') + ' / ' + s.summary);
      });
      lines.push('');
      lines.push('■ 학년별 활동 로드맵 3단계 (' + TYPES[t1].name + ' 기준)');
      SCHOOL_DATA.roadmap[t1].forEach(function (st) {
        lines.push('[' + st.stage + '] ' + st.title);
        st.items.forEach(function (it) { lines.push('  - ' + it); });
      });
    } else {
      lines.push('');
      lines.push('■ 추천 직무 4개');
      careerJobs(res).forEach(function (r, i) {
        lines.push((i + 1) + '. ' + r.name + ' [' + r.field + '] — ' + r.why);
      });
      lines.push('');
      var prep = CAREER_DATA.prep[t1];
      lines.push('■ 핵심 준비 역량 (' + TYPES[t1].name + ' 기준)');
      prep.competencies.forEach(function (c) { lines.push('- ' + c); });
      lines.push('');
      lines.push('■ 자격·프로젝트 방향');
      lines.push('자격: ' + prep.certs.join(' / '));
      lines.push('프로젝트: ' + prep.projects.join(' / '));
      lines.push('');
      lines.push('■ 12주 실행 체크리스트');
      CAREER_DATA.plan12[t1].forEach(function (p, i) { lines.push((i + 1) + '주차 — ' + p); });
    }
    lines.push('');
    lines.push('※ 본 진단은 흥미·성향 탐색을 위한 참고용 자기이해 도구이며, 공식 심리검사나 전문 진로상담을 대체하지 않습니다.');
    return lines.join('\n');
  }

  function renderResult() {
    var track = state.track;
    var res = results[track];
    if (!res) { state.quiz.phase = 'intro'; renderQuiz(); return; }
    var t1 = res.top[0], t2 = res.top[1];
    var combo = COMBOS[res.comboKey];
    var html = '';

    html += '<div class="result-head">' +
      '<div><h3 class="result-title">진단 결과 — ' + esc(combo.title) + '</h3>' +
      '<p class="result-sub">' + esc(TRACK_TEXT[track].label) + ' 트랙 · ' + fmtDate(res.ts) + ' 진단 · 12문항 완료 · 결과는 이 브라우저에만 저장됩니다.</p></div>' +
      '<div class="combo-types" style="margin:0">' + typeChip(t1) + typeChip(t2) + '</div></div>';

    html += '<div class="chart-grid">' +
      '<div class="radar-wrap">' + radarSVG(res.pct) + '</div>' +
      '<div class="bar-list">' + TYPE_ORDER.map(function (tt) {
        var isTop = tt === t1;
        return '<div class="bar-row' + (isTop ? ' is-top' : '') + '">' +
          '<div class="bar-label">' + esc(TYPES[tt].name) + '<small>' + tt + ' 유형</small></div>' +
          '<div class="bar-track"><div class="bar-fill" style="width:' + res.pct[tt] + '%"></div></div>' +
          '<div class="bar-val">' + res.pct[tt] + '</div></div>';
      }).join('') + '</div></div>';

    html += '<div class="combo-card">' +
      '<div class="combo-label">상위 2유형 조합 맞춤 해석</div>' +
      '<div class="combo-title">' + esc(TYPES[t1].name) + ' (' + t1 + ') + ' + esc(TYPES[t2].name) + ' (' + t2 + ') — ' + esc(combo.title) + '</div>' +
      '<p class="combo-desc">' + esc(combo.desc) + '</p>' +
      '<div class="pill-list" style="margin-top:12px">' +
      TYPES[t1].strengths.concat(TYPES[t2].strengths).map(function (s) { return '<span class="pill">' + esc(s) + '</span>'; }).join('') +
      '</div></div>';

    if (track === 'school') {
      var recs = schoolRecs(res);
      html += '<div class="result-block"><h3 class="block-title">추천 계열·학과 4개</h3>' +
        '<p class="block-note">' + esc(TYPES[t1].name) + '·' + esc(TYPES[t2].name) + ' 상위 유형을 함께 반영했습니다. 최종 지원 전 학과별 모집요강·권장 과목은 직접 확인하세요.</p>' +
        '<div class="rec-grid">' + recs.map(recCard).join('') + '</div></div>';

      html += '<div class="result-block"><h3 class="block-title">고교 선택과목 방향</h3>' +
        '<p class="block-note">진로선택 과목 개설 여부는 학교마다 다릅니다. 지망 학과의 권장 과목을 최우선으로 확인하세요.</p>' +
        '<div class="two-col">' + [t1, t2].map(function (t) {
          var s = SCHOOL_DATA.subjects[t];
          return '<div class="info-box"><h4>' + esc(TYPES[t].name) + ' (' + t + ') 방향</h4>' +
            '<p class="summary">' + esc(s.summary) + '</p>' +
            '<div class="pill-list">' + s.items.map(function (it) { return '<span class="pill">' + esc(it) + '</span>'; }).join('') + '</div></div>';
        }).join('') + '</div></div>';

      html += '<div class="result-block"><h3 class="block-title">학년별 활동 로드맵 3단계</h3>' +
        '<p class="block-note">' + esc(TYPES[t1].name) + ' 1순위 기준입니다. 2순위 ' + esc(TYPES[t2].name) + '은 동아리·선택과목·활동 주제에서 함께 살리세요.</p>' +
        '<div class="roadmap">' + SCHOOL_DATA.roadmap[t1].map(function (st) {
          return '<div class="road-stage"><span class="stage-badge">' + esc(st.stage) + '</span>' +
            '<h4>' + esc(st.title) + '</h4><ul class="mini-list">' +
            st.items.map(function (it) { return '<li>' + esc(it) + '</li>'; }).join('') + '</ul></div>';
        }).join('') + '</div></div>';
    } else {
      var jobs = careerJobs(res);
      var prep = CAREER_DATA.prep[t1];
      html += '<div class="result-block"><h3 class="block-title">추천 직무 4개</h3>' +
        '<p class="block-note">' + esc(TYPES[t1].name) + '·' + esc(TYPES[t2].name) + ' 상위 유형을 함께 반영했습니다. 실제 채용 요건은 지원 기업 공고를 확인하세요.</p>' +
        '<div class="rec-grid">' + jobs.map(recCard).join('') + '</div></div>';

      html += '<div class="result-block"><h3 class="block-title">핵심 준비 역량 · 자격/프로젝트 방향</h3>' +
        '<p class="block-note">' + esc(TYPES[t1].name) + ' 기준입니다. 자격은 직무 필수 여부를 먼저 확인하고, 포트폴리오는 결과보다 과정을 남기세요.</p>' +
        '<div class="two-col">' +
        '<div class="info-box"><h4>핵심 준비 역량</h4><ul class="mini-list">' +
        prep.competencies.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul></div>' +
        '<div class="info-box"><h4>자격·프로젝트 방향</h4>' +
        '<p class="summary"><b>자격</b></p><ul class="mini-list">' +
        prep.certs.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>' +
        '<p class="summary" style="margin-top:12px"><b>프로젝트</b></p><ul class="mini-list">' +
        prep.projects.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul></div>' +
        '<div class="info-box wide"><h4>1·2순위 유형을 함께 쓰는 법</h4><ul class="mini-list">' +
        '<li><b>1순위 ' + esc(TYPES[t1].name) + '</b> — ' + esc(prep.tip) + '</li>' +
        '<li><b>2순위 ' + esc(TYPES[t2].name) + '</b> — ' + esc(CAREER_DATA.prep[t2].tip) + '</li>' +
        '</ul></div></div></div>';

      var plan = CAREER_DATA.plan12[t1];
      var done = res.planDone || [];
      html += '<div class="result-block"><h3 class="block-title">12주 실행 체크리스트</h3>' +
        '<p class="block-note">' + esc(TYPES[t1].name) + ' 기준 12주 플랜입니다. 체크 상태는 이 브라우저에만 저장됩니다.</p>' +
        '<div class="plan-list">' + plan.map(function (txt, i) {
          return '<label class="plan-item"><input type="checkbox" data-week="' + i + '"' + (done[i] ? ' checked' : '') + '>' +
            '<span class="box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M5 12l4.5 4.5L19 7" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' +
            '<span><span class="wk">' + (i + 1) + '주차</span><span class="pt">' + esc(txt) + '</span></span></label>';
        }).join('') + '</div></div>';
    }

    // 트랙 비교
    if (results.school && results.career) {
      html += '<div class="compare-card"><h4>트랙 비교 — 두 진단에서 공통으로 나온 성향</h4><div class="compare-grid">' +
        ['school', 'career'].map(function (tr) {
          var r = results[tr];
          var c = COMBOS[r.comboKey];
          return '<div class="compare-col"><div class="cc-track">' + esc(TRACK_TEXT[tr].label) + ' 트랙' + (tr === track ? ' · 지금 보는 중' : '') + '</div>' +
            '<div class="cc-combo">' + esc(TYPES[r.top[0]].name) + ' + ' + esc(TYPES[r.top[1]].name) + ' — ' + esc(c.title) + '</div>' +
            '<div class="cc-types">' + TYPES[r.top[0]].name + ' ' + r.pct[r.top[0]] + ' · ' + TYPES[r.top[1]].name + ' ' + r.pct[r.top[1]] + ' · ' + fmtDate(r.ts) + '</div></div>';
        }).join('') + '</div><p class="compare-note">두 트랙은 질문이 달라 점수를 직접 비교하기보다는, 양쪽에서 반복되는 상위 유형(성향의 일관성)을 참고하세요.</p></div>';
    }

    html += '<div class="result-actions">' +
      '<button type="button" class="btn btn-primary" id="btn-copy-result">결과 텍스트 복사</button>' +
      '<button type="button" class="btn btn-secondary" id="btn-retake">다시 진단하기</button>' +
      '<button type="button" class="btn btn-secondary" id="btn-compare">트랙 바꿔서 비교하기</button>' +
      '</div>';

    var body = $('#result-body');
    body.innerHTML = html;

    var copyBtn = $('#btn-copy-result');
    if (copyBtn) copyBtn.addEventListener('click', function () { copyText(buildResultText(results[state.track]), '진단 결과를 복사했습니다.'); });
    var retake = $('#btn-retake');
    if (retake) retake.addEventListener('click', startQuiz);
    var compare = $('#btn-compare');
    if (compare) compare.addEventListener('click', function () {
      var other = state.track === 'school' ? 'career' : 'school';
      setTrack(other, { scrollQuiz: true });
      startQuiz();
      toast(TRACK_TEXT[other].label + ' 트랙으로 이동했습니다. 12문항을 마치면 비교 카드가 표시됩니다.');
    });
    $$('#result-body .plan-item input').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var r = results[state.track];
        if (!r) return;
        if (!r.planDone || r.planDone.length !== 12) r.planDone = new Array(12).fill(false);
        r.planDone[Number(cb.getAttribute('data-week'))] = cb.checked;
        saveResults();
      });
    });
  }

  /* ---------- explore ---------- */
  function exploreHaystack(item) {
    var parts = [item.name, item.cat, item.tagline, item.summary, item.traits || '', item.fit || ''];
    if (item.tasks) parts = parts.concat(item.tasks);
    if (item.subjects) parts = parts.concat(item.subjects);
    if (item.careers) parts = parts.concat(item.careers);
    if (item.entry) parts.push(item.entry);
    if (item.portfolio) parts.push(item.portfolio);
    if (item.path) parts.push(item.path);
    if (item.tip) parts.push(item.tip);
    if (item.mistakes) parts = parts.concat(item.mistakes);
    parts.push(traitLabel(item.traits || item.fit || ''));
    return parts.join(' ').toLowerCase();
  }

  function renderExploreTrack() {
    var track = state.track;
    var data = getExplore(track);
    var st = state.explore[track];
    var cats = ['전체'];
    data.forEach(function (d) { if (cats.indexOf(d.cat) === -1) cats.push(d.cat); });
    if (cats.indexOf(st.cat) === -1) st.cat = '전체';
    var chips = $('#explore-chips');
    chips.innerHTML = cats.map(function (c) {
      return '<button type="button" class="filter-chip" data-cat="' + esc(c) + '" aria-pressed="' + (st.cat === c ? 'true' : 'false') + '">' + esc(c) + '</button>';
    }).join('');
    var input = $('#explore-search');
    input.value = st.query;
    applyExploreFilter();
  }

  function applyExploreFilter() {
    var track = state.track;
    var data = getExplore(track);
    var st = state.explore[track];
    var q = (st.query || '').trim().toLowerCase();
    var filtered = data.filter(function (item) {
      if (st.cat !== '전체' && item.cat !== st.cat) return false;
      if (!q) return true;
      return exploreHaystack(item).indexOf(q) !== -1;
    });
    var grid = $('#explore-grid');
    grid.innerHTML = filtered.map(function (item) {
      var fit = traitLabel(item.traits || item.fit);
      return '<button type="button" class="explore-card" data-id="' + esc(item.id) + '">' +
        '<span class="ec-top"><span class="ec-cat">' + esc(item.cat) + '</span><span class="ec-fit">성향 ' + esc(fit) + '</span></span>' +
        '<span class="ec-name">' + esc(item.name) + '</span>' +
        '<span class="ec-tag">' + esc(item.tagline) + '</span>' +
        '<span class="ec-more">자세히 보기 →</span></button>';
    }).join('');
    var empty = $('#explore-empty');
    empty.hidden = filtered.length !== 0;
    grid.hidden = filtered.length === 0;
    var total = data.length;
    var countEl = $('#explore-count');
    countEl.innerHTML = (q ? '“' + esc(st.query.trim()) + '” 검색 결과 ' : '') + '<b>' + filtered.length + '</b>개 표시 · 전체 ' + total + '개' + (st.cat !== '전체' ? ' · 계열: ' + esc(st.cat) : '');
  }

  function openModal(id) {
    var data = getExplore(state.track);
    var item = null;
    for (var i = 0; i < data.length; i++) { if (data[i].id === id) { item = data[i]; break; } }
    if (!item) return;
    var dialog = $('#detail-modal');
    var isSchool = state.track === 'school';
    $('#modal-cat').textContent = item.cat;
    $('#modal-title').textContent = item.name;
    $('#modal-tag').textContent = item.tagline;
    var body = '';
    body += '<p class="modal-summary">' + esc(item.summary) + '</p>';
    var fitCodes = String(item.traits || item.fit || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    var fitHtml = '<div class="modal-fit">' + fitCodes.map(function (c) { return typeChip(c); }).join('') + '</div>';

    if (isSchool) {
      body += '<section class="modal-section"><h4>하는 일</h4><ul class="modal-list">' + item.tasks.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></section>';
      body += '<section class="modal-section"><h4>어울리는 성향</h4><p>' + esc(fitCodes.map(function (c) { return TYPES[c].name + '(' + c + ')'; }).join(' · ')) + '</p>' + fitHtml + '</section>';
      body += '<section class="modal-section"><h4>추천 선택과목</h4><div class="pill-list">' + item.subjects.map(function (s) { return '<span class="pill">' + esc(s) + '</span>'; }).join('') + '</div></section>';
      body += '<section class="modal-section"><h4>관련 직업</h4><div class="pill-list">' + item.careers.map(function (c) { return '<span class="pill">' + esc(c) + '</span>'; }).join('') + '</div></section>';
      body += '<section class="modal-section"><h4>준비 팁</h4><p>' + esc(item.tip) + '</p></section>';
    } else {
      body += '<section class="modal-section"><h4>핵심 업무</h4><ul class="modal-list">' + item.tasks.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></section>';
      body += '<section class="modal-section"><h4>적합 성향</h4><p>' + esc(fitCodes.map(function (c) { return TYPES[c].name + '(' + c + ')'; }).join(' · ')) + '</p>' + fitHtml + '</section>';
      body += '<section class="modal-section"><h4>진입 스펙 · 자격</h4><p>' + esc(item.entry) + '</p></section>';
      body += '<section class="modal-section"><h4>포트폴리오 팁</h4><p>' + esc(item.portfolio) + '</p></section>';
      body += '<section class="modal-section"><h4>신입이 자주 하는 실수</h4><ul class="modal-list">' + item.mistakes.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul></section>';
      body += '<section class="modal-section"><h4>진입 경로 메모</h4><p>' + esc(item.path) + '</p></section>';
    }
    $('#modal-body').innerHTML = body;
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  }

  function closeModal() {
    var dialog = $('#detail-modal');
    if (typeof dialog.close === 'function' && dialog.open) dialog.close();
    else dialog.removeAttribute('open');
  }

  /* ---------- qna ---------- */
  function renderQna() {
    var data = getQna(state.track);
    var list = $('#qna-list');
    list.innerHTML = data.map(function (item, i) {
      var pid = 'qna-panel-' + i;
      return '<div class="qna-item" data-qna="' + i + '">' +
        '<button type="button" class="qna-q" aria-expanded="false" aria-controls="' + pid + '" id="qna-btn-' + i + '">' +
        '<span><span class="qmark" aria-hidden="true">Q.</span>' + esc(item.q) + '</span>' +
        '<span class="qna-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 5v14M5 12h14" stroke-linecap="round"/></svg></span></button>' +
        '<div class="qna-a" id="' + pid + '" role="region" aria-labelledby="qna-btn-' + i + '" hidden><p>' + esc(item.a) + '</p></div></div>';
    }).join('');
  }

  /* ---------- report form ---------- */
  function populateSchoolTypes(track, keepValue) {
    var sel = $('#r-schooltype');
    var label = $('#r-schooltype-label');
    if (!sel) return;
    label.innerHTML = (track === 'school' ? '학교 유형 (중·고등)' : '소속 유형 (대학·취준)') + '<span class="req">*</span>';
    sel.innerHTML = '<option value="">선택하세요</option>' + SCHOOL_TYPES[track].map(function (o) {
      return '<option value="' + esc(o) + '">' + esc(o) + '</option>';
    }).join('');
    if (keepValue && SCHOOL_TYPES[track].indexOf(keepValue) !== -1) sel.value = keepValue;
  }

  function syncReportTrack() {
    var radios = $$('input[name="r-track"]');
    radios.forEach(function (r) { r.checked = r.value === state.track; });
    populateSchoolTypes(state.track, '');
  }

  function currentFormTrack() {
    var checked = $('input[name="r-track"]:checked');
    return checked ? checked.value : state.track;
  }

  function clearApplyErrors() {
    $$('#apply-form .field').forEach(function (f) { f.classList.remove('invalid'); });
    $$('#apply-form .field-error').forEach(function (e) { e.textContent = ''; });
    var cw = $('#consent-required-wrap');
    if (cw) cw.classList.remove('invalid');
  }

  function setApplyError(fieldId, errId, msg) {
    var f = document.getElementById(fieldId);
    if (f) f.classList.add('invalid');
    var e = document.getElementById(errId);
    if (e) e.textContent = msg;
  }

  function validateApply() {
    clearApplyErrors();
    var firstBad = null;
    function fail(fieldId, errId, msg, focusEl) {
      setApplyError(fieldId, errId, msg);
      if (!firstBad) firstBad = focusEl || document.getElementById(fieldId);
    }
    var email = $('#r-email').value.trim();
    if (!email) fail('field-email', 'err-r-email', '회신 이메일을 입력해 주세요.', $('#r-email'));
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail('field-email', 'err-r-email', '이메일 형식을 확인해 주세요. 예: name@example.com', $('#r-email'));

    if (!$('#r-region').value) fail('field-region', 'err-r-region', '권역을 선택해 주세요.', $('#r-region'));
    if (!$('#r-schooltype').value) fail('field-schooltype', 'err-r-schooltype', '학교/소속 유형을 선택해 주세요.', $('#r-schooltype'));

    [['r-likes', 'field-likes', 'err-r-likes', '좋아하는 것 / 취향을 입력해 주세요.'],
     ['r-strengths', 'field-strengths', 'err-r-strengths', '잘하는 것 / 강점을 입력해 주세요.'],
     ['r-weakness', 'field-weakness', 'err-r-weakness', '스스로 느끼는 약점이나 막히는 부분을 입력해 주세요.'],
     ['r-concern', 'field-concern', 'err-r-concern', '현재 가장 큰 고민을 입력해 주세요.']
    ].forEach(function (row) {
      var el = document.getElementById(row[0]);
      if (!el.value.trim()) fail(row[1], row[2], row[3], el);
    });

    if (!$('#r-consent').checked) {
      var cw = $('#consent-required-wrap');
      if (cw) cw.classList.add('invalid');
      var ce = $('#err-r-consent');
      if (ce) ce.textContent = '만 14세 이상 확인 및 발송 후 즉시 파기 원칙에 동의해 주세요. (만 14세 미만은 신청할 수 없습니다)';
      if (!firstBad) firstBad = $('#r-consent');
    }

    if (firstBad) {
      if (firstBad.focus) firstBad.focus({ preventScroll: false });
      if (firstBad.scrollIntoView) firstBad.scrollIntoView({ block: 'center', behavior: 'smooth' });
      return false;
    }
    return true;
  }

  function collectApply() {
    var track = currentFormTrack();
    return {
      track: track,
      trackLabel: track === 'school' ? '중·고등학생' : '대학생·취준생',
      nickname: $('#r-nickname').value.trim(),
      email: $('#r-email').value.trim(),
      region: $('#r-region').value,
      schooltype: $('#r-schooltype').value,
      likes: $('#r-likes').value.trim(),
      strengths: $('#r-strengths').value.trim(),
      dislikes: $('#r-dislikes').value.trim(),
      weakness: $('#r-weakness').value.trim(),
      concern: $('#r-concern').value.trim(),
      grades: $('#r-grades').value.trim(),
      consent: $('#r-consent').checked,
      stats: $('#r-stats').checked
    };
  }

  function applySummaryRows(d) {
    return [
      ['트랙', d.trackLabel],
      ['닉네임', d.nickname || '미입력 (실명 불필요)'],
      ['회신 이메일', d.email],
      ['권역', d.region],
      ['학교/소속 유형', d.schooltype],
      ['좋아하는 것 / 취향', d.likes],
      ['잘하는 것 / 강점', d.strengths],
      ['싫어하는 것 / 피하고 싶은 것', d.dislikes || '미입력'],
      ['약점·막히는 부분', d.weakness],
      ['현재 가장 큰 고민', d.concern],
      ['성적 요약 메모', d.grades || '미입력 — 성적표 첨부 예정'],
      ['통계 활용 동의', d.stats ? '동의 (Y)' : '미동의 (N)']
    ];
  }

  function buildApplyText(d) {
    var lines = [];
    lines.push('[진로 나침반] 1만 원 정밀 진로 리포트 신청서');
    lines.push('* 이 메일에 성적표 사진/PDF를 첨부해 보내 주세요. 이름·학번·학교명·증명사진은 가려도 됩니다.');
    lines.push('');
    applySummaryRows(d).forEach(function (row) { lines.push('[' + row[0] + '] ' + row[1]); });
    lines.push('');
    lines.push('[만 14세 이상·발송 후 즉시 파기 원칙 확인] Y');
    lines.push('[통계 활용 동의: ' + (d.stats ? 'Y' : 'N') + ']');
    lines.push('');
    lines.push('※ 확인 후 ₩10,000 결제/입금 안내를 회신해 드립니다. 회신 이메일과 원본 성적표는 리포트 발송 완료 후 즉시 영구 파기됩니다.');
    return lines.join('\n');
  }

  function buildMailtoHref(d) {
    var subject = '[진로 나침반] 1만 원 정밀 리포트 신청 (' + d.trackLabel + (d.nickname ? ' · ' + d.nickname : '') + ')';
    var lines = [];
    lines.push('안녕하세요. 진로 나침반 1만 원 정밀 리포트를 신청합니다.');
    lines.push('성적표 사진/PDF를 이 메일에 첨부했습니다. (이름·학번·학교명·증명사진은 가려도 됩니다)');
    lines.push('');
    applySummaryRows(d).forEach(function (row) { lines.push('[' + row[0] + '] ' + row[1]); });
    lines.push('');
    lines.push('[만 14세 이상·발송 후 즉시 파기 원칙 확인] Y');
    lines.push('[통계 활용 동의: ' + (d.stats ? 'Y' : 'N') + ']');
    lines.push('');
    lines.push('확인 후 ₩10,000 결제/입금 안내를 회신해 주세요.');
    return 'mailto:' + REPORT_EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
  }

  function showApplyDone(d) {
    var rows = applySummaryRows(d);
    $('#done-summary').innerHTML = rows.map(function (row) {
      return '<div class="summary-row"><div class="sk">' + esc(row[0]) + '</div><div class="sv">' + esc(row[1]) + '</div></div>';
    }).join('');
    var link = $('#mailto-link');
    link.setAttribute('href', buildMailtoHref(d));
    var done = $('#app-done');
    done.hidden = false;
    done.scrollIntoView({ behavior: 'smooth', block: 'center' });
    var copyBtn = $('#btn-copy-apply');
    copyBtn.onclick = function () { copyText(buildApplyText(d), '신청서 내용을 복사했습니다. 메일 본문에 붙여넣으세요.'); };
  }

  /* ---------- events ---------- */
  function bindEvents() {
    $$('.tw-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var tr = btn.getAttribute('data-track');
        if (tr === state.track) return;
        setTrack(tr);
        toast(TRACK_TEXT[tr].label + ' 트랙으로 바뀌었습니다.');
      });
    });

    $('#quiz-start').addEventListener('click', startQuiz);
    var savedEntries = [$('#quiz-view-saved'), $('#saved-banner-btn')];
    savedEntries.forEach(function (b) {
      if (!b) return;
      b.addEventListener('click', function () {
        if (!results[state.track]) return;
        clearTimeout(advanceTimer);
        state.quiz.phase = 'result';
        renderQuiz();
      });
    });

    $('#likert').addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.likert-btn') : null;
      if (!btn) return;
      selectOption(Number(btn.getAttribute('data-value')));
    });
    $('#quiz-prev').addEventListener('click', goPrev);
    $('#quiz-next').addEventListener('click', goNext);

    $('#explore-chips').addEventListener('click', function (e) {
      var chip = e.target.closest ? e.target.closest('.filter-chip') : null;
      if (!chip) return;
      state.explore[state.track].cat = chip.getAttribute('data-cat');
      $$('#explore-chips .filter-chip').forEach(function (c) {
        c.setAttribute('aria-pressed', c === chip ? 'true' : 'false');
      });
      applyExploreFilter();
    });
    $('#explore-search').addEventListener('input', function (e) {
      state.explore[state.track].query = e.target.value;
      applyExploreFilter();
    });
    $('#explore-grid').addEventListener('click', function (e) {
      var card = e.target.closest ? e.target.closest('.explore-card') : null;
      if (!card) return;
      openModal(card.getAttribute('data-id'));
    });

    $('#modal-close').addEventListener('click', closeModal);
    var dialog = $('#detail-modal');
    dialog.addEventListener('click', function (e) { if (e.target === dialog) closeModal(); });
    dialog.addEventListener('cancel', function () { /* native close */ });

    $('#qna-list').addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.qna-q') : null;
      if (!btn) return;
      var item = btn.closest('.qna-item');
      var panel = btn.nextElementSibling;
      var willOpen = btn.getAttribute('aria-expanded') !== 'true';
      $$('#qna-list .qna-item').forEach(function (it) {
        var b = $('.qna-q', it);
        var p = $('.qna-a', it);
        b.setAttribute('aria-expanded', 'false');
        p.hidden = true;
        it.classList.remove('open');
      });
      if (willOpen) {
        btn.setAttribute('aria-expanded', 'true');
        panel.hidden = false;
        item.classList.add('open');
      }
    });

    // report form
    $$('input[name="r-track"]').forEach(function (r) {
      r.addEventListener('change', function () {
        populateSchoolTypes(r.value, '');
        var done = $('#app-done');
        if (done) done.hidden = true;
      });
    });
    $('#apply-form').addEventListener('input', function () {
      var done = $('#app-done');
      if (done && !done.hidden) done.hidden = true;
    });
    $('#apply-form').addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validateApply()) {
        var done = $('#app-done');
        if (done) done.hidden = true;
        return;
      }
      var d = collectApply();
      state.apply = d;
      showApplyDone(d);
    });
  }

  /* ---------- init ---------- */
  function init() {
    results = loadResults();
    var savedTrack = storeGet(STORAGE.track);
    state.track = savedTrack === 'career' ? 'career' : 'school';
    renderTypeChips();
    bindEvents();
    populateSchoolTypes(state.track, '');
    $$('input[name="r-track"]').forEach(function (r) { r.checked = r.value === state.track; });
    applyTrackTexts();
    $$('.tw-btn').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-track') === state.track ? 'true' : 'false');
    });
    renderQuiz();
    renderExploreTrack();
    renderQna();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
