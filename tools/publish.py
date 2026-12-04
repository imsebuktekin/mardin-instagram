#!/usr/bin/env python3
"""Instagram'a zamanı gelen gönderiyi paylaşır (Instagram Graph API, içerik yayınlama).

Kullanım:
  python3 tools/publish.py check              # anahtar ve hesap kontrolü
  python3 tools/publish.py due                # zamanı gelen gönderiyi paylaş
  python3 tools/publish.py post 2026-12-02    # belirli gönderiyi hemen paylaş
  --dry-run                                   # API'ye istek atmadan ne yapılacağını göster

Ortam değişkenleri (GitHub Actions gizli değerleri):
  IG_ACCESS_TOKEN  Uzun süreli erişim anahtarı (depoya ASLA yazılmaz)
  IG_USER_ID       Instagram işletme hesabının kimliği
İsteğe bağlı:
  GRAPH_HOST       graph.facebook.com (varsayılan) ya da graph.instagram.com;
                   anahtar "IG" ile başlıyorsa otomatik graph.instagram.com seçilir
  GRAPH_VERSION    varsayılan v23.0
  IMAGE_BASE_URL   görsellerin herkese açık adresi; verilmezse
                   https://raw.githubusercontent.com/<GITHUB_REPOSITORY>/<GITHUB_SHA>/
  WAIT_UNTIL_DUE   "1" ise zamanından en fazla 4 saat önce çalışan iş, saati bekler
"""
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
POSTS = ROOT / "posts"
TR = timezone(timedelta(hours=3))
MAX_HASHTAGS = 3


def env(name, default=None, required=False):
    v = os.environ.get(name, default)
    if isinstance(v, str):
        v = v.strip()
    if required and not v:
        sys.exit(f"HATA: {name} ortam değişkeni tanımlı değil (GitHub Secrets'a ekleyin).")
    if v and name == "IG_USER_ID" and not v.isdigit():
        sys.exit("HATA: IG_USER_ID yalnızca rakamlardan oluşmalı (ör. 17841400000000000). "
                 "Gizli değere tırnak, süslü parantez ya da birden çok satır yapıştırılmış; "
                 "GitHub Secrets'ta yalnız sayıyla güncelleyin.")
    if v and name == "IG_ACCESS_TOKEN" and any(c.isspace() or c in '"{}' for c in v):
        sys.exit("HATA: IG_ACCESS_TOKEN içinde boşluk, tırnak ya da satır sonu var; "
                 "yalnız anahtarın kendisini (EAA… ile başlayan tek parça) yapıştırın.")
    return v


def graph_base():
    token = env("IG_ACCESS_TOKEN", "")
    host = env("GRAPH_HOST") or ("graph.instagram.com" if token.startswith("IG") else "graph.facebook.com")
    return f"https://{host}/{env('GRAPH_VERSION', 'v23.0')}"


def api(method, path, params=None):
    params = dict(params or {})
    params["access_token"] = env("IG_ACCESS_TOKEN", required=True)
    url = f"{graph_base()}/{path.lstrip('/')}"
    data = None
    if method == "GET":
        url += "?" + urllib.parse.urlencode(params)
    else:
        data = urllib.parse.urlencode(params).encode()
    req = urllib.request.Request(url, data=data, method=method)
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.loads(r.read().decode())
        except urllib.error.HTTPError as e:
            body = e.read().decode(errors="replace")
            if e.code >= 500 and attempt < 3:
                time.sleep(5 * (attempt + 1))
                continue
            # anahtarı loglara sızdırma
            sys.exit(f"API hatası {e.code} ({method} {path}): {body}")
        except urllib.error.URLError as e:
            if attempt < 3:
                time.sleep(5 * (attempt + 1))
                continue
            sys.exit(f"Ağ hatası ({method} {path}): {e}")


def load(d):
    f = POSTS / d / "post.json"
    return f, json.loads(f.read_text(encoding="utf-8"))


def validate(d, post):
    cap = post.get("caption", "")
    tags = [w for w in cap.split() if w.startswith("#")]
    errs = []
    if not cap.strip():
        errs.append("açıklama boş")
    if len(cap) > 2200:
        errs.append(f"açıklama çok uzun ({len(cap)} > 2200)")
    if len(tags) > MAX_HASHTAGS:
        errs.append(f"hashtag sayısı {len(tags)} > {MAX_HASHTAGS}")
    if post.get("type") == "reel":
        v = post.get("video") or ""
        vp = POSTS / d / v
        if not v or not vp.exists():
            errs.append("video yok (önce: node tools/reel.js <video> posts/<tarih>)")
        elif not v.lower().endswith(".mp4"):
            errs.append("Reels videosu MP4 olmalı")
        elif vp.stat().st_size > 95 * 1024 * 1024:
            errs.append("video 95 MB'tan büyük (GitHub sınırı)")
        if post.get("cover") and not (POSTS / d / post["cover"]).exists():
            errs.append(f"kapak dosyası yok: {post['cover']}")
        if errs:
            sys.exit(f"{d} paylaşılamaz: " + "; ".join(errs))
        return
    imgs = post.get("images") or []
    if not imgs:
        errs.append("görsel yok (önce: node tools/render.js posts/<tarih>)")
    if len(imgs) > 10:
        errs.append("karuselde en fazla 10 görsel olabilir")
    for i in imgs:
        p = POSTS / d / i
        if not p.exists():
            errs.append(f"görsel dosyası yok: {i}")
        elif not i.lower().endswith((".jpg", ".jpeg")):
            errs.append(f"Instagram yalnız JPEG kabul eder: {i}")
        elif p.stat().st_size > 8 * 1024 * 1024:
            errs.append(f"görsel 8 MB'tan büyük: {i}")
    if errs:
        sys.exit(f"{d} paylaşılamaz: " + "; ".join(errs))


def image_url(d, name):
    base = env("IMAGE_BASE_URL")
    if not base:
        repo, sha = env("GITHUB_REPOSITORY"), env("GITHUB_SHA")
        if not (repo and sha):
            sys.exit("IMAGE_BASE_URL ya da GITHUB_REPOSITORY/GITHUB_SHA gerekli.")
        base = f"https://raw.githubusercontent.com/{repo}/{sha}/"
    return base.rstrip("/") + f"/posts/{d}/{name}"


def check_public(url):
    try:
        with urllib.request.urlopen(urllib.request.Request(url, method="HEAD"), timeout=30) as r:
            return r.status == 200
    except Exception:
        return False


def wait_container(cid, tries=40):
    for _ in range(tries):
        st = api("GET", cid, {"fields": "status_code,status"})
        code = st.get("status_code")
        if code == "FINISHED":
            return
        if code in ("ERROR", "EXPIRED"):
            sys.exit(f"Medya hazırlanamadı ({cid}): {st}")
        time.sleep(5)
    sys.exit(f"Medya hazırlama zaman aşımı: {cid}")


def publish(d, dry=False):
    f, post = load(d)
    validate(d, post)
    if post.get("status") == "yayinlandi":
        print(f"{d} zaten yayınlanmış, atlanıyor.")
        return False
    reel = post.get("type") == "reel"
    urls = [image_url(d, post["video"])] if reel else [image_url(d, i) for i in post["images"]]
    print(f"→ {d}: {'Reels videosu' if reel else str(len(urls)) + ' görsel'}, {len(post['caption'])} karakter açıklama")
    if dry:
        for u in urls:
            print("   ", u)
        return False
    if not check_public(urls[0]):
        sys.exit(
            f"Görsel herkese açık değil: {urls[0]}\n"
            "Instagram görseli bu adresten indirmek zorunda. Depoyu herkese açık yapın "
            "ya da IMAGE_BASE_URL ile başka bir herkese açık adres verin."
        )
    uid = env("IG_USER_ID", required=True)
    dup = already_posted(uid, post["caption"])
    if dup:
        print(f"! {d} zaten Instagram'da var ({dup.get('permalink')}); tekrar paylaşılmıyor.")
        mark_published(f, post, dup.get("id"), dup.get("permalink", ""))
        return False
    if reel:
        params = {"media_type": "REELS", "video_url": urls[0], "caption": post["caption"],
                  "share_to_feed": "true"}
        if post.get("cover"):
            params["cover_url"] = image_url(d, post["cover"])
        cid = api("POST", f"{uid}/media", params)["id"]
        wait_container(cid, tries=120)  # video işleme 10 dakikaya kadar sürebilir
    elif len(urls) == 1:
        cid = api("POST", f"{uid}/media", {"image_url": urls[0], "caption": post["caption"]})["id"]
    else:
        children = []
        for u in urls:
            c = api("POST", f"{uid}/media", {"image_url": u, "is_carousel_item": "true"})["id"]
            children.append(c)
        for c in children:
            wait_container(c)
        cid = api("POST", f"{uid}/media", {
            "media_type": "CAROUSEL", "children": ",".join(children), "caption": post["caption"]})["id"]
    wait_container(cid)
    # Son kontrol: bekleme sırasında başka bir iş paylaştıysa yayınlama
    dup = already_posted(uid, post["caption"])
    if dup:
        print(f"! {d} bu arada başka bir işte paylaşılmış ({dup.get('permalink')}); atlanıyor.")
        mark_published(f, post, dup.get("id"), dup.get("permalink", ""))
        return False
    mid = api("POST", f"{uid}/media_publish", {"creation_id": cid})["id"]
    link = api("GET", mid, {"fields": "permalink"}).get("permalink", "")
    mark_published(f, post, mid, link)
    print(f"✓ Yayınlandı: {link or mid}")
    return True


def mark_published(f, post, mid, link):
    post["status"] = "yayinlandi"
    post["published"] = {"media_id": mid, "permalink": link,
                         "at": datetime.now(TR).isoformat(timespec="seconds")}
    f.write_text(json.dumps(post, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def already_posted(uid, caption):
    """Aynı açıklamayla son 4 günde paylaşılmış gönderi varsa onu döndürür (çift paylaşım önlemi)."""
    want = " ".join(caption.split())
    res = api("GET", f"{uid}/media", {"fields": "id,caption,permalink,timestamp", "limit": "15"})
    since = datetime.now(timezone.utc) - timedelta(days=4)
    for m in res.get("data", []):
        ts = m.get("timestamp", "")
        try:
            when = datetime.strptime(ts, "%Y-%m-%dT%H:%M:%S%z")
        except ValueError:
            continue
        if when >= since and " ".join((m.get("caption") or "").split()) == want:
            return m
    return None


def due_posts(now):
    out = []
    for f in sorted(POSTS.glob("*/post.json")):
        p = json.loads(f.read_text(encoding="utf-8"))
        if p.get("status") != "hazir":
            continue
        at = datetime.fromisoformat(p["publish_at"])
        out.append((at, f.parent.name))
    return out


def run_due(dry=False):
    now = datetime.now(TR)
    items = due_posts(now)
    if env("WAIT_UNTIL_DUE") == "1":
        soon = [at for at, _ in items if now < at <= now + timedelta(hours=4)]
        if soon:
            wait = (min(soon) - now).total_seconds()
            print(f"Paylaşım saatine {int(wait)} sn var, bekleniyor…")
            if not dry:
                time.sleep(max(0, wait))
            now = datetime.now(TR)
    ready = [(at, d) for at, d in items if at <= now]
    if not ready:
        nxt = min((at for at, _ in items), default=None)
        print("Zamanı gelen gönderi yok." + (f" Sıradaki: {nxt.isoformat()}" if nxt else
              " UYARI: sırada hazır gönderi kalmadı!"))
        return
    # Kaçırılmış eski gönderiler yığılmasın: her çalışmada yalnız en yenisi paylaşılır,
    # 3 günden eski kaçırılmışlar "atlandi" olarak işaretlenir.
    ready.sort()
    at, d = ready[-1]
    for old_at, old_d in ready[:-1]:
        if now - old_at > timedelta(days=3):
            f, p = load(old_d)
            p["status"] = "atlandi"
            f.write_text(json.dumps(p, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            print(f"! {old_d} zamanı çok geçtiği için atlandı.")
    publish(d, dry)


def check():
    uid = env("IG_USER_ID", required=True)
    me = api("GET", uid, {"fields": "username,media_count"})
    print(f"✓ Hesap: @{me.get('username')} ({me.get('media_count')} gönderi)")
    try:
        lim = api("GET", f"{uid}/content_publishing_limit", {"fields": "quota_usage,config"})
        print("  Yayın kotası:", json.dumps(lim.get("data", lim), ensure_ascii=False))
    except SystemExit as e:
        print("  (kota okunamadı)", e)


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    dry = "--dry-run" in sys.argv
    cmd = args[0] if args else "due"
    if cmd == "check":
        check()
    elif cmd == "due":
        run_due(dry)
    elif cmd == "post" and len(args) == 2:
        publish(args[1], dry)
    elif cmd == "validate":
        for f in sorted(POSTS.glob("*/post.json")):
            d = f.parent.name
            validate(d, json.loads(f.read_text(encoding="utf-8")))
            print("✓", d)
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main()
