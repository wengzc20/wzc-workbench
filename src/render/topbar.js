/**
 * Render topbar and recent review strips.
 * Dependencies: AppState (global)
 */
var RenderTopbar = (function() {
  'use strict';

  var DAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

  var JOKES = [
    "数学系学生最怕什么？怕「这是显然的」后面接一句「请证明」",
    "为什么数学家的狗叫「柯西」？因为它在任何闭区间上都有界",
    "ε 对 δ 说：「没有我，你什么都不是。」δ 回：「但没有我，你永远只是个想法。」",
    "世界上有10种人：懂二进制的和不懂二进制的",
    "一个数学家走进酒吧，酒保问：「几位？」数学家答：「ε > 0」",
    "为什么 π 总是被人嘲笑？因为它无穷无尽地讲同一个故事",
    "数学老师：「假设 x 是未知数。」学生：「那它为什么不直接告诉我们？」",
    "一天，sin 和 cos 去散步。sin 对 cos 说：「你走稳点，别老正交。」",
    "0 对 8 说：「你系什么腰带，显摆你腰细？」",
    "为什么数学书总是忧郁的？因为里面充满了问题",
    "傅里叶说：「任何信号都能分解成正弦波。」语音刚落，方波在角落里默默地哭了",
    "学生问：「老师，微积分有什么用？」老师说：「你不会想知道，但期末会考。」",
    "为什么数学家不喜欢海滩？因为沙滩上到处都是 tan",
    "拓扑学家无法区分甜甜圈和咖啡杯——所以他对早餐和下午茶都很困惑",
    "数学归纳法的第一步：证明 n=1 成立。第二步：假设 n=k 成立，证明 n=k+1。第三步：祈祷阅卷老师心情好",
    "两个随机变量走在路上，突然一个说：「你听见了吗？」另一个说：「没有，但我们之间肯定存在某种关联。」",
    "为什么数学家喜欢森林？因为那里充满了自然对数",
    "老师：「什么是向量？」学生：「就是有方向的量。」老师：「那什么是张量？」学生：「就是……有方向的……慌张的量？」",
    "∫ e^x dx = e^x + C。有人问：「为什么+C？」答：「因为数学老师也需要安全感。」",
    "为什么 7 吃了 9？因为 7 8 9（seven ate nine）",
    "数学系和非数学系的区别：非数学系看到「1+1=2」就信了，数学系先要定义 1 和 + 和 = 和 2",
    "分析学者去世后，他的墓碑上写着：「此处收敛于 0」",
    "代数拓扑课上，教授说：「这是一个环。」学生问：「什么环？」教授说：「是个甜甜圈环。」学生：「那它和咖啡杯什么关系？」教授叹了口气",
    "为什么数学证明总是以证毕结束？因为写证明的人也需要给自己一个交代",
    "拉格朗日对拉普拉斯说：「没有我，你的方程什么都不是。」拉普拉斯回：「但有了我，它统治了世界。」",
    "女生问数学系男友：「你爱我吗？」男友：「根据我的计算，概率约为 97.3%，误差范围 ±2.7%。」",
    "为什么 2 是唯一的偶质数？因为它很特别——像数学系学生一样，独来独往",
    "老师在黑板上写了 ε < 0 然后说：「假设我给这个不等式两边加一个负数...」学生：「老师，你已经在负数上了。」",
    "为什么高斯那么聪明？因为他在三岁的时候就纠正了他父亲的算术——而大部分人三岁连自己的年龄都搞不清",
    "数学家的婚礼誓词：「你是我人生中唯一的非平凡解。」",
    "Q：数学系学生如何表白？A：「你是我的不动点，我绕你转了一圈又回到你身边。」",
    "切比雪夫不等式说：不管分布长什么样子，至少有 75% 的数据不会跑太远——就像数学系学生，不管多摆烂，至少不会太离谱",
    "群论课上，教授：「一个群是一个集合配上一个运算。」学生：「那集合能不能自己运算？」教授：「不行，必须有运算陪它。」学生：「所以群是集合的监护人？」",
    "为什么数学系宿舍的灯一直亮着？因为他们还在想「这个证明还能不能更优雅」",
    "学生：「老师，我的人生就是个发散级数。」老师：「别担心，记得加个切萨罗和。」",
    "为什么欧拉公式 e^(iπ)+1=0 被称为最优美的公式？因为它把五个最重要的常数塞进了一行，比任何情诗都精炼",
    "数学竞赛最后一道题：证明你是一个正常人。考生写下：「假设我不是正常人，则我无法参加数学竞赛，矛盾。故我是正常人。QED」",
    "圆对椭圆说：「你看起来有点偏执。」椭圆说：「没办法，我有两个焦点。」",
    "集合论课上，教授说：「空集是任何集合的子集。」学生举手：「那空集是你的子集吗？」教授：「是的。」学生：「你脑子里果然什么都没有。」",
    "数学教授最怕听到的问题：「这在现实生活中有什么用？」",
    "为什么数学家坚持用铅笔？因为他们经常犯错，而且吵架最厉害的同行评审也擦不掉铅笔字",
    "Δx 和 dx 在讨论人生。Δx：「我是一个有限的、普通的变化量。」dx：「而我是一个无限小的、理想化的梦想。」Δx：「可老师总说你更精确。」dx：「那只是极限的幻象。」",
    "一个统计学家去打猎，第一次开枪偏左一米，第二次偏右一米。他高兴地说：「平均来说，我打中目标了！」",
    "为什么鸡要过马路？数学家：答案是显然的，留给读者自行证明",
    "老师：「什么是函数？」学生：「就是把一个数变成另一个数的东西。」老师：「那 f(x)=x 呢？」学生：「那是佛系函数，什么都不想变。」",
    "为什么陈省身的名字在数学界如此响亮？因为任何一个学微分几何的人都要念他的名字至少一千遍",
    "矩阵 A 对矩阵 B 说：「我们是可交换的吗？」B 回答：「那得看我们是不是同时对角化。」A：「你太苛刻了。」",
    "高代考试最后一题：「求这个 6×6 矩阵的特征值。」考生看了 40 分钟，写到：「特征值分别为...」然后交卷。批卷老师发现他只写了这一行——但答案是 6 个不同的希腊字母",
    "为什么数学家把「∞」叫做无穷？因为没有一个数能比它更摆烂",
    "微积分和线性代数的区别：微积分教你如何处理变化，线性代数教你如何处理高维——可惜两者都没教你怎么处理 deadline",
    "为什么 1 不是质数？因为如果它是，那 60=2^2×3×5 就可以写成 1^∞×2^2×3×5，整个数论就崩溃了。所以 1 为了全人类牺牲了自己的质数身份",
    "逻辑课上，教授：「如果 A→B 为真，且 A 为真，则 B 为真。」学生：「如果天下雨则地湿，地没湿，能推出什么？」教授：「不能推出天没下雨——可能是有人擦了地。」学生：「所以数学和拖把有关？」",
    "\"这个证明留给读者\"——数学史上最大的甩锅艺术",
    "为什么无理数叫无理？因为毕达哥拉斯学派发现 √2 时觉得它太不讲理了，直接把人扔海里了",
    "素数对合数说：「你太容易被分解了。」合数回：「那是因为我经验丰富。」",
    "柏拉图学院门口写着：「不懂几何者不得入内。」康德看了说：「那我加个判断——不懂先天综合判断者不得入内。」学院守门人：「你是谁？门口排队。」",
    "解析几何考试，题目：「求椭圆的焦点。」某考生写：「焦点在老师脸上，因为老师在盯着我看。」扣 3 分",
    "为什么数学家喜欢用黑板而不是白板？因为黑板上写粉笔字的声音可以掩盖他们叹气的声音",
    "向量微积分课上：「旋度为零的场叫无旋场。」学生：「那人生有旋度吗？」教授：「有，而且旋度非常大。」",
    "为什么阿贝尔在挪威那么孤独？因为同时代的人没有一个能读懂他的论文——他发明群论的时候，其他人还在解二次方程",
    "什么是计算机科学的莫比乌斯环？一个只有一面的数据结构，你的 bug 和 feature 在同一侧",
    "数学系学生的理想型：收敛的、可导的、有界的",
    "老师：「请举一个不可数集的例子。」学生：「我书桌上的草稿纸。」",
    "期末复习时，分析学的极限是通宵，代数群的作用是陪伴，概率论告诉我挂科的概率不为零",
    "为什么费马大定理等了 350 年才被证明？因为费马在书页边上写了「我有一个绝妙的证明，但这里空间不够」——数学史上最大的吊胃口",
    "数学女生的情书：「你就像 lim (1+1/n)^n，在我最好的年华趋近永恒。」",
    "考试时看到「请简述 Riemann 猜想的证明思路」，内心：如果我会，我还会坐在这里？",
    "为什么数学系的新年愿望比别人的容易实现？因为他们把目标设成 ε 就行了",
    "线代课上，教授：「秩就是矩阵的灵魂。」后排传来声音：「那零矩阵就是行尸走肉？」",
    "一个球迷问数学系朋友：「你怎么不看球？」数学系：「我在看，只是我看的是球面的拓扑性质。」",
    "为什么陈景润的早餐总是冷馒头？因为他在 1+2 问题上花了太多时间，馒头等不了",
    "微分方程课上：「这是一个齐次方程。」学生：「那有非齐次的人生吗？」教授：「有，外加通解的人和特解的人。」",
    "几何学家、分析学家和代数学家一起去旅行。几何学家画了一张地图，分析学家计算了最短路径，代数学家说：「假设我们有一个解...」",
    "为什么三角形的内角和永远是 180°？因为它一生都活在平面里，没想过要出门看看非欧几何",
    "期末考场上，监考老师说：「可以开始答题了。」我翻到第一题，上面写着：「请证明 P≠NP。」我默默合上卷子",
    "在数学自习室，有人写了满满一黑板公式，有人只用一行就证完了。前者是研究生，后者是教授",
    "分析学告诉我们：任何连续函数在闭区间上一致连续。人生告诉我们：任何快乐在考试周内一致收敛为零",
    "为什么数学系学生约会总是迟到？因为他们高估了收敛速度",
    "老师说：「复变函数很优美。」学生翻开书看到第一页的柯西积分公式，默默说了句：「美是美，但我配不上它」",
    "集合论的罗素悖论：村口理发师给所有不自己理发的人理发。那他给自己理发吗？这个理发师的胡子大概有 120 年没刮了",
    "拉格朗日中值定理的本质：你在高速上超速之前，一定有一个时刻你的瞬时速度等于平均速度——然而交警不需要懂这个，他们有测速仪",
    "为什么偏微分方程叫偏？因为它总是只考虑一个方向，对其他方向有偏见",
    "数学系学生的噩梦：梦到自己在考试，醒来发现真的在考试",
    "有没有比∞更大的数？有，叫「你妈的脾气」",
    "为什么 √-1 叫虚数？因为它太理想了，现实中根本找不到——像极了大一的理想和四年后的现实",
    "老师说：「这个证明很简单。」全班倒吸一口凉气——这是数学系最恐怖的一句话",
    "洛必达法则告诉我们：如果遇到 0/0 型极限，不要慌，分别求导再试——类比人生就是：如果两边都到谷底，那就各自突围",
    "什么是抽象代数？就是当你终于把群搞懂了，有人告诉你那个叫半群，真正的群还有更多条件",
    "为什么数学家的论文那么短？因为「显然」两个字省了八页证明",
    "期末考试：200 分满分。学神考了 100 分，我考了 60 分。老师说平均分 80，大家考得不错——这就是统计学的魅力",
    "张量是什么？一位同学答：「是一个按照某种规则变换的数组。」老师：「很好。那你理解了吗？」同学：「没有，但我背下来了。」",
    "数学家聚会时点菜：服务员问几个人？数学家说：「应该小于等于 10。」服务员：「具体几个？」数学家：「这是一个开放问题。」",
    "为什么数学家不赌博？因为他们知道大数定律——长期来看，永远赌场赢",
    "非欧几何诞生前，所有人都觉得平行公理是天经地义。高斯在 15 岁时就想到了另一种可能，但他不敢发表——「怕被群嘲」。今天这叫冒名顶替综合征",
    "期末考前一晚，我在自习室写泰勒展开，写到第十项时突然意识到——我的人生也在以考试为中心展开，而且余项趋向无穷",
    "代数系统的最低要求是封闭性。学生：「老师，我怎么知道我的人生是不是封闭的？」老师：「看看你的社交圈就知道了。」",
    "柯西列的定义：只要 n,m 足够大，|a_n - a_m| 就可以任意小。这就是两个学渣临近毕业时的差距——殊途同归",
    "数学系学生的凡尔赛：「今天只证了一个引理。」实际工作量：读了 3 篇论文，写了 5 页草稿，喝了 4 杯咖啡",
    "为什么数论被称为纯数学？因为它完全不在乎有没有实际应用——直到 RSA 加密出现，数论学家终于从地下室被请到了顶楼",
    "数学定理的名字往往不是发现者的名字。这叫做「命名守恒定律」"
  ];

  var jokeIdx = -1;
  function dailyJoke() {
    if (jokeIdx < 0) {
      var d = new Date();
      jokeIdx = (d.getFullYear() * 10000 + (d.getMonth()+1) * 100 + d.getDate()) % JOKES.length;
    }
    return JOKES[jokeIdx];
  }
  function nextJoke() {
    jokeIdx = (jokeIdx + 1) % JOKES.length;
    return JOKES[jokeIdx];
  }

  function renderTopbar(dateStr, studentCount) {
    var d = new Date(dateStr);
    var dayName = DAYS[d.getDay()];
    var dateDisplay = d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日';
    var scanDate = (typeof PROJECT_DATA !== 'undefined' && PROJECT_DATA.generated) ? PROJECT_DATA.generated.slice(0, 10) : '';
    var staleHtml = '';
    if (scanDate) {
      var scanDay = new Date(scanDate);
      var now = new Date();
      if ((now - scanDay) / 86400000 > 1) {
        staleHtml = ' <span style="font-size:0.6rem;background:var(--rust);color:#fff;padding:2px 6px;border-radius:3px;cursor:pointer" title="数据已过期，请运行 python scan.py">⚠ ' + scanDate + '</span>';
      }
    }

    return '<div class="topbar-left"><span class="topbar-day">' + dayName + '</span>'
      + '<span class="topbar-date">' + dateDisplay + staleHtml + '</span></div>'
      + '<div class="quote-slip" id="dailyQuote" title="点击换一条"><span class="quote-slip-text">' + Util.esc(dailyJoke()) + '</span><span class="quote-slip-next">↻</span></div>'
      + '<div class="topbar-right">'
      + '<div class="asset-links"><a class="asset-link" href="file:///D:/00_project/20260517_CodeEngineering/20260601_ME_YooYoo/yy20/index.html" target="_blank">悠悠20</a><a class="asset-link" href="file:///D:/00_project/20260517_CodeEngineering/20260603_ME_MyCapabilityHub/output/exports/全集版/slide-01.html" target="_blank">能力中枢</a><a class="asset-link" href="file:///D:/00_project/20260517_CodeEngineering/20260609_ME_MyResume/output/resume.html" target="_blank">简历</a></div>'
      + '<span class="topbar-btn" id="btnStudent">项目' + (studentCount > 0 ? '<sup style="font-size:0.55rem;background:var(--rust);color:#fff;padding:1px 4px;border-radius:7px;margin-left:3px;position:relative;top:-6px">' + studentCount + '</sup>' : '') + '</span>'
      + '<span class="topbar-btn" id="btnKB">知识库</span>'
      + '</div>'
      + '<svg class="top-brush" viewBox="0 0 1600 10" preserveAspectRatio="none" aria-hidden="true">'
      + '<path d="M0,6 Q200,4.5 500,4 Q800,4.5 1100,5 Q1400,5.5 1600,6" stroke="#a84838" stroke-width="1.5" fill="none" filter="url(#brush-ink)" stroke-linecap="round" opacity="0.55"/>'
      + '</svg>';
  }

  function renderRecentReviews(reviews, label, type) {
    if (!reviews) reviews = [];
    label = label || '近三日回顾';
    type = type || 'study';
    var html = '<div class="recent-reviews ' + type + '-strip">';
    var maxShow = 5;
    var moreId = 'rm-' + Util.esc(label.replace(/[^a-zA-Z一-鿿]/g,''));
    html += '<div class="recent-reviews-label">' + Util.esc(label) + '</div>';

    if (reviews.length === 0) {
      html += '<div style="color:var(--ink-faint);font-style:italic;font-size:0.72rem">运行 scan.py 刷新数据</div>';
    }

    for (var i = 0; i < reviews.length; i++) {
      if (i === maxShow) {
        html += '<div class="review-more-hidden" id="' + moreId + '">';
      }
      var r = reviews[i];
      var rawText = r.done || '';
      var lines = rawText.split('\n');
      for (var j = 0; j < lines.length; j++) {
        var line = lines[j].replace(/^[-–—*•\s]+/, '').trim();
        if (!line) continue;
        if (r.label && r.label.indexOf('工程') >= 0 && line.indexOf('**') < 0) continue;

        var dateMatch = line.match(/[（(](\d{4}-\d{2}-\d{2})[）)]/);
        var dateLabel = dateMatch ? dateMatch[1].slice(5) : '';
        if (dateMatch) line = line.replace(dateMatch[0], '').trim();
        if (!dateLabel) {
          var fb = new Date(r.date);
          dateLabel = String(fb.getMonth() + 1).padStart(2, '0') + '-' + String(fb.getDate()).padStart(2, '0');
        }

        var colonIdx = line.search(/[：:]/);
        var rawTitle = colonIdx >= 0 ? line.slice(0, colonIdx) : line;
        var detail = colonIdx >= 0 ? line.slice(colonIdx + 1).trim() : '';
        var isHE = detail.indexOf('[HE]') === 0;
        if (isHE) detail = detail.slice(4).trim();
        var title = rawTitle.replace(/\*\*/g, '').trim();
        var promoted = AppState.isReviewPromoted(title, detail);

        html += '<div class="review-item" title="' + Util.esc(line) + '">';
        html += '<span class="review-date">' + dateLabel + '</span>';
        html += '<span class="review-text"><strong>' + (isHE || promoted ? '<span style="font-size:0.58rem;background:var(--rust);color:#fff;padding:0px 4px;border-radius:3px;margin-right:4px">HE</span>' : '') + Util.esc(title) + '</strong>';
        if (detail) html += ' <span class="review-detail">' + Util.esc(detail.slice(0, 36)) + (detail.length > 36 ? '...' : '') + '</span>';
        html += '</span>';
        var heText = title + ' | ' + (detail || title);
        html += '<span class="review-promote' + (promoted ? ' promoted' : '') + '" data-date="' + Util.esc(r.date) + '" data-text="' + Util.esc(heText.slice(0, 240)) + '">' + (promoted ? 'HE' : '+HE') + '</span>';
        html += '</div>';
      }
    }
    if (reviews.length > maxShow) {
      html += '</div>';
      html += '<div class="review-toggle" data-more-id="' + moreId + '">展开近15日 (' + (reviews.length - maxShow) + ' 条)</div>';
    }
    html += '</div>';
    return html;
  }
  function renderStudentStrip() {
    var alerts = (typeof STUDENT_DATA !== 'undefined' ? STUDENT_DATA.alerts : []) || [];
    if (!alerts.length) return '';
    var yearOrder = ['研二', '研一', '研零'];
    var studentOrder = ['陆晨曦','陈儒全','黄舒雅','顾锐','刘欣雨','王建国','朱蕊','吕妍'];
    var byYear = {};
    for (var i = 0; i < alerts.length; i++) {
      var a = alerts[i];
      var y = a.year || '其他';
      if (!byYear[y]) byYear[y] = {};
      var s = a.student || '';
      if (!byYear[y][s]) byYear[y][s] = [];
      byYear[y][s].push(a);
    }
    var totalShown = 0;
    for (var i = 0; i < studentOrder.length; i++) {
      var so = studentOrder[i];
      for (var yk in byYear) {
        if (byYear[yk][so]) totalShown += byYear[yk][so].length;
      }
    }
    var cutoff = new Date(); cutoff.setDate(cutoff.getDate() - 2);
    var cutoffStr = cutoff.toISOString().slice(0, 10);
    var html = '<div class="recent-reviews student-strip">';
    html += '<div class="recent-reviews-label">研究生 · ' + totalShown + ' 篇</div>';
    for (var yi = 0; yi < yearOrder.length; yi++) {
      var year = yearOrder[yi];
      var shown = 0;
      for (var si = 0; si < studentOrder.length; si++) {
        var sn = studentOrder[si];
        var papers = (byYear[year] && byYear[year][sn]) ? byYear[year][sn] : null;
        if (!papers) continue;
        if (shown === 0) {
          var yrCount = 0;
          for (var ssi = si; ssi < studentOrder.length; ssi++) {
            var ssn = studentOrder[ssi];
            if (byYear[year] && byYear[year][ssn]) yrCount += byYear[year][ssn].length;
          }
          html += '<div class="student-year-label">' + year + ' · ' + yrCount + ' 篇</div>';
        }
        papers = papers.sort(function(a,b){
          function priority(p) {
            var r = (p.rawStatus || p.status || '').toLowerCase();
            if (r.indexOf('录用') >= 0) return 0;
            if (r.indexOf('退稿') >= 0 || r.indexOf('待投稿') >= 0) return 1;
            if (r.indexOf('外审') >= 0 || r.indexOf('小修') >= 0) return 2;
            var o = {'审改':3,'初稿':4,'实验':5,'方案':6,'探索':7};
            return o[p.status] || 8;
          }
          return priority(a) - priority(b);
        });
        shown++;
        html += '<div class="review-item">';
        html += '<span class="review-date"><strong>' + Util.esc(sn) + '</strong></span>';
        html += '<span class="review-text">';
        for (var pi = 0; pi < papers.length; pi++) {
          var p = papers[pi];
          var ps = Util.esc((p.paper || '').trim());
          var pShort = ps.length > 44 ? ps.slice(0, 42) + '...' : ps;
          var st = p.status || '探索';
          var rawSt = (p.rawStatus === '退稿' ? '待投稿' : (p.rawStatus || st));
          var statusType = p.statusType || '';
          var badgeCls = 'card-status-badge';
          if (statusType === 'accepted') badgeCls += ' accepted';
          else if (statusType === 'rejected') badgeCls += ' rejected';
          else if (statusType === 'review') badgeCls += ' review';
          else { var stageMap = {探索:'s1', 方案:'s2', 实验:'s3', 初稿:'s4', 审改:'s5'}; badgeCls += ' ' + (stageMap[st] || 's1'); }
          if (pi > 0) html += '<br>';
          var pdot = '';
          if (p.paperActive && p.paperActive >= cutoffStr) {
            pdot = ' <span style="display:inline-block;width:5px;height:5px;border-radius:50%;background:var(--patina);vertical-align:middle;margin-right:3px" title="最近沟通"></span>';
          }
          html += '<span>' + pdot + pShort + '</span>';
          html += ' <span class="review-detail">' + Util.esc(p.venue || '') + '</span>';
          html += ' <span class="' + badgeCls + '" style="font-size:0.56rem;padding:1px 6px">' + Util.esc(rawSt) + '</span>';
        }
        html += '</span></div>';
      }
    }
    var memoKey = 'mp_student_memo';
    var memos = [];
    try { memos = JSON.parse(localStorage.getItem(memoKey) || '[]'); } catch(e) {}
    if (memos.length > 0) {
      html += '<div class="student-year-label">待定 · ' + memos.length + ' 篇</div>';
      for (var mi = 0; mi < memos.length; mi++) {
        var m = memos[mi];
        var sName = (m.student && m.student !== '待定') ? ' <span style="font-weight:400;color:var(--text-tertiary);font-size:0.7rem">' + Util.esc(m.student) + '</span>' : '';
        html += '<div class="review-item">';
        html += '<span class="review-date"><strong>待定</strong></span>';
        html += '<span class="review-text"><span>' + Util.esc(m.paper || '') + sName + '</span>';
        if (m.venue) html += ' <span class="review-detail">' + Util.esc(m.venue) + '</span>';
        html += ' <span class="card-status-badge blocked" style="font-size:0.56rem;padding:1px 6px">' + Util.esc(m.status || '待投稿') + '</span>';
        html += ' <span class="memo-del" data-index="' + mi + '">x</span>';
        html += '</span></div>';
      }
    }
    html += '<div class="review-item memo-add" style="cursor:pointer">';
    html += '<span class="review-date" style="color:var(--ink-faint)"><strong>+备忘</strong></span>';
    html += '<span class="review-text" style="color:var(--ink-faint)">点击录入额外项目</span>';
    html += '</div>';
    html += '</div>';
    return html;
  }

  function renderKeyFocus() {
    // WZC: 重点 — aggregate urgent items from NSP + blocked projects
    var items = [];
    var projects = AppState.state.projects || [];
    var todayStr = new Date().toISOString().slice(0, 10);

    for (var i = 0; i < projects.length; i++) {
      var p = projects[i];
      // Blocked projects
      if (p.blocked) {
        items.push({ name: p.name || p.id, detail: p.blockedDetail || '阻塞', urgent: true });
      }
      // NSP next steps with deadlines
      var ns = p.nextSteps || [];
      for (var j = 0; j < ns.length; j++) {
        var n = ns[j];
        var hasDL = n.indexOf('DL') >= 0 || n.indexOf('截止') >= 0 || n.indexOf('deadline') >= 0 || n.indexOf('ddl') >= 0 || n.indexOf('due') >= 0;
        if (hasDL) {
          items.push({ name: p.name || p.id, detail: n.slice(0, 60), urgent: true });
        }
      }
      // Check todayLines for plan items
      var lp = p.lastProgress || '';
      if (lp.indexOf(todayStr) >= 0 || (p.lastActive && p.lastActive.indexOf(todayStr) >= 0)) {
        var progressLine = lp.split('\n')[0] || '';
        progressLine = progressLine.replace(/^[-–—*•\s]+/, '').replace(/\*\*/g, '').trim().slice(0, 60);
        if (progressLine && !items.some(function(it){ return it.detail === progressLine; })) {
          items.push({ name: p.name || p.id, detail: progressLine, urgent: false });
        }
      }
    }

    // Root NSP blocked
    var rootNSP = AppState.state.meta.rootNSP || {};
    for (var rid in rootNSP) {
      var r = rootNSP[rid];
      if (r.blocked && r.nextSteps) {
        for (var k = 0; k < r.nextSteps.length; k++) {
          items.push({ name: r.label + '区', detail: r.nextSteps[k].slice(0, 60), urgent: true });
        }
      }
    }

    // Dedup
    var seen = {};
    var unique = [];
    for (var ui = 0; ui < items.length; ui++) {
      var key = items[ui].name + '|' + items[ui].detail;
      if (!seen[key]) { seen[key] = true; unique.push(items[ui]); }
    }

    if (unique.length === 0) return '';

    var urgentCount = unique.filter(function(it){ return it.urgent; }).length;
    var html = '<div class="recent-reviews student-strip">';
    html += '<div class="recent-reviews-label">重点 · ' + unique.length + ' 项';
    if (urgentCount > 0) html += ' <span style="font-size:0.6rem;background:var(--rust);color:#fff;padding:1px 6px;border-radius:3px">' + urgentCount + ' 紧急</span>';
    html += '</div>';

    for (var di = 0; di < unique.length; di++) {
      var item = unique[di];
      var nameShort = item.name.length > 22 ? item.name.slice(0, 20) + '...' : item.name;
      html += '<div class="review-item">';
      html += '<span class="review-date"' + (item.urgent ? ' style="color:var(--rust);font-weight:600"' : '') + '>' + (item.urgent ? '⚠' : '📌') + '</span>';
      html += '<span class="review-text"><strong>' + Util.esc(nameShort) + '</strong>';
      html += ' <span class="review-detail">' + Util.esc(item.detail) + '</span>';
      html += '</span></div>';
    }
    html += '</div>';
    return html;
  }

  return {
    renderTopbar: renderTopbar,
    renderRecentReviews: renderRecentReviews,
    renderStudentStrip: renderStudentStrip,
    renderKeyFocus: renderKeyFocus,
    nextJoke: nextJoke
  };
})();
