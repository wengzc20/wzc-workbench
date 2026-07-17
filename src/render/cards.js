/**
 * Render project cards and zone sections.
 * Dependencies: AppState (global)
 */
var RenderCards = (function() {
  'use strict';

  function getPaperStats(projectId) {
    var alerts = (typeof STUDENT_DATA !== 'undefined' ? STUDENT_DATA.alerts : []) || [];
    var stats = {accepted: 0, rejected: 0, total: 0};
    for (var i = 0; i < alerts.length; i++) {
      var a = alerts[i];
      if (a.project === projectId) {
        stats.total++;
        if (a.statusType === 'accepted') stats.accepted++;
        else if (a.statusType === 'rejected') stats.rejected++;
      }
    }
    return stats;
  }

  function renderCard(project) {
    // Name: extract short name + description from full name
    var fullName = project.name || '';
    var dash = fullName.indexOf(' — ');
    var displayName = dash > 0 ? fullName.slice(0, dash).trim() : fullName;
    displayName = displayName.replace(/^\d{8}_/, ''); // strip date prefix
    var desc = dash > 0 ? fullName.slice(dash + 3).trim() : '';
    // Shorten display name further: strip common prefixes
    displayName = displayName.replace(/^(ME_|BS_|CW_|DN_|HJ_|JG_|KN_|TT_|XG_|XM_)/, '');
    var nameShort = displayName.length > 20 ? displayName.slice(0, 18) + '...' : displayName;

    var type = project.type || 'learning';
    var status = project.blocked ? 'blocked' : (project.status || 'active');
    var la = project.lastActive || '';
    var dateMMDD = la ? la.slice(5, 10) : '';

    // Latest progress: first meaningful line from lastProgress
    var progress = '';
    var lp = project.lastProgress || '';
    var lpLines = lp.split('\n');
    for (var li = 0; li < lpLines.length; li++) {
      var sl = lpLines[li].replace(/^[-–—*•\s]+/, '').replace(/^#{1,3}\s*/, '').replace(/\*\*/g, '').trim();
      if (sl && sl.length > 5 && sl.indexOf('KM 体系') < 0) { progress = sl; break; }
    }
    if (!progress) progress = project.statusDesc || project.stage || '';
    var progressShort = progress.length > 48 ? progress.slice(0, 45) + '...' : progress;

    var subcat = project.line || '';
    var subcatClass = project.lineClass || '';

    var statusLabel = status === 'blocked' ? '阻塞' : '进行中';
    var statusClass = status === 'blocked' ? 'blocked' : 'active';
    var cardClass = type === 'study' ? 'study' : 'learning';
    if (status === 'blocked') cardClass += ' blocked-outer';

    var html = '';
    html += '<div class="project-card ' + cardClass + '" data-id="' + Util.esc(project.id) + '" onmouseenter="this.querySelector(\'.card-hover-panel\').style.display=\'block\'" onmouseleave="this.querySelector(\'.card-hover-panel\').style.display=\'none\'">';
    html += '<div class="card-inner">';

    html += '<div class="card-top">';
    html += '<span class="card-name" title="' + Util.esc(fullName) + '">' + Util.esc(nameShort) + '</span>';
    if (subcat) html += '<span class="card-subcat subcat-' + subcatClass + '">' + Util.esc(subcat) + '</span>';
    html += '</div>';

    html += '<div class="card-step" title="' + Util.esc(progress) + '">' + Util.esc(progressShort || '推进中') + '</div>';

    // Chain: last 2 progress lines
    var chainLines = [];
    for (var cl = 0; cl < lpLines.length && chainLines.length < 2; cl++) {
      var cln = lpLines[cl].replace(/^[-–—*•\s]+/, '').replace(/^#{1,3}\s*/, '').replace(/\*\*/g, '').trim();
      if (cln && cln.length > 3 && cln.indexOf('KM 体系') < 0 && cln !== progress) chainLines.push(cln.slice(0, 14));
    }
    if (chainLines.length >= 1) {
      html += '<div class=\"card-chain\"><div class=\"chain-label\">演化</div><div class=\"chain-nodes\">';
      html += '<span class=\"chain-node current\">' + Util.esc(progressShort.slice(0, 14)) + '</span>';
      for (var ni = 0; ni < chainLines.length; ni++) {
        html += '<span class=\"chain-arrow\">→</span><span class=\"chain-node\">' + Util.esc(chainLines[ni]) + '</span>';
      }
      html += '</div></div>';
    }

    // Paper stats row
    var pStats = getPaperStats(project.id);
    if (pStats.total > 0) {
      html += '<div class="card-stats">';
      if (pStats.accepted > 0) html += '<span class="card-stat-item accepted">录用×' + pStats.accepted + '</span>';
      if (pStats.rejected > 0) html += '<span class="card-stat-item rejected">待投稿×' + pStats.rejected + '</span>';
      html += '</div>';
    }

    html += '<div class="card-bottom">';
    html += '<span class="card-status-badge ' + statusClass + '">' + statusLabel + '</span>';
    html += '<div class="card-meta">';
    if (dateMMDD) html += '<span class="last-active">' + dateMMDD + '</span>';
    html += '</div></div>';
    html += '</div>';

    // Hover panel
    html += '<div class="card-hover-panel"><div class="card-hover-panel-inner">';
    html += '<div class="hover-panel-title">' + Util.esc(fullName) + '</div>';
    html += '<div class="hover-entries">';
    html += '<div class="hover-entry">' + Util.esc(progress || '推进中') + '</div>';
    for (var lj = 0; lj < Math.min(lpLines.length, 3); lj++) {
      var hl = lpLines[lj].replace(/^[-–—*•\s]+/, '').replace(/^#{1,3}\s*/, '').replace(/\*\*/g, '').trim();
      if (hl && hl !== progress && hl.length > 3) {
        html += '<div class="hover-entry" style="font-size:0.68rem;color:var(--text-tertiary)">' + Util.esc(hl.slice(0, 80)) + '</div>';
      }
    }
    html += '</div>';
    html += '<div class="hover-promote">→ 积累</div>';
    html += '</div></div>';

    html += '</div>';
    return html;
  }
  function renderZone(type, projects, dormantProjects, reviewHtml) {
    var label = type === 'study' ? '研究' : '学习';
    var dotClass = type === 'study' ? 'study' : 'learn';
    var activeProjects = projects.filter(function(p) { return !p.blocked; });
    var blockedProjects = projects.filter(function(p) { return p.blocked; });
    var sorted = activeProjects.concat(blockedProjects);

    var zoneId = 'zone-' + type;
    var totalCount = sorted.length + (dormantProjects ? dormantProjects.length : 0);
    var html = '';
    html += '<div class="zone-header zone-toggle" data-zone="' + type + '">';
    html += '<span class="zone-toggle-arrow collapsed">▸</span>';
    html += '<div class="zone-label"><span class="z-dot ' + dotClass + '"></span>' + label + ' · ' + totalCount + ' 项</div>';
    html += '</div>';
    // Wrapper: contains review strip + card grid, toggled as one unit
    html += '<div class="zone-body collapsed" id="' + zoneId + '-body">';
    if (reviewHtml) html += reviewHtml;
    html += '<div class="card-grid" id="' + zoneId + '-grid">';
    for (var i = 0; i < sorted.length; i++) {
      html += renderCard(sorted[i]);
    }
    if (dormantProjects && dormantProjects.length > 0) {
      html += '<div class="dormant-section" style="grid-column:1/-1">';
      html += '<div class="dormant-toggle" data-dormant="' + type + '">' + label + ' · 休眠 · ' + dormantProjects.length + ' 个</div>';
      html += '<div class="dormant-grid">';
      for (var j = 0; j < dormantProjects.length; j++) {
        var dp = dormantProjects[j];
        html += '<div class="dormant-card"><div class="dormant-card-inner">';
        html += '<div class="dn">' + Util.esc(dp.name) + '</div>';
        html += '<div class="dm">' + Util.esc(dp.lastActive || '') + '</div>';
        html += '</div></div>';
      }
      html += '</div></div>';
    }
    html += '</div>';
    html += '</div>';

    return html;
  }

  return {
    renderCard: renderCard,
    renderZone: renderZone
  };
})();
