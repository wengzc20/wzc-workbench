/**
 * App controller — init, event delegation, update dispatch.
 * Loaded last. All render modules and AppState already loaded.
 */
(function() {
  'use strict';

  function applyZoneState() {
    // Start expanded: show review strips + cards by default
    ['study', 'learning'].forEach(function(zone) {
      var body = document.getElementById('zone-' + zone + '-body');
      var arrow = document.querySelector('.zone-toggle[data-zone="' + zone + '"] .zone-toggle-arrow');
      if (!body || !arrow) return;
      body.classList.remove('collapsed');
      arrow.classList.remove('collapsed');
      arrow.classList.add('expanded');
    });
  }

  function refreshProjectMap() {
    var studyProjs = AppState.filterProjects('study');
    var learnProjs = AppState.filterProjects('learning');
    function byDateDesc(a, b) {
      var da = a.lastActive || '';
      var db = b.lastActive || '';
      return db.localeCompare(da);
    }
    studyProjs.sort(byDateDesc);
    learnProjs.sort(byDateDesc);

    var el = document.getElementById('projectMap');
    if (el) {
      el.innerHTML = RenderDaily.renderStickyNote()
        + RenderCards.renderZone('learning', learnProjs, [], RenderTopbar.renderRecentReviews(AppState.getRecentReviewsByType(5, 'learning'), '近五日', 'learning'))
        + '<hr class="zone-divider">'        + RenderCards.renderZone('study', studyProjs, [], RenderTopbar.renderRecentReviews(AppState.getRecentReviewsByType(5, 'study'), '近五日', 'study'))
        + '<hr class="zone-divider">'

        + RenderTopbar.renderKeyFocus();
      applyZoneState();
    }
  }

  function refreshDailyLoop() {
    var el = document.getElementById('dailyLoop');
    if (el) {
      el.innerHTML = RenderDaily.renderDailyLoop(AppState.state.daily);
    }
  }

  function refreshRightCol() {
    var el = document.getElementById('rightColBody');
    if (el) {
      el.innerHTML = RenderPanels.renderRightCol(AppState.state);
    }
  }

  function refreshStudentPanel() {
    var el = document.getElementById('studentPanelBody');
    if (el) {
      el.innerHTML = RenderPanels.renderStudentPanel(AppState.state.studentAlerts);
    }
  }

  function refreshTopbar() {
    var el = document.getElementById('topbar');
    if (el) {
      var s5Count = AppState.state.studentAlerts.filter(function(a){ return a.status === '审改' && a.statusType !== 'accepted'; }).length;
      el.innerHTML = RenderTopbar.renderTopbar(
        AppState.state.daily.date,
        s5Count
      );
    }
  }

  function _promoteHandler(el, e) {
    var card = e.target.closest('.project-card');
    if (card) {
      AppState.promoteToAccumulation(card.dataset.id);
      refreshRightCol();
    }
  }

  function _reviewPromoteHandler(el, e) {
    var isPromoted = el.classList.contains('promoted');
    if (isPromoted) {
      var title = el.dataset.text || '';
      AppState.unpromoteReview(title);
      el.classList.remove('promoted');
      el.textContent = '+HE';
      var heBadge = el.closest('.review-item').querySelector('.review-text strong span');
      if (heBadge) heBadge.remove();
    } else {
      AppState.promoteReview(el.dataset.date, el.dataset.text);
      el.classList.add('promoted');
      el.textContent = 'HE';
      var item = el.closest('.review-item');
      if (item) {
        var str = item.querySelector('.review-text strong');
        if (str) {
          var oldSpan = str.querySelector('span');
          if (oldSpan) oldSpan.style.display = '';
          else str.innerHTML = '<span style="font-size:0.58rem;background:var(--rust);color:#fff;padding:0px 4px;border-radius:3px;margin-right:4px">HE</span>' + str.textContent;
        }
      }
    }
    refreshRightCol();
  }

  function _dormToggleHandler(el) {
    var dormantSection = el.closest('.dormant-section');
    if (dormantSection) dormantSection.classList.toggle('expanded');
  }

  function _memoAddHandler() {
    var p = prompt('论文：'); if (!p) return;
    var s = prompt('学生（默认待定）：') || '待定';
    var v = prompt('期刊（可空）：') || '';
    var st = prompt('状态：', '退稿') || '退稿';
    var memos = [];
    try { memos = JSON.parse(localStorage.getItem('wzc_student_memo') || '[]'); } catch(e) {}
    memos.push({student: s, paper: p, venue: v, status: st});
    localStorage.setItem('wzc_student_memo', JSON.stringify(memos));
    refreshProjectMap();
  }

  function _memoDelHandler(el) {
    var idx = parseInt(el.dataset.index, 10);
    var memos = [];
    try { memos = JSON.parse(localStorage.getItem('wzc_student_memo') || '[]'); } catch(e) {}
    memos.splice(idx, 1);
    localStorage.setItem('wzc_student_memo', JSON.stringify(memos));
    refreshProjectMap();
  }

  function _reviewToggleHandler(el) {
    var mid = el.dataset.moreId;
    var hidden = document.getElementById(mid);
    if (hidden) {
      var showing = hidden.style.display === 'block';
      hidden.style.display = showing ? 'none' : 'block';
      el.textContent = showing ? el.textContent.replace('收起', '展开近15日') : el.textContent.replace('展开近15日', '收起');
    }
  }

  function _zoneToggleHandler(el) {
    var zone = el.dataset.zone;
    var body = document.getElementById('zone-' + zone + '-body');
    var arrow = el.querySelector('.zone-toggle-arrow');
    if (body) {
      body.classList.toggle('collapsed');
      if (arrow) {
        arrow.classList.toggle('collapsed');
        arrow.classList.toggle('expanded');
      }
    }
  }

  var _PROJECT_MAP_ACTIONS = [
    ['.hover-promote', _promoteHandler],
    ['.review-promote', _reviewPromoteHandler],
    ['.dormant-toggle', _dormToggleHandler],
    ['.memo-add', _memoAddHandler],
    ['.memo-del', _memoDelHandler],
    ['.review-toggle', _reviewToggleHandler],
    ['.zone-toggle', _zoneToggleHandler]
  ];

  function setupEvents() {
    // Project map: promote + dormant toggle
    var projectMap = document.getElementById('projectMap');
    if (projectMap) {
      projectMap.addEventListener('click', function(e) {
        for (var i = 0; i < _PROJECT_MAP_ACTIONS.length; i++) {
          var sel = _PROJECT_MAP_ACTIONS[i][0];
          var fn = _PROJECT_MAP_ACTIONS[i][1];
          var el = e.target.closest(sel);
          if (el) { fn(el, e); return; }
        }
      });
    }

    // Daily loop: todo toggle + add
    var dailyLoop = document.getElementById('dailyLoop');
    if (dailyLoop) {
      dailyLoop.addEventListener('click', function(e) {
        var tomorrowBtn = e.target.closest('.tomorrow-btn');
        if (tomorrowBtn) {
          e.stopPropagation();
          var text = tomorrowBtn.dataset.planText;
          AppState.addToTomorrow(text);
          tomorrowBtn.textContent = '已加';
          tomorrowBtn.style.color = 'var(--patina)';
          refreshDailyLoop();
          return;
        }

        var planDel = e.target.closest('.plan-del');
        if (planDel) {
          e.stopPropagation();
          deletePlanItem(parseInt(planDel.dataset.planIdx));
          refreshDailyLoop();
          return;
        }

        var todoItem = e.target.closest('.todo-item');
        if (todoItem && todoItem.dataset.todoIndex !== undefined) {
          AppState.toggleTodoDone(parseInt(todoItem.dataset.todoIndex, 10));
          refreshDailyLoop();
          return;
        }

        if (todoItem && todoItem.dataset.todayTitle !== undefined) {
          AppState.toggleTodayDone(todoItem.dataset.todayTitle);
          refreshDailyLoop();
          return;
        }

        var todoAdd = e.target.closest('.todo-add');
        if (todoAdd) {
          var text = prompt('新待办：');
          if (text && text.trim()) {
            AppState.addTodo(text.trim(), false);
            refreshDailyLoop();
          }
          return;
        }
      });

      dailyLoop.addEventListener('keydown', function(e) {
        if (e.target.id === 'capture-input' && e.key === 'Enter') {
          var text = e.target.value.trim();
          if (text) {
            AppState.addCapture(text);
            e.target.value = '';
            refreshDailyLoop();
          }
        }
      });
    }

    // Quote slip: click to cycle jokes
    var quoteSlip = document.getElementById('dailyQuote');
    if (quoteSlip) {
      quoteSlip.addEventListener('click', function() {
        var next = RenderTopbar.nextJoke();
        var textEl = quoteSlip.querySelector('.quote-slip-text');
        if (textEl) textEl.textContent = next;
      });
    }

    // Topbar buttons
    var btnStudent = document.getElementById('btnStudent');
    var btnKB = document.getElementById('btnKB');
    var studentPanel = document.getElementById('studentPanel');
    var rightCol = document.getElementById('rightCol');

    if (btnStudent && studentPanel) {
      btnStudent.addEventListener('click', function() {
        if (rightCol && rightCol.classList.contains('open')) {
          rightCol.classList.remove('open');
          if (btnKB) btnKB.classList.remove('active');
        }
        studentPanel.classList.toggle('open');
        this.classList.toggle('active');
      });
    }

    if (btnKB && rightCol) {
      btnKB.addEventListener('click', function() {
        if (studentPanel && studentPanel.classList.contains('open')) {
          studentPanel.classList.remove('open');
          if (btnStudent) btnStudent.classList.remove('active');
        }
        rightCol.classList.toggle('open');
        this.classList.toggle('active');
      });
    }

    // Right-col tab switching + close
    if (rightCol) {
      rightCol.addEventListener('click', function(e) {
        var tab = e.target.closest('.right-col-tab');
        if (tab) {
          var tabs = document.querySelectorAll('.right-col-tab');
          for (var i = 0; i < tabs.length; i++) tabs[i].classList.remove('active');
          tab.classList.add('active');

          var viewId = tab.dataset.view;
          if (viewId) {
            var views = document.querySelectorAll('.right-col-view');
            for (var j = 0; j < views.length; j++) views[j].classList.remove('active');
            var target = document.getElementById(viewId);
            if (target) target.classList.add('active');
          }
          return;
        }

        if (e.target.closest('.right-col-close')) {
          rightCol.classList.remove('open');
          if (btnKB) btnKB.classList.remove('active');
          return;
        }
      });
    }

    // Student panel close
    if (studentPanel) {
      studentPanel.addEventListener('click', function(e) {
        if (e.target.closest('.student-panel-close')) {
          studentPanel.classList.remove('open');
          if (btnStudent) btnStudent.classList.remove('active');
          return;
        }
      });
    }
  }

  function init() {
    AppState.generateReview();
    refreshTopbar();
    refreshDailyLoop();
    refreshProjectMap();
    refreshRightCol();
    refreshStudentPanel();
    setupEvents();

  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();


window.deletePlanItem = function(idx) {
  var plan = [];
  try { plan = JSON.parse(localStorage.getItem('wzc_tomorrow_plan') || '[]'); } catch(e) {}
  var tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  var d = tomorrow.toISOString().slice(0,10);
  var filtered = plan.filter(function(p) { return p.date !== d; });
  var todayItems = plan.filter(function(p) { return p.date === d; });
  todayItems.splice(idx, 1);
  localStorage.setItem('wzc_tomorrow_plan', JSON.stringify(filtered.concat(todayItems)));
};
