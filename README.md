# @mardinturu Instagram otomasyonu

Mardin Gezi Rehberim için haftada 3 Instagram gönderisi (Pzt/Çrş/Cum 12:00) üreten ve otomatik paylaşan depo.

- Kurallar: [CLAUDE.md](CLAUDE.md)
- İlk kurulum (Instagram anahtarı): [docs/KURULUM.md](docs/KURULUM.md)
- Haftalık içerik görevi: [docs/HAFTALIK_GOREV.md](docs/HAFTALIK_GOREV.md)
- Gönderiler: `posts/<tarih>/` (görseller + `post.json` içindeki açıklama)

```bash
npm ci                                   # yazı tipleri ve bağımlılıklar
node tools/render.js posts/2026-12-04    # görselleri üret
python3 tools/publish.py validate        # kuralları denetle
```
