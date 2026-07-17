/**
 * AppState — central runtime state.
 * PROJECT_DATA and STUDENT_DATA must be loaded before this script.
 */
var AppState = (function() {
  'use strict';

  function loadJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function saveJSON(key, obj) {
    try {
      localStorage.setItem(key, JSON.stringify(obj));
    } catch (e) {
      console.warn('localStorage write failed for', key, e);
    }
  }

  var today = new Date().toISOString().slice(0, 10);

  function freshDaily(date) {
    return {
      date: date,
      focus: [],
      review: { done: '', stuck: '', learned: '' },
      todos: [
        { text: '扫描项目更新', important: false, recurring: true, done: false, atMention: 'MyPlatform' }
      ],
      captures: [],
      todayDone: {}
    };
  }

  var storedDaily = loadJSON('wzc_daily', freshDaily(today));
  if (storedDaily.date !== today) {
    // Archive yesterday's review per-root
    var archive = loadJSON('wzc_archive', []);
    var rootNSP = (typeof PROJECT_DATA !== 'undefined' && PROJECT_DATA.rootNSP) ? PROJECT_DATA.rootNSP : {};
    for (var rootId in rootNSP) {
      var r = rootNSP[rootId];
      if (r.progress) {
        archive.unshift({
          date: storedDaily.date,
          root: rootId,
          label: r.label,
          done: r.progress || '',
          stuck: r.blocked ? (r.label + ' 阻塞') : ''
        });
      }
    }
    // Archive completed todos
    var doneTodos = (storedDaily.todos || []).filter(function(t) { return t.done; });
    for (var di = 0; di < doneTodos.length; di++) {
      archive.unshift({
        date: storedDaily.date,
        root: 'todos',
        label: '待办',
        done: '- **' + doneTodos[di].text + '**（' + storedDaily.date + '）：已完成',
        stuck: ''
      });
    }
    if (archive.length > 60) archive.length = 60;
    saveJSON('wzc_archive', archive);
    storedDaily = freshDaily(today);
  }

  var state = {
    projects: (typeof PROJECT_DATA !== 'undefined' ? PROJECT_DATA.projects : []),
    meta: (typeof PROJECT_DATA !== 'undefined' ? PROJECT_DATA : {}),
    studentAlerts: (typeof STUDENT_DATA !== 'undefined' ? STUDENT_DATA.alerts : []),

    daily: storedDaily,

    accumulation: loadJSON('wzc_accumulation', loadJSON('wzc_accumulation_v3', loadJSON('wzc_accumulation_v2', []))),
    knowledgeEntries: loadJSON('wzc_knowledge', []),

    ui: {
      activePanel: null,
      expandedDormant: { research: false, engineering: false }
    }
  };

  function saveDaily() {
    saveJSON('wzc_daily', state.daily);
  }

  function saveAccumulation() {
    saveJSON('wzc_accumulation', state.accumulation);
  }

  function saveKnowledge() {
    saveJSON('wzc_knowledge', state.knowledgeEntries);
  }

  function addTodo(text, important) {
    state.daily.todos.push({
      text: text,
      important: !!important,
      recurring: false,
      done: false,
      atMention: null
    });
    saveDaily();
  }

  function toggleTodoDone(index) {
    if (state.daily.todos[index]) {
      state.daily.todos[index].done = !state.daily.todos[index].done;
      saveDaily();
    }
  }

  function toggleTodayDone(title) {
    if (!state.daily.todayDone) state.daily.todayDone = {};
    if (state.daily.todayDone[title]) {
      delete state.daily.todayDone[title];
    } else {
      state.daily.todayDone[title] = true;
    }
    saveDaily();
  }

  function addToTomorrow(text) {
    var plan = loadJSON('wzc_tomorrow_plan', []);
    var tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    var d = tomorrow.toISOString().slice(0, 10);
    // Dedup
    for (var i = 0; i < plan.length; i++) {
      if (plan[i].text === text && plan[i].date === d) return;
    }
    plan.push({ text: text, date: d });
    saveJSON('wzc_tomorrow_plan', plan);
  }

  function getTodayPlan() {
    var plan = loadJSON('wzc_tomorrow_plan', []);
    var today = new Date().toISOString().slice(0, 10);
    return plan.filter(function(p) { return p.date === today; });
  }

  function addCapture(text) {
    state.daily.captures.push({
      text: text,
      timestamp: new Date().toISOString()
    });
    saveDaily();
  }

  function setFocus(projectIds) {
    state.daily.focus = projectIds;
    saveDaily();
  }

  function setReview(done, stuck, learned) {
    state.daily.review = { done: done, stuck: stuck, learned: learned };
    saveDaily();
  }

  function snapshotProjects() {
    var snap = {};
    for (var i = 0; i < state.projects.length; i++) {
      var p = state.projects[i];
      snap[p.id] = {
        name: p.name,
        type: p.type,
        status: p.status || 'active',
        stage: p.stage || '',
        blocked: !!p.blocked,
        lastActive: p.lastActive || ''
      };
    }
    return snap;
  }

  function generateReview() {
    var reviewLines = [];
    var todayLines = [];
    var y = new Date();
    var todayStr = y.getFullYear() + '-' + String(y.getMonth()+1).padStart(2,'0') + '-' + String(y.getDate()).padStart(2,'0');
    y.setDate(y.getDate() - 1);
    var yesterday = y.getFullYear() + '-' + String(y.getMonth()+1).padStart(2,'0') + '-' + String(y.getDate()).padStart(2,'0');
    var rootNSP = (state.meta && state.meta.rootNSP) ? state.meta.rootNSP : {};
    for (var rootId in rootNSP) {
      var r = rootNSP[rootId];
      if (!r.progress) continue;
      var rawLines = r.progress.split('\n');
      var isEng = r.label && r.label.indexOf('工程') >= 0;
      for (var li = 0; li < rawLines.length; li++) {
        var raw = rawLines[li].replace(/^[-–—*•\s]+/, '').trim();
        if (!raw) continue;
        if (isEng && raw.indexOf('**') < 0) continue;
        var hasToday = raw.indexOf(todayStr) >= 0;
        var hasYesterday = raw.indexOf(yesterday) >= 0;
        if (!hasToday && !hasYesterday) continue; // only show dated entries
        raw = raw.replace(/[（(]\d{4}-\d{2}-\d{2}[）)]/, '').trim();
        var ci = raw.search(/[：:]/);
        var rt = ci >= 0 ? raw.slice(0, ci).replace(/\*\*/g, '').trim() : raw.replace(/\*\*/g, '').trim();
        var rd = ci >= 0 ? raw.slice(ci + 1).trim() : '';
        if (!rt) continue;
        var item = { title: rt, detail: rd, label: r.label, key: rt + '：' + rd };
        if (hasToday) { todayLines.push(item); }
        else { reviewLines.push(item); }
      }
    }
    // Also include completed todos from archive (yesterday)
    var todoArchive = loadJSON('wzc_archive', []);
    for (var ti = 0; ti < todoArchive.length; ti++) {
      var ta = todoArchive[ti];
      if (ta.root === 'todos' && ta.date === yesterday) {
        var td = ta.done || '';
        td = td.replace(/^[-–—*•\s]+/, '').replace(/\*\*/g, '').replace(/[（(]\d{4}-\d{2}-\d{2}[）)]/, '').trim();
        var ci2 = td.search(/[：:]/);
        var tt = ci2 >= 0 ? td.slice(0, ci2).trim() : td;
        var tb = ci2 >= 0 ? td.slice(ci2 + 1).trim() : '';
        if (tt && !reviewLines.some(function(rl) { return rl.title === tt && rl.detail === tb; })) reviewLines.push({ title: tt, detail: tb, label: '待办' });
      }
    }

    // Merge yesterday's →明日 items into todayLines
    var planItems = getTodayPlan();
    for (var pj = 0; pj < planItems.length; pj++) {
      todayLines.push({ title: '📋', detail: planItems[pj].text, label: '计划', key: 'plan_' + pj });
    }

    state.daily.reviewLines = reviewLines;
    state.daily.todayLines = todayLines;
  }

  function markReviewEdited() {
    saveJSON('wzc_review_edited', true);
  }

  function getRecentReviews(n, rootId) {
    n = n || 15;
    var results = [];
    var todayStr = new Date().toISOString().slice(0, 10);
    var r = (state.meta && state.meta.rootNSP) ? state.meta.rootNSP[rootId] : null;
    if (r && r.progress) {
      var lines = r.progress.split('\n');
      var isEng = r.label && r.label.indexOf('工程') >= 0;
      for (var i = 0; i < lines.length; i++) {
        var line = lines[i].replace(/^[-–—*•\s]+/, '').trim();
        if (!line) continue;
        if (isEng && line.indexOf('**') < 0) continue;
        var dm = line.match(/[（(](\d{4}-\d{2}-\d{2})[）)]/);
        var entryDate = dm ? dm[1] : todayStr;
        var entryDay = new Date(entryDate);
        var cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - n);
        if (entryDay < cutoff) continue;
        results.push({
          date: entryDate,
          root: rootId,
          label: r.label,
          done: line,
          stuck: ''
        });
      }
    }
    return results;
  }

  // WZC: aggregate reviews by project type tag ([学习] / [研究])
  function getRecentReviewsByType(n, ptype) {
    n = n || 15;
    var tag = ptype === 'learning' ? '[学习]' : '[研究]';
    var results = [];
    var todayStr = new Date().toISOString().slice(0, 10);
    var rootNSP = state.meta.rootNSP || {};
    for (var rid in rootNSP) {
      var r = rootNSP[rid];
      if (!r.progress) continue;
      var lines = r.progress.split('\n');
      for (var i = 0; i < lines.length; i++) {
        var raw = lines[i].replace(/^[-–—*•\s]+/, '').trim();
        if (!raw) continue;
        // Filter by type tag
        if (raw.indexOf(tag) !== 0) continue;
        // Strip tag for display
        var clean = raw.slice(tag.length).trim();
        var dm = clean.match(/[（(](\d{4}-\d{2}-\d{2})[）)]/);
        var entryDate = dm ? dm[1] : todayStr;
        var entryDay = new Date(entryDate);
        var cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - n);
        if (entryDay < cutoff) continue;
        results.push({
          date: entryDate,
          root: rid,
          label: (ptype === 'learning' ? '学习' : '研究'),
          done: clean,
          stuck: ''
        });
      }
    }
    results.sort(function(a, b) { return b.date.localeCompare(a.date); });
    return results;
  }

  function isReviewPromoted(title, detail) {
    var dataText = title + ' | ' + (detail || title);
    for (var ai = 0; ai < state.accumulation.length; ai++) {
      if (state.accumulation[ai].name === dataText) return true;
    }
    return false;
  }

  function unpromoteReview(dataText) {
    state.accumulation = state.accumulation.filter(function(a) { return a.name !== dataText; });
    saveAccumulation();
  }

  function promoteReview(dateStr, text) {
    var clean = (text || '').replace(/\*\*/g, '').trim();
    // Split: project | detail
    var pipe = clean.indexOf(' | ');
    var project = pipe > 0 ? clean.slice(0, pipe).trim() : '';
    var detail = pipe > 0 ? clean.slice(pipe + 3).trim() : clean;
    // Dedup by full text
    for (var ai = 0; ai < state.accumulation.length; ai++) {
      if (state.accumulation[ai].name === clean) {
        state.accumulation[ai].date = dateStr;
        saveAccumulation();
        return;
      }
    }
    state.accumulation.unshift({
      date: dateStr,
      name: clean,
      project: project,
      detail: detail
    });
    saveAccumulation();
  }

  function promoteToAccumulation(projectId) {
    var proj = findProject(projectId);
    if (!proj) return;
    var d = new Date().toISOString().slice(0, 10);
    // Dedup
    for (var ai = 0; ai < state.accumulation.length; ai++) {
      if (state.accumulation[ai].projectId === proj.id &&
          state.accumulation[ai].date === d) {
        return;
      }
    }
    state.accumulation.unshift({
      date: d,
      projectId: proj.id,
      name: proj.name,
      stage: proj.stage || '',
      driver: proj.nextSteps || ''
    });
    saveAccumulation();
  }

  function _recentDateSet(days) {
    var set = {};
    for (var d = 0; d < days; d++) {
      var dd = new Date(); dd.setDate(dd.getDate() - d);
      set[dd.getFullYear() + '-' + String(dd.getMonth()+1).padStart(2,'0') + '-' + String(dd.getDate()).padStart(2,'0')] = true;
    }
    return set;
  }

  function _countPushed(rootNSP, recentDates) {
    var count = 0, details = [];
    for (var rid in rootNSP) {
      var r = rootNSP[rid];
      if (!r.progress) continue;
      var lines = r.progress.split('\n');
      for (var li = 0; li < lines.length; li++) {
        var raw = lines[li].replace(/^[-–—*•\s]+/, '').trim();
        if (!raw) continue;
        for (var dk in recentDates) {
          if (raw.indexOf(dk) >= 0) {
            count++;
            var nameEnd = raw.indexOf(dk);
            var pname = nameEnd > 0 ? raw.slice(0, nameEnd).replace(/\*\*/g, '').replace(/[（(]\s*$/, '').trim() : raw.slice(0, 30);
            if (pname.length > 40) pname = pname.slice(0, 38) + '...';
            details.push(pname);
            break;
          }
        }
      }
    }
    return { count: count, details: details };
  }

  function _countDone(recentDates) {
    var archive = loadJSON('wzc_archive', []);
    var count = 0, details = [];
    for (var i = 0; i < archive.length; i++) {
      if (archive[i].root === 'todos' && recentDates[archive[i].date]) {
        count++;
        var td = (archive[i].done || '').replace(/\*\*/g, '').replace(/^[-–—*•\s]+/, '').trim();
        if (td.length > 30) td = td.slice(0, 28) + '...';
        details.push(td);
      }
    }
    return { count: count, details: details };
  }

  function _countSaved(recentDates) {
    var count = 0, details = [];
    for (var i = 0; i < state.accumulation.length; i++) {
      if (recentDates[state.accumulation[i].date]) {
        count++;
        var sn = state.accumulation[i].name || state.accumulation[i].detail || '';
        sn = sn.replace(/\*\*/g, '').trim();
        if (sn.length > 40) sn = sn.slice(0, 38) + '...';
        details.push(sn);
      }
    }
    return { count: count, details: details };
  }

  function _countPapers() {
    var papers = 0, papersDetails = [], accepted = 0, acceptedDetails = [], rejected = 0, rejectedDetails = [];
    var cutoff = new Date(); cutoff.setDate(cutoff.getDate() - 3);
    var cutoffStr = cutoff.toISOString().slice(0, 10);
    var alerts = state.studentAlerts || [];
    for (var i = 0; i < alerts.length; i++) {
      var a = alerts[i];
      if (a.paperActive && a.paperActive >= cutoffStr) {
        papers++;
        papersDetails.push((a.student || '') + ': ' + (a.paper || '').slice(0, 30));
      }
      if (a.statusType === 'accepted') {
        accepted++;
        acceptedDetails.push((a.student || '') + ': ' + (a.paper || '').slice(0, 30));
      }
      if (a.statusType === 'rejected') {
        rejected++;
        rejectedDetails.push((a.student || '') + ': ' + (a.paper || '').slice(0, 30));
      }
    }
    return { papers: papers, papersDetails: papersDetails, accepted: accepted, acceptedDetails: acceptedDetails, rejected: rejected, rejectedDetails: rejectedDetails };
  }

  function _countNewProjects(recentDates) {
    var count = 0, details = [];
    for (var i = 0; i < state.projects.length; i++) {
      var pid = state.projects[i].id || '';
      var dm = pid.match(/(\d{4})(\d{2})(\d{2})/);
      if (dm && recentDates[dm[1] + '-' + dm[2] + '-' + dm[3]]) {
        count++;
        var nd = state.projects[i].name || pid;
        if (nd.length > 35) nd = nd.slice(0, 33) + '...';
        details.push(nd);
      }
    }
    return { count: count, details: details };
  }

  function _countHE(rootNSP, recentDates) {
    var count = 0, details = [];
    for (var rid in rootNSP) {
      var r = rootNSP[rid];
      if (!r.progress) continue;
      var lines = r.progress.split('\n');
      for (var i = 0; i < lines.length; i++) {
        var raw = lines[i];
        if (raw.indexOf('[HE]') < 0) continue;
        for (var dk in recentDates) {
          if (raw.indexOf(dk) >= 0) {
            count++;
            var hn = raw.replace(/^[-–—*•\s]+/, '').replace(/\[HE\]/g, '').replace(/\*\*/g, '').trim();
            if (hn.length > 45) hn = hn.slice(0, 43) + '...';
            details.push(hn);
            break;
          }
        }
      }
    }
    return { count: count, details: details };
  }

  function _buildStickySummary(pushed, done, saved, newProjects, heCount, accepted, rejected) {
    var parts = [];
    if (pushed >= 3) parts.push('近3天火力全开，啃了 ' + pushed + ' 本书');
    else if (pushed >= 1) parts.push('近3天啃书中，推进 ' + pushed + ' 项');
    if (newProjects >= 1) parts.push('新开辟 ' + newProjects + ' 个方向');
    if (done >= 2) parts.push('清掉 ' + done + ' 项待办');
    else if (done === 1) parts.push('划掉 1 项待办');
    var totalAccum = heCount + saved;
    if (totalAccum >= 1) parts.push('积累 ' + totalAccum + ' 条');
    // WZC: paper stats not applicable for student
    if (parts.length === 0) return '最近像是按了暂停键。今天加倍。';
    var summary = parts.join('，') + '。';
    var total = pushed + done + saved + newProjects;
    if (total >= 6) summary += ' 不算白过。';
    else if (total >= 2) summary += ' 在轨道上。';
    return summary;
  }

  function getStickyStats() {
    var today = new Date();
    var todayStr = today.getFullYear() + '-' + String(today.getMonth()+1).padStart(2,'0') + '-' + String(today.getDate()).padStart(2,'0');
    var recentDates = _recentDateSet(3);
    var rootNSP = (state.meta && state.meta.rootNSP) ? state.meta.rootNSP : {};

    var pushed = _countPushed(rootNSP, recentDates);
    var done = _countDone(recentDates);
    var saved = _countSaved(recentDates);
    var papers = _countPapers();
    var newProjects = _countNewProjects(recentDates);
    var he = _countHE(rootNSP, recentDates);

    var summary = _buildStickySummary(pushed.count, done.count, saved.count, newProjects.count, he.count, papers.accepted, papers.rejected);

    // WZC: split project counts by type for student-relevant metrics
    var learningProjects = (state.projects || []).filter(function(p) { return p.type === 'learning'; });
    var studyProjects = (state.projects || []).filter(function(p) { return p.type === 'study'; });
    var learningCount = learningProjects.length;
    var studyCount = studyProjects.length;
    var learningDetails = learningProjects.map(function(p) { return p.name; });
    var studyDetails = studyProjects.map(function(p) { return p.name; });

    return {
      pushed: pushed.count, done: done.count, saved: saved.count,
      accepted: papers.accepted, rejected: papers.rejected,
      papers: papers.papers, newProjects: newProjects.count, heCount: he.count,
      learningCount: learningCount, studyCount: studyCount,
      learningDetails: learningDetails, studyDetails: studyDetails,
      summary: summary, date: todayStr,
      pushedDetails: pushed.details, doneDetails: done.details,
      savedDetails: he.details.concat(saved.details),
      acceptedDetails: papers.acceptedDetails, rejectedDetails: papers.rejectedDetails,
      papersDetails: papers.papersDetails, newDetails: newProjects.details, heDetails: he.details
    };
  }

  function togglePanel(panelName) {
    state.ui.activePanel = (state.ui.activePanel === panelName) ? null : panelName;
  }

  function findProject(id) {
    for (var i = 0; i < state.projects.length; i++) {
      if (state.projects[i].id === id) return state.projects[i];
    }
    return null;
  }

  function filterProjects(type) {
    return state.projects.filter(function(p) {
      return p.type === type;
    });
  }

  return {
    state: state,
    saveDaily: saveDaily,
    saveAccumulation: saveAccumulation,
    saveKnowledge: saveKnowledge,
    addTodo: addTodo,
    toggleTodoDone: toggleTodoDone,
    toggleTodayDone: toggleTodayDone,
    addToTomorrow: addToTomorrow,
    getTodayPlan: getTodayPlan,
    addCapture: addCapture,
    setFocus: setFocus,
    setReview: setReview,
    markReviewEdited: markReviewEdited,
    getRecentReviews: getRecentReviews,
    getRecentReviewsByType: getRecentReviewsByType,
    isReviewPromoted: isReviewPromoted,
    promoteReview: promoteReview,
    unpromoteReview: unpromoteReview,
    generateReview: generateReview,
    snapshotProjects: snapshotProjects,
    getStickyStats: getStickyStats,
    promoteToAccumulation: promoteToAccumulation,
    togglePanel: togglePanel,
    findProject: findProject,
    filterProjects: filterProjects
  };
})();
