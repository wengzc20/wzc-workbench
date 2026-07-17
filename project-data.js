var PROJECT_DATA = {
  "generated": "2026-07-17T10:38:24.216921+00:00",
  "projects": [
    {
      "id": "20260609_ME_MyResume",
      "name": "ME_MyResume — Python 3.10+",
      "type": "study",
      "line": "研究",
      "lineClass": "study",
      "path": "D:\\00_project\\20260517_CodeEngineering\\20260609_ME_MyResume",
      "root": "code-engineering",
      "status": "active",
      "goals": [],
      "progress": "0/0",
      "blocked": false,
      "lastProgress": "- [2026-06-10] 论文作者补完：39篇全部完成（已发表6+在审5篇）\n- [2026-06-10] full profile 重组：科研/教学分组，新增8个缺失模块\n- [2026-06-10] 获奖分类修正 + email 补充",
      "lastActive": "2026-06-10T00:00:00+00:00"
    },
    {
      "id": "20260620_WZC_LearnAIBase",
      "name": "20260620_WZC_LearnAIBase — Python 3.10+",
      "type": "learning",
      "line": "学习",
      "lineClass": "learning",
      "path": "D:\\00_project\\20260517_CodeEngineering\\20260620_WZC_LearnAIBase",
      "root": "code-engineering",
      "status": "active",
      "statusDesc": "✅ AI基础 6月23日考试完成，梓宸说\"都会\"。等成绩。",
      "goals": [],
      "progress": "0/0",
      "blocked": true,
      "blockedDetail": "- 无\n\n---\n恢复: [上次](logs/完整会话记录_20260622_坏机器应急与PDF导出.md) | [探索](docs/开发类/方案探索过程.md) | [设计](docs/开发类/方案架构设计过程.md)",
      "lastProgress": "- 无\n\n---\n恢复: [上次](logs/完整会话记录_20260622_坏机器应急与PDF导出.md) | [探索](docs/开发类/方案探索过程.md) | [设计](docs/开发类/方案架构设计过程.md)",
      "lastActive": "2026-06-23T00:00:00+00:00"
    },
    {
      "id": "20260620_WZC_Platform",
      "name": "WZC Platform — File://",
      "type": "study",
      "line": "研究",
      "lineClass": "study",
      "path": "D:\\00_project\\20260517_CodeEngineering\\20260620_WZC_Platform",
      "root": "code-engineering",
      "status": "active",
      "statusDesc": "2026-07-05：桌面 WZC_Workbench.bat 盘符修复（E→D）| 梓宸备机待部署",
      "goals": [],
      "progress": "0/0",
      "blocked": false,
      "nextSteps": [
        "梓宸机器部署：待坏机修好或备机就绪后继续",
        "验证：hover面板、笑话轮换、分类正确",
        "收集梓宸反馈",
        "知识库功能设计"
      ],
      "lastProgress": "2026-07-05：桌面 bat 盘符修复 — WZC_Workbench.bat 误写 E 盘，cd 失败后 Python 在桌面找 scan.py 报错，改为 D 盘即修复\n\n2026-06-22：梓宸电脑故障排查 — 毛玻璃+光标卡死+充电失效→确认为GPU高负载触发过热保护，VS Code关闭GPU加速+清灰即可，备机顶上保复习\n\n2026-06-21：WZC Platform深度适配 — 便签纸5指标(啃书中/新开辟/学习/项目/积累)+三色accent、100条数学笑话、wzc-types.json分类真相源、审查条+卡片区类型联动(zone-body)、今日概况(DL+延续)、重点区(renderKeyFocus)、按钮暗色适配、打勾变色、卡片可见度、JS hover面板\n\n2026-06-21：WZC Platform完整初始化 — scan.py适配、build.py修复、全部JS适配、黑板主题、悠悠20品牌、项目过滤(5个)",
      "lastActive": "2026-07-05T00:00:00+00:00"
    },
    {
      "id": "20260620_WZC_SupplyChainTopology",
      "name": "20260620_WZC_SupplyChainTopology",
      "type": "study",
      "line": "研究",
      "lineClass": "study",
      "path": "D:\\00_project\\20260517_CodeEngineering\\20260620_WZC_SupplyChainTopology",
      "root": "code-engineering",
      "status": "active",
      "statusDesc": "JSSC 路线全部就绪。11 个 py 文件全部加了中文注释 + 数学关系头。独立版 dashboard 可双击打开。演示包已打包（2.3 MB zip）。讲解指南 v2 已更新。",
      "goals": [],
      "progress": "0/0",
      "blocked": false,
      "nextSteps": [
        "发 zip + 讲解指南清单给爸爸",
        "爸爸自己先跑一遍 `00_step_by_step.py` 熟悉节奏",
        "爸爸带梓宸一起跑 → 打开 py 文件看数学关系表",
        "**暑假 W1-3**：补实验（第二个数据集 + baseline 对比）",
        "**暑假 W4-6**：写初稿",
        "**暑假 W7-8**：修改投 JSSC"
      ],
      "lastProgress": "2026-06-20：代码重构 — step1-4迁移到data_loader.load_graph()消重~70行；11个调试脚本归档到_archive；CodeGraph全量审计；00_step_by_step跑通生成2个HTML交互图。\n\n2026-06-20：11个py文件加中文注释+数学关系头（每文件开头写明\"和你学过的数学的关系\"表）。论文侧DBLP对照实验拉入（05_跨数据集对照实验.py）。讲解指南v2新增第6步对照实验+代码引用。独立版dashboard内联所有JS/CSS（1.5MB双击即开）。演示包打包完成（给爸爸演示包_20260620.zip, 2.3MB）。\n\n2026-06-20：JSSC 路线确立。原 ACME 综述→JSSC 研究型。核心发现：二分图中度-三角形结构性正相关（筛除 338 企业后 ρ=1.0），给出精确边界条件。委员会审查 5 条修改意见全修。隐藏铰链发现（巨力索具 rank 差 62）。dashboard 含超图/图/复形三方对比表。CodeGraph 建立。10 项结构发现全部嵌入。\n\n2026-06-19：W1脚本改造完成 — matplotlib→pyecharts，新增00_step_by_step教学版，两个HTML交互图验证通过，pyproject.toml更新\n2026-06-19：DN数据迁移完成 + 开放问题澄清（WZC有Python基础，数据已复制到data/）\n2026-06-19：项目背景梳理 — 确认方向F（供应链图分析）、DN数据字典、23篇ACME文献映射，NSP首次实质填充",
      "lastActive": "2026-06-20T00:00:00+00:00"
    },
    {
      "id": "WZC_20260621_B-GD",
      "name": "WZC B-GD — 高等代数大作业",
      "type": "learning",
      "line": "学习",
      "lineClass": "learning",
      "path": "D:\\00_project\\20260527_ResearchGrill\\WZC_20260621_B-GD",
      "root": "research-grill",
      "status": "active",
      "goals": [],
      "progress": "0/0",
      "blocked": false,
      "lastProgress": "- 2026-06-29：**考前冲刺完成**。产出 3 份复习文档（从零脉络 + 抢分手册 + 例题大全）。覆盖计算 5 道、判断 12 道、证明 5 道、双线性型 3 道、极小多项式 3 道。WZC 通宵复习至 ~5:00，安排 8:30 起床。\n- 2026-06-21：完整 LaTeX 已生成（大作业），核心概念手推完毕，提交完成。",
      "lastActive": "2026-06-29T00:00:00+00:00"
    },
    {
      "id": "WZC_20260621_C-JH",
      "name": "WZC JH — 期末考试复习",
      "type": "study",
      "line": "研究",
      "lineClass": "study",
      "path": "D:\\00_project\\20260527_ResearchGrill\\WZC_20260621_C-JH",
      "root": "research-grill",
      "status": "active",
      "goals": [],
      "progress": "0/0",
      "blocked": false,
      "lastProgress": "- 模块 4/5 概念驱动（概念不通不做题）\n- 模块 2/3 问题驱动（先解卡点再刷题）\n- 三阶段：解卡点(1-3周) → 补空白(4-6周) → 演练(7-9周)",
      "lastActive": "2026-07-04T00:00:00+00:00"
    },
    {
      "id": "WZC_20260621_D-SF",
      "name": "WZC SF — 期末考试复习",
      "type": "study",
      "line": "研究",
      "lineClass": "study",
      "path": "D:\\00_project\\20260527_ResearchGrill\\WZC_20260621_D-SF",
      "root": "research-grill",
      "status": "active",
      "goals": [],
      "progress": "0/0",
      "blocked": false,
      "lastProgress": "- 项目初始化",
      "lastActive": "2026-06-21T00:00:00+00:00"
    },
    {
      "id": "WZC_20260704_Python2",
      "name": "WZC Python 二级 — 全国计算机等级考试备考",
      "type": "study",
      "line": "研究",
      "lineClass": "study",
      "path": "D:\\00_project\\20260527_ResearchGrill\\WZC_20260704_Python2",
      "root": "research-grill",
      "status": "active",
      "goals": [],
      "progress": "0/0",
      "blocked": true,
      "blockedDetail": "- 🔴 缺题库：NCRE 官网样题已有，需更多真题/模拟题\n- 🔴 公共基础 10 分完全空白（数据结构/算法/软件工程/数据库）\n- 考试具体日期待确认（预计 2026 年 9 月场次）",
      "lastProgress": "2026-07-04：**诊断完成（8模块对2）+ 8周复习计划出完**。模块1/3/4/5/7/8薄弱，公共基础全空白。计划已写入 docs/学习类/复习计划.md。\n2026-07-04：大纲就位 + 项目初始化完成。**考生基础偏薄，大强度练习为纲**。知识点清单 8 模块 × ~100 细化知识点对标 2025 大纲。",
      "lastActive": "2026-07-04T00:00:00+00:00"
    }
  ],
  "rootNSP": {
    "code-engineering": {
      "label": "学习",
      "progress": "- [研究] **WZC Platform — File://**（2026-07-05）：桌面 WZC_Workbench.bat 盘符修复（E→D）| 梓宸备机待部署\n- [研究] **WZC Platform — File://**（2026-07-05）：桌面 bat 盘符修复 — WZC_Workbench.bat 误写 E 盘，cd 失败后 Python 在桌面找 sc\n- [学习] **20260620_WZC_LearnAIBase — Python 3.10+**（2026-06-23）：✅ AI基础考试完成，梓宸反馈\"都会\"，复习资料有效 高代作业已提交 考试倒计时页面已部署（`考试倒计时.html`） \n- [研究] **WZC Platform — File://**（2026-06-22）：梓宸电脑故障排查 — 毛玻璃+光标卡死+充电失效→确认为GPU高负载触发过热保护，VS Code关闭GPU加速+清灰即可\n- [研究] **WZC Platform — File://**（2026-06-21）：WZC Platform深度适配 — 便签纸5指标(啃书中/新开辟/学习/项目/积累)+三色accent、100条数学笑\n- [研究] **WZC Platform — File://**（2026-06-21）：WZC Platform完整初始化 — scan.py适配、build.py修复、全部JS适配、黑板主题、悠悠20品牌、\n- [学习] **20260620_WZC_LearnAIBase — Python 3.10+**（2026-06-20）：材料全量盘点：PPT 15个pptx + 模拟题4道 + 参考文档2份 学生画像建立：ECNU数学系大一，NumPy还行\n- [研究] **20260620_WZC_SupplyChainTopology**（2026-06-20）：代码重构 — step1-4迁移到data_loader.load_graph()消重~70行；11个调试脚本归档到_a\n- [研究] **20260620_WZC_SupplyChainTopology**（2026-06-20）：11个py文件加中文注释+数学关系头（每文件开头写明\"和你学过的数学的关系\"表）。论文侧DBLP对照实验拉入（05_跨数\n- [研究] **20260620_WZC_SupplyChainTopology**（2026-06-20）：JSSC 路线确立。原 ACME 综述→JSSC 研究型。核心发现：二分图中度-三角形结构性正相关（筛除 338 企业后\n- [研究] **20260620_WZC_SupplyChainTopology**（2026-06-19）：W1脚本改造完成 — matplotlib→pyecharts，新增00_step_by_step教学版，两个HTML交\n- [研究] **20260620_WZC_SupplyChainTopology**（2026-06-19）：DN数据迁移完成 + 开放问题澄清（WZC有Python基础，数据已复制到data/）\n- [研究] **20260620_WZC_SupplyChainTopology**（2026-06-19）：项目背景梳理 — 确认方向F（供应链图分析）、DN数据字典、23篇ACME文献映射，NSP首次实质填充\n- [研究] **ME_MyResume — Python 3.10+**（2026-06-10）：[2026-06-10] 论文作者补完：39篇全部完成（已发表6+在审5篇）",
      "nextSteps": "",
      "blocked": false
    },
    "research-grill": {
      "label": "研究",
      "progress": "- [学习] **WZC JH — 期末考试复习**（2026-07-04）：模块 4/5 概念驱动（概念不通不做题）\n- [学习] **WZC Python 二级 — 全国计算机等级考试备考**（2026-07-04）：诊断完成（8模块对2）+ 8周复习计划出完。模块1/3/4/5/7/8薄弱，公共基础全空白。计划已写入 docs/学习类\n- [学习] **WZC Python 二级 — 全国计算机等级考试备考**（2026-07-04）：大纲就位 + 项目初始化完成。考生基础偏薄，大强度练习为纲。知识点清单 8 模块 × ~100 细化知识点对标 2025\n- [学习] **WZC B-GD — 高等代数大作业**（2026-06-29）：考前冲刺完成。产出 3 份复习文档（从零脉络 + 抢分手册 + 例题大全）。覆盖计算 5 道、判断 12 道、证明 5 \n- [学习] **WZC B-GD — 高等代数大作业**（2026-06-21）：完整 LaTeX 已生成（大作业），核心概念手推完毕，提交完成。\n- [学习] **WZC SF — 期末考试复习**（2026-06-21）：项目初始化",
      "nextSteps": "",
      "blocked": false
    }
  }
};
