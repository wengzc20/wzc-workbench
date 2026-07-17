/**
 * Render left-column daily loop — reuses right-side review-item CSS.
 * Dependencies: AppState (global)
 */
var RenderDaily = (function() {
  'use strict';

  function renderFocus(focusIds) {
    var projects = AppState.state.projects;
    var chips = '';
    for (var i = 0; i < focusIds.length; i++) {
      var proj = AppState.findProject(focusIds[i]);
      if (!proj) continue;
      var dotClass = proj.type === 'study' ? 'res' : 'eng';
      chips += '<span class="focus-chip" data-id="' + Util.esc(proj.id) + '">';
      chips += '<span class="dot ' + dotClass + '"></span>';
      chips += Util.esc(proj.name);
      chips += '</span>';
    }
    if (!chips) chips = '<span style="font-size:0.72rem;color:var(--ink-faint);font-style:italic">点击右侧卡片设置聚焦</span>';
    return '<div class="section"><div class="section-label">今日聚焦</div><div class="focus-chips">' + chips + '</div></div>';
  }

  function renderReview(daily) {
    var yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    var yStr = yesterday.getFullYear() + '-' + String(yesterday.getMonth()+1).padStart(2,'0') + '-' + String(yesterday.getDate()).padStart(2,'0');

    var items = '';
    var lines = daily.reviewLines || [];
    for (var i = 0; i < lines.length; i++) {
      var l = lines[i];
      var label = (l.label || '').replace('线','');
      var d = l.detail.length > 44 ? l.detail.slice(0,42)+'...' : l.detail;
      items += '<div class="review-item" title="' + Util.esc(l.title+'：'+l.detail) + '">'
        + '<span class="review-date">' + Util.esc(label) + '</span>'
        + '<span class="review-text"><strong>' + Util.esc(l.title) + '</strong>'
        + (d ? ' <span class="review-detail">' + Util.esc(d) + '</span>' : '')
        + '</span></div>';
    }
    if (!items) items = '<div class="review-item"><span class="review-text" style="color:var(--ink-faint);font-style:italic">暂无昨日记录</span></div>';

    // Achievement summary with emotional value
    var count = lines.length;
    var emoji = '', tone = '';
    if (count === 0)      { emoji = '🌱'; tone = '昨天像是暂停了一天，今天正是新开始。'; }
    else if (count <= 2)  { emoji = '👍'; tone = '稳扎稳打，每一步都算数。'; }
    else if (count <= 5)  { emoji = '✨'; tone = '收获满满的一天，干得漂亮！'; }
    else if (count <= 8)  { emoji = '🔥'; tone = '昨天火力全开，势不可挡！'; }
    else                  { emoji = '🏆'; tone = '史诗级的一天，值得铭记。'; }
    var summary = '<div style="margin-top:10px;padding:8px 12px;background:rgba(129,201,149,.08);border-radius:4px;font-size:0.78rem;color:var(--text);line-height:1.6">'
      + '<span style="font-size:1rem">' + emoji + '</span> '
      + '<strong>' + count + '</strong> 项推进 — ' + tone
      + '</div>';

    return '<div class="section"><div class="section-label">昨日复盘 <span style="font-size:0.6rem;font-weight:400;color:var(--text-tertiary)">' + yStr + '</span></div>'
      + '<div class="recent-reviews">' + items + summary + '</div></div>';
  }

  function renderTodayPlan() {
    var todayPlan = AppState.getTodayPlan();
    if (todayPlan.length === 0) return '';
    var html = '<div class="section" style="background:rgba(168,122,74,0.06);padding:10px 14px;border-radius:var(--radius);border:1px dashed var(--brass);margin-bottom:18px"><div class="section-label" style="margin-bottom:8px">今日计划</div>';
    for (var pi = 0; pi < todayPlan.length; pi++) {
      html += '<div class="review-item">';
      html += '<span class="review-date" style="color:var(--patina)">计划</span>';
      html += '<span class="review-text" style="color:var(--text)">' + Util.esc(todayPlan[pi].text) + '</span>';
      html += '</div>';
    }
    html += '</div>';
    return html;
  }

  function renderTomorrowPlan() {
    var tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    var d = tomorrow.toISOString().slice(0,10);
    var allPlan = [];
    try { allPlan = JSON.parse(localStorage.getItem('wzc_tomorrow_plan') || '[]'); } catch(e) {}
    var items = allPlan.filter(function(p) { return p.date === d; });
    var html = '<div class="section"><div class="section-label">明日计划</div>';
    if (items.length === 0) {
      html += '<div class="review-item"><span class="review-text" style="color:var(--ink-faint);font-style:italic">点今日待办的 →明日 加入</span></div>';
    }
    for (var i = 0; i < items.length; i++) {
      html += '<div class="review-item">';
      html += '<span class="review-date" style="color:var(--copper)">明天</span>';
      html += '<span class="review-text" style="color:var(--text-secondary)">' + Util.esc(items[i].text) + '</span>';
      html += '<span class="plan-del" data-plan-idx="' + i + '" title="删除">x</span>';
      html += '</div>';
    }
    html += '</div>';
    return html;
  }

  function renderTodos(todos, todayLines) {
    var html = '<div class="section"><div class="section-label">今日待办</div>';
    var seen = {};
    var todayDone = AppState.state.daily.todayDone || {};
    for (var ti = 0; ti < todayLines.length; ti++) {
      var tl = todayLines[ti];
      var tKey = tl.key || (tl.title + '：' + tl.detail);
      seen[tl.title] = true;
      var ds = tl.detail.length > 30 ? tl.detail.slice(0,28)+'...' : tl.detail;
      var isDone = todayDone[tKey];
      var itemText = tl.title + (ds ? '：' + ds : '');
      html += '<div class="todo-item todo-done-today" data-today-title="' + Util.esc(tKey) + '">';
      html += '<span class="todo-check' + (isDone?' done':'') + '"></span>';
      var srcLabel = (tl.label || '').replace('线','');
      if (srcLabel) html += '<span class="review-date" style="min-width:auto;margin-right:4px">' + Util.esc(srcLabel) + '</span>';
      html += '<span class="todo-text' + (isDone?' done':'') + '">';
      html += Util.esc(tl.title);
      if (ds) html += ' <span class="review-detail" style="font-size:0.64rem">' + Util.esc(ds) + '</span>';
      html += '</span>';
      html += '<span class="tomorrow-btn" data-plan-text="' + Util.esc(itemText) + '" title="加入明日计划">→明日</span>';
      html += '</div>';
    }
    for (var i = 0; i < todos.length; i++) {
      var t = todos[i];
      if (seen[t.text]) continue;
      var cls = (t.important ? ' todo-important' : '') + (t.recurring ? ' todo-recurring' : '');
      html += '<div class="todo-item' + cls + '" data-todo-index="' + i + '">';
      html += '<span class="todo-check' + (t.done?' done':'') + '"></span>';
      html += '<span class="todo-text' + (t.done?' done':'') + '">' + Util.esc(t.text);
      if (t.atMention) html += ' <span class="at-mention">@' + Util.esc(t.atMention) + '</span>';
      html += '</span></div>';
    }
    html += '<div class="todo-add"><span class="todo-add-icon">+</span>&nbsp;输入待办...</div></div>';
    return html;
  }

  function renderTodayOverview(daily) {
    var todayLines = daily.todayLines || [];
    var contCount = todayLines.length;

    // Helper: clean markdown and truncate
    function cleanText(t) {
      return (t || '').replace(/\*\*/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/^[-–—*•\s]+/, '').replace(/---/g, '').trim();
    }
    function shortName(name) {
      var dash = name.indexOf(' — ');
      var n = dash > 0 ? name.slice(0, dash) : name;
      return n.length > 22 ? n.slice(0,20)+'...' : n;
    }

    // Scan projects for deadlines and warnings
    var alerts = [];
    var projects = AppState.state.projects || [];
    for (var i = 0; i < projects.length; i++) {
      var p = projects[i];
      // Check blocked detail
      if (p.blocked && p.blockedDetail) {
        var bd = cleanText(p.blockedDetail);
        var urgent = bd.indexOf('DL') >= 0 || bd.indexOf('截止') >= 0 || bd.indexOf('deadline') >= 0 || bd.indexOf('ddl') >= 0 || bd.indexOf('due') >= 0;
        if (bd) alerts.push({ text: shortName(p.name) + ': ' + bd.slice(0,50), urgent: urgent });
      }
      // Check next steps for deadlines
      var ns = p.nextSteps || [];
      for (var j = 0; j < ns.length; j++) {
        var n = cleanText(ns[j]);
        if (n.indexOf('DL') >= 0 || n.indexOf('截止') >= 0 || n.indexOf('deadline') >= 0 || n.indexOf('ddl') >= 0 || n.indexOf('due') >= 0) {
          alerts.push({ text: shortName(p.name) + ': ' + n.slice(0,50), urgent: true });
        }
      }
    }

    // Root-level blocked
    var rootNSP = AppState.state.meta.rootNSP || {};
    for (var rid in rootNSP) {
      var r = rootNSP[rid];
      if (r.blocked && r.nextSteps) {
        for (var k = 0; k < r.nextSteps.length; k++) {
          var rn = r.nextSteps[k];
          if (rn.indexOf('DL') >= 0 || rn.indexOf('截止') >= 0 || rn.indexOf('deadline') >= 0) {
            alerts.push({ text: r.label + '区: ' + rn.slice(0,60), urgent: true });
          }
        }
      }
    }

    // Dedup alerts
    var seen = {};
    var uniqueAlerts = [];
    for (var a = 0; a < alerts.length; a++) {
      if (!seen[alerts[a].text]) { seen[alerts[a].text] = true; uniqueAlerts.push(alerts[a]); }
    }

    var html = '<div class="section"><div class="section-label">今日概况</div>';

    // Continuing tasks row
    var contEmoji = contCount >= 4 ? '🔥' : (contCount >= 2 ? '✨' : (contCount >= 1 ? '📌' : '🌱'));
    html += '<div style="display:flex;align-items:center;gap:10px;padding:6px 0;font-size:0.78rem">';
    html += '<span style="font-size:1rem">' + contEmoji + '</span>';
    html += '<span style="color:var(--text)">延续昨日 <strong>' + contCount + '</strong> 项任务</span>';
    if (contCount === 0) html += '<span style="color:var(--text-tertiary);font-size:0.7rem">— 今日新启程</span>';
    html += '</div>';

    // Alerts
    if (uniqueAlerts.length > 0) {
      var urgentAlerts = uniqueAlerts.filter(function(a){ return a.urgent; });
      var normalAlerts = uniqueAlerts.filter(function(a){ return !a.urgent; });

      if (urgentAlerts.length > 0) {
        html += '<div style="margin-top:6px;padding:6px 10px;background:rgba(242,139,130,.1);border-left:3px solid var(--rust);border-radius:3px;font-size:0.7rem;color:var(--text);line-height:1.6">';
        html += '<span style="color:var(--rust);font-weight:600">⚠ 注意</span> ';
        for (var u = 0; u < Math.min(urgentAlerts.length, 3); u++) {
          html += '<div>' + Util.esc(urgentAlerts[u].text) + '</div>';
        }
        html += '</div>';
      }
      if (normalAlerts.length > 0) {
        html += '<div style="margin-top:4px;padding:5px 10px;font-size:0.68rem;color:var(--text-tertiary);line-height:1.5">';
        for (var nu = 0; nu < Math.min(normalAlerts.length, 2); nu++) {
          html += '<div>· ' + Util.esc(normalAlerts[nu].text) + '</div>';
        }
        html += '</div>';
      }
    }

    html += '</div>';
    return html;
  }

  function renderCaptures(captures) {
    var items = '';
    for (var i = captures.length - 1; i >= Math.max(0, captures.length - 3); i--) {
      items += '<div class="capture-item"><span>' + Util.esc(captures[i].text) + '</span></div>';
    }
    return '<div class="section"><div class="section-label">随手记</div>'
      + '<input class="capture-input" placeholder="想到就记..." id="capture-input">'
      + items + '</div>';
  }

  function renderDailyLoop(daily) {
    return renderReview(daily)
      + renderTodayOverview(daily)
      + renderTodos(daily.todos, daily.todayLines || [])
      + renderTomorrowPlan()
      + renderCaptures(daily.captures);
  }

  function getGreeting() {
    var now = new Date();
    var h = now.getHours();
    var m = now.getMonth() + 1;
    var d = now.getDate();
    // Special dates (lunar calendar approximated)
    var specials = {
      '1-1': '元旦快乐',
      '5-1': '劳动节快乐',
      '10-1': '国庆快乐',
      '6-1': '儿童节快乐',
      '12-25': '圣诞快乐',
    };
    // Approximate 端午 (solar: around June)
    if (m === 6 && d >= 15 && d <= 25) return '端午安康 😊';
    // Approximate 中秋 (solar: around Sep-Oct)
    if (m === 10 && d >= 1 && d <= 10) return '中秋快乐 🌕';
    // Spring Festival (approx late Jan to mid Feb)
    if ((m === 1 && d >= 20) || (m === 2 && d <= 15)) return '新春快乐 🧧';
    var key = m + '-' + d;
    if (specials[key]) return specials[key];
    if (h < 10) return '早安 🌅';
    if (h < 14) return '午安 🌞';
    if (h < 19) return '下午好 🌿';
    return '晚上好 🌙';
  }

  window._togglePT = function(el) {
    var p = el.nextElementSibling;
    p.style.display = p.style.display === 'none' ? 'block' : 'none';
  };
  function renderPrivateTracker() {
    // Data format: [{d:"2026-06-19", t:"来"}]
    var data = [];
    try { data = JSON.parse(localStorage.getItem('wzc_cycle') || '[]'); } catch(e) {}
    // Migrate old string-only format
    if (data.length > 0 && typeof data[0] === 'string') {
      data = data.map(function(s) { return {d: s, t: ''}; });
      localStorage.setItem('wzc_cycle', JSON.stringify(data));
    }
    var today = new Date().toISOString().slice(0, 10);
    var todayEntry = null;
    for (var i = 0; i < data.length; i++) {
      if (data[i].d === today) { todayEntry = data[i]; break; }
    }
    var recent = data.filter(function(e) { return e.d >= '2026-01-01'; }).sort(function(a,b){ return a.d < b.d ? 1 : -1; }).slice(0, 8);

    var icon = todayEntry ? (todayEntry.t === '来' ? '🔴' : '🟠') : '⚫';
    var html = '<div class="private-tracker">';
    html += '<span class="pt-toggle" onclick="_togglePT(this)">' + icon + '</span>';
    html += '<div class="pt-panel" style="display:none">';
    html += '<div class="pt-title">🌸 周期</div>';

    // Quick tag buttons
    html += '<div class="pt-tags">';
    html += '<span class="pt-tag" onclick="_recordTag(\'来\')">🩸 来了</span>';
    html += '<span class="pt-tag" onclick="_recordTag(\'结束\')">✅ 结束</span>';
    html += '<span class="pt-tag" onclick="_recordTag(\'不适\')">😣 不适</span>';
    html += '<span class="pt-tag" onclick="_recordTag(\'\')">📅 仅记</span>';
    html += '</div>';

    // Last period info
    var lastCome = null;
    for (var k = 0; k < data.length; k++) {
      if (data[k].t === '来' && data[k].d <= today) {
        if (!lastCome || data[k].d > lastCome.d) lastCome = {d: data[k].d};
      }
    }
    var lastInfo = '';
    if (lastCome) {
      var daysAgo = Math.floor((new Date() - new Date(lastCome.d + 'T00:00:00')) / 86400000);
      lastInfo = '上次 ' + lastCome.d.replace(/-/g, '.') + ' · ' + daysAgo + '天前';
    }

    // Today status
    html += '<div class="pt-today">';
    if (todayEntry) {
      html += '今天 · <span class="pt-today-tag">' + Util.esc(todayEntry.t || '已记录') + '</span>';
    } else {
      html += '<span class="pt-empty">今天未记录</span>';
    }
    html += '</div>';
    if (lastInfo) {
      html += '<div class="pt-last">' + lastInfo + '</div>';
    }

    // Recent list
    html += '<div class="pt-list">';
    if (recent.length === 0) {
      html += '<span class="pt-empty">暂无记录</span>';
    } else {
      for (var j = 0; j < recent.length; j++) {
        var dd = recent[j].d.replace(/-/g, '.');
        var tag = recent[j].t || '';
        var tagCls = tag === '来' ? ' pt-tag-come' : (tag === '结束' ? ' pt-tag-end' : (tag === '不适' ? ' pt-tag-pain' : ''));
        html += '<span class="pt-date' + tagCls + '">' + dd + (tag ? ' ' + tag : '') + '</span>';
      }
    }
    html += '</div>';

    html += '<div class="pt-note">仅存本机，他人不可见</div>';
    html += '</div></div>';
    return html;
  }

  window._recordTag = function(tag) {
    var d = new Date().toISOString().slice(0,10);
    var a = JSON.parse(localStorage.getItem('wzc_cycle') || '[]');
    // Migrate old format
    if (a.length > 0 && typeof a[0] === 'string') {
      a = a.map(function(s) { return {d: s, t: ''}; });
    }
    // Replace or insert today's record
    var found = false;
    for (var i = 0; i < a.length; i++) {
      if (a[i].d === d) { a[i].t = tag; found = true; break; }
    }
    if (!found) a.push({d: d, t: tag});
    localStorage.setItem('wzc_cycle', JSON.stringify(a));
    location.reload();
  };

  function renderStickyNote(stats) {
    if (!stats) stats = AppState.getStickyStats();
    var mmdd = stats.date ? stats.date.slice(5) : '';

    function metric(num, label, details, colorClass) {
      var cls = num === 0 ? ' zero' : (colorClass ? ' ' + colorClass : '');
      var tip = '';
      if (details && details.length) {
        tip = ' title="' + Util.esc(details.join('\n')) + '"';
      }
      return '<div class="sticky-metric"' + tip + '><span class="sticky-metric-num' + cls + '">' + num + '</span><span class="sticky-metric-label">' + Util.esc(label) + '</span></div>';
    }

    return '<div class="sticky-wrap">'
      + '<span class="sticky-tape l"></span><span class="sticky-tape r"></span>'
      + '<div class="sticky-note">'
      + '<div class="sticky-date-stamp"><span class="stamp-mmdd">' + Util.esc(mmdd) + '</span></div>'
      + '<div class="sticky-greeting">' + getGreeting() + '</div>'
      + '<svg class="sticky-ink-line" viewBox="0 0 800 12" preserveAspectRatio="none" aria-hidden="true">'
      + '<path d="M0,5 Q60,4.5 120,5.5 Q200,6 280,4 Q360,3 440,5 Q520,6.5 600,4.5 Q680,3 760,5.5 Q790,6 800,5" stroke="#a84838" stroke-width="1.2" fill="none" filter="url(#brush-ink)" stroke-linecap="round" opacity="0.55"/>'
      + '<path d="M0,6.5 Q80,6 160,7 Q250,8 340,6 Q420,5 500,7 Q580,8 660,6 Q740,5 800,6.5" stroke="#a84838" stroke-width="0.5" fill="none" filter="url(#brush-ink)" stroke-linecap="round" opacity="0.25"/>'
      + '</svg>'
      + '<div class="sticky-body">'
      + '<div class="sticky-metrics">'
      + metric(stats.pushed, '啃书中', stats.pushedDetails)
      + '<span class="sticky-divider"></span>'
      + metric(stats.newProjects, '新开辟', stats.newDetails)
      + '<span class="sticky-divider"></span>'
      + metric(stats.learningCount, '学习', stats.learningDetails, 'accent-blue')
      + '<span class="sticky-divider"></span>'
      + metric(stats.studyCount, '项目', stats.studyDetails, 'accent-green')
      + '<span class="sticky-divider"></span>'
      + metric(stats.saved + stats.heCount, '积累', stats.savedDetails, 'accent-light-green')
      + '</div>'
      + '<div class="sticky-summary">' + Util.esc(stats.summary) + '</div>'
      + renderPrivateTracker()
      + '</div></div>'
      + '<svg class="sticky-tear" viewBox="0 0 800 12" preserveAspectRatio="none" aria-hidden="true">'
      + '<path d="M0,0 L25,5 L58,1 L95,5 L130,0 L168,6 L205,2 L242,5 L280,0 L315,4 L352,1 L388,6 L425,2 L460,5 L498,0 L532,5 L568,1 L605,5 L642,0 L675,6 L712,2 L748,4 L785,0 L800,2 L800,12 L0,12 Z"/></svg>'
      + '</div>';
  }

  return { renderTodayPlan:renderTodayPlan, renderTomorrowPlan:renderTomorrowPlan, renderFocus:renderFocus, renderReview:renderReview, renderTodayOverview:renderTodayOverview, renderTodos:renderTodos, renderCaptures:renderCaptures, renderDailyLoop:renderDailyLoop, renderStickyNote:renderStickyNote };
})();
