/**
 * Render floating panels: knowledge base (知识/积累 tabs) and student papers.
 * Dependencies: AppState (global)
 */
var RenderPanels = (function() {
  'use strict';

  function renderKnowledgeTab(entries) {
    var rows = '';
    for (var i = 0; i < entries.length; i++) {
      var e = entries[i];
      rows += '<div class="kb-row">';
      rows += '<span class="kb-src ' + Util.esc(e.source || 'web') + '">' + Util.esc(e.source || '') + '</span>';
      rows += '<div class="kb-title">' + Util.esc(e.title || '') + '</div>';
      rows += '<div class="kb-meta">' + Util.esc(e.meta || '') + '</div>';
      rows += '</div>';
    }
    if (!rows) {
      rows = '<div style="font-size:0.76rem;color:var(--text-tertiary);padding:12px 0">暂无知识条目</div>';
    }
    return '<div class="right-col-view active" id="rk">' + rows + '</div>';
  }

  function renderAccumulationTab(accumulation) {
    var items = '';
    for (var i = 0; i < accumulation.length; i++) {
      var a = accumulation[i];
      var text = a.detail || a.name || '';
      text = text.replace(/^[【\[]HE[】\]]\s*/, ''); // strip old/new HE prefix
      // Try structured parse: summary | → files | 根因：reason
      var parts = text.split(' | ');
      var summary = parts[0] || text;
      var files = '', root = '';
      for (var pi = 1; pi < parts.length; pi++) {
        var p = parts[pi];
        if (p.indexOf('→') === 0) files = p;
        else if (p.indexOf('根因') === 0) root = p;
        else summary += ' | ' + p; // non-matching parts stay in summary
      }
      items += '<div class="vault-item" style="padding:10px 0;border-bottom:1px solid var(--border)">';
      items += '<div class="vi-date">' + Util.esc(a.date) + '</div>';
      if (a.project) items += '<span style="font-size:0.6rem;color:var(--copper);font-family:var(--font-mono)">' + Util.esc(a.project) + '</span> ';
      items += '<span style="font-size:0.78rem;color:var(--text);font-weight:500;line-height:1.5">' + Util.esc(summary) + '</span>';
      if (files) items += '<br><span style="font-size:0.64rem;color:var(--copper);font-family:var(--font-mono)">' + Util.esc(files) + '</span>';
      if (root) items += '<br><span style="font-size:0.64rem;color:var(--text-tertiary)">' + Util.esc(root) + '</span>';
      items += '</div>';
    }
    if (!items) {
      items = '<div style="font-size:0.76rem;color:var(--text-tertiary);padding:12px 0">暂无积累条目</div>';
    }
    return '<div class="right-col-view" id="rv">'
      + '<div class="vault-section-label">HE 进化</div>' + items
      + '</div>';
  }

  function renderRightCol(state) {
    return renderKnowledgeTab(state.knowledgeEntries)
      + renderAccumulationTab(state.accumulation);
  }

  function renderStudentPanel() { return ''; }

  return {
    renderRightCol: renderRightCol,
    renderStudentPanel: renderStudentPanel
  };
})();
