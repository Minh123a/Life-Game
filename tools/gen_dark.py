"""Sinh css/theme-dark.css từ các file CSS vốn viết cho nền sáng. Chạy lại sau khi sửa các file trong FILES: python3 tools/gen_dark.py"""
import colorsys, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
FILES = ["finance-hv", "finance-funds", "finance-app", "finance-soft", "finance-board", "finance-dash", "career", "knowledge", "health", "city"]
COLOR = re.compile(r"#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|(?<![-\w])(?:white|black)(?![-\w])")
PROP = re.compile(r"^(color|background(-color|-image)?|border(-(top|right|bottom|left))?(-color)?|outline(-color)?|fill|stroke|--[\w-]+)$")
TEXT_VAR = re.compile(r"ink|text|muted|--t$|--m$|--ft|--fm")
LINE_VAR = re.compile(r"rule|border|line|--bd|--fl")

def parse(c):
    if c == "white": return 1, 1, 1, 1
    if c == "black": return 0, 0, 0, 1
    if c[0] == "#":
        h = c[1:]
        if len(h) in (3, 4): h = "".join(x * 2 for x in h)
        v = [int(h[i:i + 2], 16) / 255 for i in range(0, len(h), 2)]
    else:
        n = [float(x) for x in re.findall(r"[\d.]+", c)]
        v = [x / 255 for x in n[:3]] + n[3:]
    return (*v[:3], v[3] if len(v) > 3 else 1)

def out(h, l, s, a):
    r, g, b = (round(x * 255) for x in colorsys.hls_to_rgb(h, l, s))
    return f"#{r:02x}{g:02x}{b:02x}" if a >= 1 else f"rgba({r},{g},{b},{a:g})"

def convert(c, kind):
    r, g, b, a = parse(c)
    h, l, s = colorsys.rgb_to_hls(r, g, b)
    neutral = max(r, g, b) - min(r, g, b) < .12
    if kind == "text":
        if l >= .62: return c
        return out(.62, .93 - l * .6, .18, a) if neutral else out(h, max(.72, l), s, a)
    if kind == "line":
        if neutral or l > .75: return "rgba(255,255,255,%g)" % (.1 if l > .7 else .22)
        return c
    if l < .7: return c
    if a < .3 and l > .95: return "rgba(255,255,255,%g)" % round(a * .35, 3)
    if neutral or l > .96: return out(.62, .115 + (1 - l) * .55, .28, a)
    return out(h, .2, min(s, .45), a)

def decls(body):
    res = []
    for d in re.split(r";(?![^(]*\))", body):
        if ":" not in d: continue
        p, v = (x.strip() for x in d.split(":", 1))
        if not PROP.match(p): continue
        if p.startswith("--"):
            if not COLOR.search(v): continue
            kind = "text" if TEXT_VAR.search(p) else "line" if LINE_VAR.search(p) else "bg"
        elif p in ("color", "fill", "stroke"): kind = "text"
        elif p.startswith("background"): kind = "bg"
        else: kind = "line"
        # Nền dùng màu mực (nút đậm, chữ trắng): ở nền tối đổi sang xanh nhấn để chữ vẫn đọc được.
        if kind == "bg" and not p.startswith("--"): v = re.sub(r"var\(--(ink|text|fhv-text)\)", "#3b5bdb", v)
        if p == "fill" and parse(COLOR.search(v)[0])[:3] == (1, 1, 1) if COLOR.fullmatch(v.split()[0]) else False: kind = "bg"
        res.append(f"{p}:{COLOR.sub(lambda m: convert(m[0], kind), v)}")
    return ";".join(res)

def split_sel(s):
    parts, depth, cur = [], 0, ""
    for ch in s:
        depth += ch in "([" ; depth -= ch in ")]"
        if ch == "," and not depth: parts.append(cur); cur = ""
        else: cur += ch
    return [p.strip() for p in parts + [cur] if p.strip()]

def prefix(s):
    if "data-theme" in s: return None
    if s == ":root" or s == "html": return "html[data-theme=dark]"
    if s.startswith(("html ", "html.", "html:")): return "html[data-theme=dark]" + s[4:]
    return "html[data-theme=dark] " + s

def walk(css):
    i, res = 0, []
    while (j := css.find("{", i)) >= 0:
        head = css[i:j].split(";")[-1].strip()
        depth, k = 1, j + 1
        while depth: depth += {"{": 1, "}": -1}.get(css[k], 0); k += 1
        body = css[j + 1:k - 1]
        if head.startswith(("@media", "@supports", "@container")):
            inner = walk(body)
            if inner: res.append(f"{head}{{\n{inner}\n}}")
        elif not head.startswith("@"):
            sels = [x for x in map(prefix, split_sel(head)) if x]
            d = decls(body)
            if sels and d: res.append(f"{','.join(sels)}{{{d}}}")
        i = k
    return "\n".join(res)

parts = ["/* TỰ SINH bởi tools/gen_dark.py, đừng sửa tay. Chỉnh riêng thì viết ở css/theme-dark-fix.css. */"]
for name in FILES:
    src = re.sub(r"/\*.*?\*/", "", (ROOT / f"css/{name}.css").read_text(encoding="utf-8"), flags=re.S)
    parts.append(f"/* {name} */\n{walk(src)}")
(ROOT / "css/theme-dark.css").write_text("\n".join(parts) + "\n", encoding="utf-8")
