"""Scan registered project roots and generate project-data.js."""
import json
import re
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PROJECTS_JSON = ROOT / "projects.json"
WZC_TYPES_JSON = ROOT / "wzc-types.json"
OUTPUT_JS = ROOT / "project-data.js"

# WZC: no student tracking
STUDENT_YEAR = {}

def load_wzc_types() -> dict[str, str]:
    """Load project type mapping from wzc-types.json."""
    if WZC_TYPES_JSON.exists():
        with open(WZC_TYPES_JSON, encoding="utf-8") as f:
            return json.load(f)
    return {}


def load_roots() -> list[dict]:
    with open(PROJECTS_JSON, encoding="utf-8") as f:
        config = json.load(f)
    return config.get("roots", [])


def find_projects(root_path: Path) -> list[Path]:
    """Find all immediate subdirectories containing CLAUDE.md under a root."""
    if not root_path.is_dir():
        return []
    projects = []
    for d in sorted(root_path.iterdir()):
        if not d.is_dir():
            continue
        # Skip hidden directories (.claude, .git, etc.) and template directories
        if d.name.startswith(".") or d.name in ("00_模板", "00_template"):
            continue
        if (d / "CLAUDE.md").exists():
            projects.append(d)
    return projects


def parse_nsp(filepath: Path, text: str | None = None) -> dict | None:
    """Parse memory/下次会话.md for dynamic status fields. Returns None if not found.
    Pass `text` to avoid redundant file read when caller already has the content."""
    if not filepath.exists():
        return None
    if text is None:
        text = filepath.read_text(encoding="utf-8")
    sections = _extract_sections(text.split("\n"))
    nsp: dict = {"_mtime": filepath.stat().st_mtime, "_text": text}
    # 当前状态
    status_text = sections.get("当前状态", "")
    if status_text:
        lines_s = status_text.strip().split("\n")
        first = lines_s[0].strip()
        if first in ("active", "done", "suspended"):
            nsp["status"] = first
            if len(lines_s) > 1:
                nsp["status_desc"] = "\n".join(lines_s[1:]).strip()
        else:
            nsp["status_desc"] = status_text.strip()
    # 阻塞: skip if starts with "无" or "- 无"
    blocked_section = sections.get("阻塞", "")
    blocked_clean = blocked_section.strip()
    if blocked_clean and not re.match(r"^[-–—]*\s*无\s*$", blocked_clean):
        nsp["blocked"] = True
        nsp["blocked_detail"] = blocked_clean
    else:
        nsp["blocked"] = False
    # 下一步
    next_text = sections.get("下一步", "")
    if next_text:
        nsp["next_steps"] = _parse_numbered_list(next_text)
    # 上次进度 / 本次完成 / 当前进度 (root NSP variants)
    # Standard progress section names (prefix match to allow suffixes like "当前进度（0612）")
    STD_PROGRESS = ("当前进度", "本次完成", "上次完成", "本次进展")
    progress_text = ""
    for std in STD_PROGRESS:
        for key, val in sections.items():
            if key.startswith(std) and val.strip():
                progress_text = val.strip()
                break
        if progress_text:
            break
    # Fallback: any section with bullet-list content = progress
    if not progress_text:
        for key, val in sections.items():
            val = val.strip()
            if val and (val.startswith("- ") or val.startswith("* ")):
                progress_text = val
                break
    if progress_text:
        nsp["last_progress"] = progress_text.strip()
    return nsp


def parse_claude_md(filepath: Path, root_cfg: dict = None) -> dict:
    """Parse a CLAUDE.md file into structured fields."""
    text = filepath.read_text(encoding="utf-8")
    lines = text.split("\n")

    result: dict = {}
    h1 = _extract_h1(lines)
    result["name"] = h1 if h1 else _dirname_to_name(filepath.parent.name)
    result["sections"] = _extract_sections(lines)
    result["tech"] = _extract_section_text(result["sections"], "技术栈")
    result["related"] = _extract_section_text(result["sections"], "关联项目")
    result["overview"] = result["sections"].get("项目概述", "")

    # Determine type: engineering or research
    # Priority: section-based > root label fallback
    if "核心目标与指标" in result["sections"]:
        result["type"] = "learning"
    elif "核心主张" in result["sections"]:
        result["type"] = "study"
    else:
        if "技术栈" in result["sections"]:
            result["type"] = "learning"
        elif any(k in result["sections"] for k in ("目标期刊", "当前阶段")):
            result["type"] = "study"
        else:
            # Fallback: use root label
            root_label = (root_cfg or {}).get("label", "")
            if "科研" in root_label:
                result["type"] = "study"
            else:
                result["type"] = "learning"

    # --- New template fields (v2) ---

    # 当前状态: first line = status enum, rest = description
    status_text = result["sections"].get("当前状态", "")
    if status_text:
        lines_status = status_text.strip().split("\n")
        first = lines_status[0].strip()
        desc = "\n".join(lines_status[1:]).strip() if len(lines_status) > 1 else ""
        if first in ("active", "done", "suspended"):
            result["status"] = first
            result["status_desc"] = desc
        else:
            result["status_desc"] = status_text.strip()

    # 阻塞: existence = blocked, content = detail
    blocked_section = result["sections"].get("阻塞", "")
    result["blocked"] = bool(blocked_section.strip())
    if result["blocked"]:
        result["blocked_detail"] = blocked_section.strip()

    # 下一步: parse numbered list
    next_text = result["sections"].get("下一步", "")
    if next_text:
        result["next_steps"] = _parse_numbered_list(next_text)

    # --- Type-specific ---

    if result["type"] == "learning":
        goals_text = result["sections"].get("核心目标与指标", "")
        result["goals"] = _parse_checklist(goals_text)
        if "status" not in result:
            total = len(result["goals"])
            done = sum(1 for g in result["goals"] if g["checked"])
            result["status"] = "done" if (total > 0 and done == total) else "active"
        cycle_match = re.search(r"\*\*开发周期\*\*[：:]\s*预估\s*(\d+.*)", result["sections"].get("核心目标与指标", ""))
        if cycle_match:
            result["cycle"] = cycle_match.group(1).strip()

    if result["type"] == "study":
        result["claims"] = _extract_section_text(result["sections"], "核心主张")
        if not result["claims"]:
            # Legacy: some projects use "核心问题" or "核心方向" instead
            result["claims"] = (
                result["sections"].get("核心问题", "") or
                result["sections"].get("核心方向", "")
            )
        stage_text = result["sections"].get("当前阶段", "")
        if stage_text:
            result["stage"] = stage_text.strip().split("\n")[0]
        else:
            result["stage"] = "构思"
        result["method"] = result["sections"].get("方法", "")
        target = result["sections"].get("目标期刊", "")
        if target:
            result["target"] = target.strip()
        # 推进清单: operational checklist for research projects
        checklist_text = result["sections"].get("推进清单", "")
        if checklist_text:
            result["goals"] = _parse_checklist(checklist_text)

    return result


def _dirname_to_name(dirname: str) -> str:
    """Convert directory name like '20260610_ME_MyPlatform' to 'ME_MyPlatform'."""
    # Strip leading date prefix YYYYMMDD_
    cleaned = re.sub(r"^\d{8}_", "", dirname)
    return cleaned


def _extract_h1(lines: list[str]) -> str:
    for line in lines:
        stripped = line.strip()
        if stripped.startswith("# ") and not stripped.startswith("## "):
            name = stripped[2:].strip()
            # Fallback: if H1 is just "CLAUDE.md", caller will use dirname
            if name.lower() in ("claude.md", ""):
                return ""
            # Remove long subtitles like " — 概述..."
            name = re.sub(r"\s*[-—]\s*.{30,}$", "", name)
            return name
    return ""


def _extract_sections(lines: list[str]) -> dict[str, str]:
    """Extract markdown sections (## headings) into a dict."""
    sections: dict[str, str] = {}
    current_heading: str | None = None
    current_content: list[str] = []

    for line in lines:
        stripped = line.strip()
        if stripped.startswith("## ") and not stripped.startswith("### "):
            if current_heading:
                sections[current_heading] = "\n".join(current_content).strip()
            current_heading = stripped[3:].strip()
            current_content = []
        elif current_heading:
            current_content.append(line)

    if current_heading:
        sections[current_heading] = "\n".join(current_content).strip()

    return sections


def _extract_section_text(sections: dict[str, str], key: str) -> str:
    """Extract content from a section; return first meaningful line if it's a single sentence."""
    content = sections.get(key, "")
    if not content:
        return ""
    # If it's a short paragraph (not a list), return it trimmed
    lines = [l.strip() for l in content.split("\n") if l.strip()]
    return "\n".join(lines)


def _parse_numbered_list(text: str) -> list[str]:
    """Parse '1. item' or '1) item' numbered list into array of strings."""
    items = []
    for line in text.split("\n"):
        line = line.strip()
        if not line:
            continue
        match = re.match(r"\d+[\.\)]\s*(.+)", line)
        if match:
            items.append(match.group(1).strip())
        elif items:
            items[-1] += " " + line
    return items


def _parse_checklist(text: str) -> list[dict]:
    """Parse '- [ ] item' or '- [x] item' checklist items."""
    items = []
    for line in text.split("\n"):
        match = re.match(r"-\s*\[([ xX])\]\s*(.+)", line)
        if match:
            items.append({
                "checked": match.group(1) in ("x", "X"),
                "text": match.group(2).strip(),
            })
    return items


def _classify_project(dirname: str, ptype: str) -> tuple[str, str]:
    """Classify a project into (label, css_class) aligned with CapabilityHub slide-01."""
    d = dirname.lower()
    # WZC-specific
    dl = dirname.lower()
    if "wzc" in dl:
        if any(k in dl for k in ("learn", "aibase", "exam")):
            return "学习", "learning"
        return "研究", "study"
    if ptype == "learning":
        eng_rules = [
            (["courseware", "coursekg", "algorithm", "animation", "slide"], "课件", "courseware"),
            (["digit", "digital", "waigaoqiao", "justinfo"], "数字化", "digital"),
            (["llm"], "大模型", "engine"),
            (["stumanage", "grounded", "requestpre", "demandforecast"], "管理", "mgmt"),
            (["me_", "hub", "resume", "myplatform", "bamhill", "capability"], "个人", "personal"),
        ]
        for keys, label, cls in eng_rules:
            if any(k in d for k in keys):
                return label, cls
        return "学习", "learning"
    else:
        research_codes = {
            "EC": "工程变更", "MQ": "制造质量", "BN": "流程瓶颈",
            "CW": "课件教学", "DN": "数字叙事", "SC": "航运安全",
            "BS": "商业智能", "HJ": "蒸馏", "JG": "教改",
            "KN": "知识网络", "TT": "工具", "XG": "相关", "XM": "项目",
        }
        prefix = dirname[:2].upper()
        if prefix in research_codes:
            return research_codes[prefix], "study"
        return "研究", "study"


def build_project_entry(dirpath: Path, root_config: dict, parsed: dict) -> dict:
    """Assemble a project-data.js entry from parsed CLAUDE.md data."""
    ptype = parsed.get("type", "learning")
    line_label, line_class = _classify_project(dirpath.name, ptype)
    if line_class != ptype and line_class in ("learning", "study"):
        ptype = line_class
    entry = {
        "id": dirpath.name,
        "name": parsed.get("name", dirpath.name),
        "type": ptype,
        "line": line_label,
        "lineClass": line_class,
        "path": str(dirpath.resolve()),
        "root": root_config.get("id", ""),
    }

    if parsed.get("overview"):
        entry["description"] = parsed["overview"].split("\n")[0][:200]

    if parsed.get("tech"):
        entry["tech"] = parsed["tech"]
    if parsed.get("related"):
        entry["related"] = parsed["related"]

    # Status
    if parsed["type"] == "learning":
        entry["status"] = parsed.get("status", "active")
        if parsed.get("status_desc"):
            entry["statusDesc"] = parsed["status_desc"]
        if "goals" in parsed:
            total = len(parsed["goals"])
            done = sum(1 for g in parsed["goals"] if g["checked"])
            entry["goals"] = parsed["goals"]
            entry["progress"] = f"{done}/{total}" if total > 0 else "0/0"
        if "cycle" in parsed:
            entry["cycle"] = parsed["cycle"]
    else:
        entry["stage"] = parsed.get("stage", "构思")
        if "claims" in parsed:
            entry["claims"] = parsed["claims"]
        if "method" in parsed:
            entry["method"] = parsed["method"]
        if "target" in parsed:
            entry["target"] = parsed["target"]
        if "goals" in parsed:
            total = len(parsed["goals"])
            done = sum(1 for g in parsed["goals"] if g["checked"])
            entry["goals"] = parsed["goals"]
            entry["progress"] = f"{done}/{total}" if total > 0 else "0/0"

    # Blocked
    entry["blocked"] = parsed.get("blocked", False)
    if parsed.get("blocked_detail"):
        entry["blockedDetail"] = parsed["blocked_detail"]

    # Next steps (from NSP or CLAUDE.md)
    if parsed.get("next_steps"):
        entry["nextSteps"] = parsed["next_steps"]

    # Last progress (from NSP)
    if parsed.get("last_progress"):
        entry["lastProgress"] = parsed["last_progress"]

    # Last activity: prefer NSP title date over file mtime (mtime unreliable due to batch ops)
    if parsed.get("_nsp_date"):
        entry["lastActive"] = parsed["_nsp_date"] + "T00:00:00+00:00"
    elif parsed.get("_nsp_mtime"):
        entry["lastActive"] = datetime.fromtimestamp(parsed["_nsp_mtime"], tz=timezone.utc).isoformat()

    return entry


def scan() -> dict:
    """Main scan: walk roots, parse projects, return PROJECT_DATA dict."""
    roots = load_roots()
    wzc_types = load_wzc_types()
    all_projects = []

    root_nsp_data = {}

    for root_cfg in roots:
        root_path = Path(root_cfg["path"])
        # Root NSP: blocked + nextSteps only. Progress is aggregated from sub-projects.
        root_nsp_path = root_path / "memory" / "下次会话.md"
        root_blocked = False
        root_next_steps = ""
        if root_nsp_path.exists():
            try:
                root_nsp = parse_nsp(root_nsp_path)
                if root_nsp:
                    root_blocked = root_nsp.get("blocked", False)
                    root_next_steps = root_nsp.get("next_steps", "")
            except Exception:
                pass

        project_dirs = find_projects(root_path)
        sub_progress_lines = []  # Single source: sub-project NSPs
        for d in project_dirs:
            # WZC: skip non-WZC projects for progress/rootNSP
            if "WZC" not in d.name and "MyResume" not in d.name:
                continue
            claude_md = d / "CLAUDE.md"
            nsp_md = d / "memory" / "下次会话.md"
            try:
                parsed = parse_claude_md(claude_md, root_cfg)
                # Read NSP text once, pass to parse_nsp to avoid redundant file IO
                nsp_text = None
                if nsp_md.exists():
                    nsp_text = nsp_md.read_text(encoding="utf-8")
                nsp = parse_nsp(nsp_md, text=nsp_text)
                if nsp:
                    parsed["_nsp_mtime"] = nsp["_mtime"]
                    if nsp.get("status"):
                        parsed["status"] = nsp["status"]
                    if nsp.get("status_desc"):
                        parsed["status_desc"] = nsp["status_desc"]
                    if nsp.get("blocked"):
                        parsed["blocked"] = True
                        parsed["blocked_detail"] = nsp.get("blocked_detail", "")
                    if nsp.get("next_steps"):
                        parsed["next_steps"] = nsp["next_steps"]
                    if nsp.get("last_progress"):
                        parsed["last_progress"] = nsp["last_progress"]
                        pname = parsed.get("name", d.name)
                        # Prefer date from NSP title line (use cached text)
                        title_date_match = re.search(r"(\d{4}-\d{2}-\d{2})", nsp_text.split("\n")[0] if nsp_text else "")
                        if title_date_match:
                            parsed["_nsp_date"] = title_date_match.group(1)
                        else:
                            mtime = datetime.fromtimestamp(nsp["_mtime"], tz=timezone.utc)
                            parsed["_nsp_date"] = mtime.strftime("%Y-%m-%d")
                        # Scan FULL NSP for dated entries: YYYY-MM-DD：text
                        # Lookahead must handle bullet-prefixed dates (e.g. "\n- 2026-06-11")
                        all_dated = re.findall(
                            r"(?:^|\n)[-–—*•\s]*(\d{4}-\d{2}-\d{2})[：:：]\s*(.+?)(?=\n(?:[-–—*•\s]*\d{4}-\d{2}-\d{2}|##\s|\- \[|\n\- ))",
                            nsp_text, re.DOTALL
                        )
                        # Also extract from section headers: ## 本次完成（2026-06-13）→ next bullet
                        sec_dated = re.findall(
                            r"#{2,3}\s+[^（(]+[（(](\d{4}-\d{2}-\d{2})[/\-\d]*[）)]\s*\n+[-–—*•]\s*(.+?)(?=\n(?:#{2,3}|[-–—*•\s]*\d{4}-\d{2}-\d{2}|[-–—*•]\s)|\n*\Z)",
                            nsp_text, re.DOTALL
                        )
                        all_dated.extend(sec_dated)
                        seen = set()
                        for d_str, text in all_dated:
                            text = re.sub(r"\s+", " ", text.strip()).strip()
                            text = re.sub(r"^#{1,3}\s*", "", text).replace("**", "").replace("- ", "").strip()
                            key = d_str + text[:30]
                            if text and key not in seen:
                                seen.add(key)
                                limit = 200 if text.startswith("[HE]") else 60
                                proj_type = wzc_types.get(d.name, parsed.get("type", "learning"))
                                type_tag = "学习" if proj_type == "learning" else "研究"
                                sub_progress_lines.append(
                                    f"- [{type_tag}] **{pname}**（{d_str}）：{text[:limit]}"
                                )
                        if not all_dated:
                            # Fallback: single entry from first line of progress
                            lp = nsp["last_progress"]
                            first_line = lp.strip().split("\n")[0]
                            first_line = re.sub(r"^#{1,3}\s*", "", first_line)
                            first_line = first_line.replace("**", "").replace("- ", "").strip()
                            proj_type = wzc_types.get(d.name, parsed.get("type", "learning"))
                            type_tag = "学习" if proj_type == "learning" else "研究"
                            sub_progress_lines.append(
                                f"- [{type_tag}] **{pname}**（{parsed['_nsp_date']}）：{first_line}"
                            )
                entry = build_project_entry(d, root_cfg, parsed)
                all_projects.append(entry)
            except Exception as e:
                fb_type = "study" if "科研" in root_cfg.get("label", "") else "learning"
                fb_label, fb_cls = _classify_project(d.name, fb_type)
                all_projects.append({
                    "id": d.name,
                    "name": d.name,
                    "type": fb_type,
                    "line": fb_label,
                    "lineClass": fb_cls,
                    "path": str(d.resolve()),
                    "root": root_cfg.get("id", ""),
                    "status": "active",
                    "error": str(e),
                })

        # rootNSP.progress = aggregated sub-project progress, sorted by date desc
        sub_progress_lines.sort(
            key=lambda x: (m.group(1) if (m := re.search(r"（(\d{4}-\d{2}-\d{2})）", x)) else "0000"),
            reverse=True
        )
        aggregated = "\n".join(sub_progress_lines)
        root_nsp_data[root_cfg["id"]] = {
            "label": root_cfg.get("label", ""),
            "progress": aggregated,
            "nextSteps": root_next_steps,
            "blocked": root_blocked,
        }
        # Sync: replace 当前进度 section in root NSP file
        if root_nsp_path.exists():
            content = root_nsp_path.read_text(encoding="utf-8")
            if "## 当前进度" in content:
                pattern = r"(## 当前进度[^\n]*\n)(?:(?!## )[^\n]*\n)*"
                new_content = re.sub(pattern, r"\1" + aggregated + "\n", content)
            else:
                new_content = content.rstrip() + "\n\n## 当前进度\n" + aggregated + "\n"
            if new_content != content:
                root_nsp_path.write_text(new_content, encoding="utf-8")

    # WZC: filter to relevant projects only
    all_projects = [p for p in all_projects if "WZC" in p.get("id","") or p.get("id") == "20260609_ME_MyResume"]
    # Apply type from wzc-types.json
    for p in all_projects:
        override = wzc_types.get(p.get("id", ""))
        if override:
            p["type"] = override
            p["line"] = "学习" if override == "learning" else "研究"
            p["lineClass"] = override

    return {
        "generated": datetime.now(timezone.utc).isoformat(),
        "projects": all_projects,
        "rootNSP": root_nsp_data,
    }


def write_js(data: dict) -> str:
    """Write PROJECT_DATA to project-data.js."""
    js_content = f"var PROJECT_DATA = {json.dumps(data, ensure_ascii=False, indent=2)};\n"
    OUTPUT_JS.write_text(js_content, encoding="utf-8")
    return str(OUTPUT_JS)






def main():
    roots = load_roots()
    data = scan()
    # WZC filter: only show WZC-related projects
    data["projects"] = [p for p in data["projects"] if "WZC" in p["id"]]

    outpath = write_js(data)
    
    print(f"Scanned {len(data['projects'])} projects → {outpath}")

    for p in data["projects"]:
        status = p.get("status") or p.get("stage", "?")
        print(f"  [{p['type'][:4]:4s}] {p['id']:45s} {status}")


if __name__ == "__main__":
    main()
