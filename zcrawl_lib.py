# يجمع فهرس امتحانات «زاويتي» الرسمية (الصفوف ٥–١٢): الأقسام والعناصر والملفات وأحجامها
import re, json, sys, time, html, urllib.request
H = "https://home.moe.gov.om/"; UA = {"User-Agent": "Mozilla/5.0 (Linux; Android 14) manhaj-reader"}
def get(path, tries=4):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(H + path, headers=UA), timeout=60) as r:
                return r.read().decode("utf-8", "replace")
        except Exception as e:
            print("retry", path, e, flush=True); time.sleep(5 * (i + 1))
    return ""
def txt(h): return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", re.sub(r"<script[\s\S]*?</script>", " ", h or "")))).strip()
def main_part(t):
    t = re.sub(r"<!--[\s\S]*?-->", " ", t); i = t.find("<main"); return t[i:] if i >= 0 else t
LINK = re.compile(r'<a\b([^>]*)href="([^"]+)"([^>]*)>([\s\S]*?)</a>')
def zlist(path):
    h = main_part(get(path)); title = txt((re.search(r"<h1[^>]*>([\s\S]*?)</h1>", h) or [None, ""])[1])
    cats, items, pages, crumbs, seen = [], [], [], [], set()
    for m in LINK.finditer(h):
        href, inner, cls = m.group(2).lstrip("/"), m.group(4), m.group(1) + m.group(3)
        k = re.match(r"^ar/zawity/(\d+)/show/(\d+)$", href)
        if k:
            if href in seen: continue
            seen.add(href)
            t = txt((re.search(r"<h3[^>]*>([\s\S]*?)</h3>", inner) or [None, ""])[1]) or re.sub(r"\s*(تحميل|استماع)\s*\d+\s*مشاهدة\s*$", "", txt(inner))
            items.append({"c": int(k.group(1)), "id": int(k.group(2)), "t": t}); continue
        k = re.match(r"^ar/zawity/(\d+)$", href)
        if k:
            t = txt(inner)
            if re.search(r"breadcrumb|text-white", cls) or not re.search(r"ملف|ملفات", t):
                if "text-white" in cls: crumbs.append({"id": int(k.group(1)), "t": t})
                continue
            if href in seen: continue
            seen.add(href); n = re.search(r"(\d+)\s*ملف", t)
            cats.append({"id": int(k.group(1)), "t": re.sub(r"\s*\d+\s*ملف.*$", "", t).strip(), "n": int(n.group(1)) if n else None}); continue
        if re.match(r"^ar/zawity/\d+(/page/\d+|\?(page|p)=\d+)$", href) and href not in seen:
            seen.add(href); pages.append(href)
    return title, cats, items, pages, crumbs
def zshow(c, i):
    h = main_part(get("ar/zawity/%d/show/%d" % (c, i))); title = txt((re.search(r"<h1[^>]*>([\s\S]*?)</h1>", h) or [None, ""])[1])
    files, seen = [], set()
    for m in re.finditer(r'href="/?files/zawity/([A-Za-z0-9._-]+\.(pdf|mp3|m4a|wav|ogg))"', h, re.I):
        f = m.group(1)
        if f in seen: continue
        seen.add(f); ctx = txt(h[max(0, m.start() - 600):m.start()])[-120:]
        files.append({"f": f, "kind": "pdf" if f.lower().endswith(".pdf") else "audio", "ctx": ctx})
    return title, files
def size(f):
    try:
        req = urllib.request.Request(H + "files/zawity/" + f, headers=dict(UA, Range="bytes=0-0"))
        with urllib.request.urlopen(req, timeout=60) as r:
            cr = r.headers.get("Content-Range") or ""; return int(cr.split("/")[1]) if "/" in cr else int(r.headers.get("Content-Length") or 0)
    except Exception as e:
        print("size fail", f, e, flush=True); return 0
def size_url(u):
    try:
        req = urllib.request.Request(H + u, headers=dict(UA, Range="bytes=0-0"))
        with urllib.request.urlopen(req, timeout=60) as r:
            cr = r.headers.get("Content-Range") or ""; return int(cr.split("/")[1]) if "/" in cr else int(r.headers.get("Content-Length") or 0)
    except Exception as e:
        print("size fail", u, e, flush=True); return 0
