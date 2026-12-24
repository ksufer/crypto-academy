"""使用 Python 标准库检查讲义、内部课程链接和基础算例。"""

import hashlib
import math
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "site" / "js" / "data"


def check_lessons():
    curriculum = (DATA / "curriculum.js").read_text(encoding="utf-8")
    lessons = {
        path.stem: path.read_text(encoding="utf-8")
        for path in (ROOT / "site" / "content" / "lessons").glob("*.md")
    }
    sections = {}
    for lesson, text in lessons.items():
        assert f'"{lesson}"' in curriculum, f"未登记课程 {lesson}"
        headings = re.findall(r"^##\s+(\d\d)\s+\S", text, re.MULTILINE)
        assert headings and len(set(headings)) == len(headings), f"小节编号异常 {lesson}"
        sections[lesson] = set(headings)
    for lesson, text in lessons.items():
        for target, section in re.findall(r"\]\(#/learn/([\w-]+)(?:/(\d\d))?\)", text):
            assert target in sections, f"{lesson} 引用不存在的课程 {target}"
            assert not section or section in sections[target], f"{target} 缺少第 {section} 节"
        for asset in re.findall(r"\]\((content/labs/[^)]+)\)", text):
            assert (ROOT / "site" / asset).is_file(), f"找不到实验 {asset}"
    print(f"已检查 {len(lessons)} 讲、{sum(map(len, sections.values()))} 个小节及课内链接。")


def check_examples(filename, answers):
    source = (DATA / filename).read_text(encoding="utf-8")
    for question, answer in answers.items():
        pattern = rf'id: "{re.escape(question)}",(?:(?!\bid: ").)*?answerSha256: "([0-9a-f]{{64}})"'
        match = re.search(pattern, source, re.DOTALL)
        expected = hashlib.sha256(str(answer).encode()).hexdigest()
        assert match and match.group(1) == expected, f"{filename} 的 {question} 判分数据异常"
    print(f"{filename} 已通过 {len(answers)} 道独立复算。")


if __name__ == "__main__":
    check_lessons()
    check_examples("practice.js", {
        "p-m1-06": -1000 % 97,
        "p-m1-02": math.gcd(66528, 52920),
        "p-nt1-02": math.lcm(66528, 52920),
        "p-m1-07": ",".join(str(x) for x in range(35) if 14 * x % 35 == 21),
    })
    check_examples("exams.js", {
        "q4": pow(19, -1, 101),
        "q5": sum(12 * x % 18 == 6 for x in range(18)),
    })
