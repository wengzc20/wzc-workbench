# WZC Platform — File://

个人超级工作台：扫描 WZC 项目根目录，将 CLAUDE.md 元数据解析为结构化数据，并在深色黑板主题的静态 HTML 仪表板中渲染所有内容。

## Commands

```bash
python scan.py       # 重新扫描所有项目并生成 project-data.js
python build.py      # 运行扫描 + 将所有 src/*.js 内联到 workbench.html
python pack.py       # 构建 WZC_部署包.zip 用于分发
open-workbench.bat   # 在浏览器中打开 workbench.html
```

## Project Structure

```
scan.py             # 扫描 projects.json 中注册的根目录，解析 CLAUDE.md → project-data.js
build.py            # 运行 scan + 内联 src/*.js 到 workbench.template.html → workbench.html
pack.py             # 打包部署 zip
projects.json       # 根目录配置（学习/研究两个区）
wzc-types.json      # 项目类型覆盖（learning/study）
src/
  state.js          # AppState 单例：管理 daily/todos/review/accumulation 状态
  app.js            # 应用控制器：事件分发、DOM 更新、初始化
  util.js           # 共享工具（html 转义等）
  render/
    topbar.js       # 顶栏：日期、数学笑话轮播、导航按钮
    daily.js        # 左列每日循环：审查、待办、便签摘要
    cards.js        # 项目卡片 + 分区（学习区/研究区）
    panels.js       # 右侧面板：知识库、积累、HE 日志
docs/              # 架构设计日志
memory/            # NSP（下次会话）文件 + 经验教训
```

## Architecture

纯静态 SPA：`scan.py` 解析子项目 CLAUDE.md → 生成 `project-data.js` → `build.py` 将所有 `src/*.js` 内联到 `workbench.template.html` → 产出单文件 `workbench.html`（双击即开）。所有运行时状态保存在 `localStorage` 中（`wzc_` 前缀）。无后端、无构建工具、无 npm。

详细架构见 @docs/开发类/方案架构设计过程.md

## Conventions

- localStorage 键使用 `wzc_` 前缀（`wzc_daily`、`wzc_accumulation`、`wzc_tomorrow_plan`）
- 渲染函数以 `render` 为前缀（`renderDailyLoop`、`renderCard`、`renderTopbar`）
- 所有 JS 使用 `'use strict'`；模块用 IIFE 封装（`var AppState = (function(){ ... })()`）
- CLAUDE.md 标题名必须与 scan.py 解析器匹配（"技术栈"、"当前状态"、"阻塞"、"下一步"、"核心目标与指标"）
- 项目分类：学习（工程/编码，有清单+开发周期）vs 研究（学术研究，有主张+阶段+目标期刊）

## Boundaries

- `logs/` — shell 会话原始转储，不提交
- `.gstack/` — 内部图数据库，勿改
- 禁止提交 `.env` / `credentials.*`
- `workbench.html` 和 `project-data.js` 是构建产物，由 build.py 生成覆盖

## Reference Documents

- 进度与状态：@memory/下次会话.md — 当前状态/阻塞/下一步（每次会话更新）
- 架构详情：@docs/开发类/方案架构设计过程.md
- 通用规范：全局 `~/.claude/CLAUDE.md`
