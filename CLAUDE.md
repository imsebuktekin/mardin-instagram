# Mardin Gezi Rehberim · Instagram otomasyonu

Bu depo, yerel tur acentesi **Mardin Gezi Rehberim (Nocturnal Travel Agency)** için **@mardinturu** Instagram hesabının içerik üretim ve otomatik paylaşım hattıdır. Tüm metinler ve iletişim Türkçedir.

- Haftalık içerik görevi: **docs/HAFTALIK_GOREV.md** dosyasını oku ve adım adım uygula.
- Acente bilgileri: `kaynak/acente.md`. Tur programları: `kaynak/turlar/`. Blog yazıları: `kaynak/blog-yazilari.txt`.
- Konu havuzu ve kullanılan konular: `docs/KONU_HAVUZU.md`.
- Görsel üretimi: `node tools/render.js posts/<tarih>` (şablonlar `tools/render.js` içinde; kapak, durak, liste, soz, yorum, cta; çeşitlilik için tam, cerceve, ikili, kolaj, rakam, yorumsade ve renk temaları gece/kum/kiremit/krem). Misafir yorumları: `kaynak/yorumlar.md` (yalnız oradaki gerçek yorumlar, kelimesi kelimesine).
- Video (Reels): `node tools/reel.js <video> posts/<tarih>`: dikey 1080×1920, sıcak filtre, logo filigranı, alt bant, WhatsApp kapanış kartı. Ham videolar depoya konmaz, yalnız işlenmiş `reel.mp4`.
- Paylaşım: `.github/workflows/publish.yml` (her gün 12:00 TR) ve `tools/publish.py`.
- Kimlik bilgileri (IG_ACCESS_TOKEN, IG_USER_ID) depoya ASLA yazılmaz; GitHub Actions gizli değerlerindedir.

## Değişmez içerik kuralları (acente sahibinin talimatı)

1. **Her gün 1 gönderi** (15 Aralık 2026'dan itibaren), saat **12:00** (`publish_at`: `YYYY-MM-DDT12:00:00+03:00`).
2. **Hashtag en fazla 3 tane**, açıklamanın en sonunda. Her zaman `#mardinturu` olsun; diğer ikisi konuya göre şunlardan: `#mardinturları`, `#mardingezisi`, `#midyatturu`, `#butikmardinturu`, `#mardingezilecekyerler`, `#güneydoğuturu`. Haftada 2-3 gönderide bunlardan birinin yerine **`#GoMardin`** (Mardin'in resmî tanıtım hesabı @gomardin, bu etiketle paylaşılan fotoğrafları öne çıkarıyor; acente sahibi onayladı, 19 Aralık 2026), tercihen acentenin ya da Feyzi Çölgeçen'in güzel Mardin fotoğraflarının olduğu gönderilerde.
3. **Anahtar kelimeler hem açıklamaya hem hashtag'e gömülür.** İlk satırda (ilk 125 karakter) en az bir ana anahtar kelime geçsin. Ana kelimeler: *Mardin turu, Mardin turları, Mardin turu fiyatları, Midyat turu, butik Mardin turu, Mardin gezisi, günübirlik Mardin turu, Mardin Midyat turu, Mardin'de gezilecek yerler*. Doğal cümle içinde kullan, art arda doldurma.
4. **Fiyat yazılmaz.** Her açıklamada fiyat için WhatsApp'a yönlendir: `💬 Fiyat ve rezervasyon için WhatsApp: 0532 479 70 47`.
5. **Emoji kullan**: paragraf ve madde başlarında, abartmadan.
6. **Rakip marka/acente/tur firması adı ASLA yazılmaz** (ne açıklamada ne görselde).
7. **Hedef kitle:** 25-65 yaş, kültür turu meraklıları. Hitap **"siz"**, sıcak, bilgili, yerel rehber ağzından. Argo ve abartılı satış dili yok.
8. Bilgiler `kaynak/` altındaki site içeriğine dayanır. **Tarihî bilgi uydurma**; emin olmadığın tarih/sayıyı yazma.
9. **Fotoğraflar:** önce `foto/` altındaki gerçek tur fotoğrafları. Bir fotoğrafı yalnızca gerçekten gösterdiği yer için kullan (yanlış yer etiketi yok). Uygun fotoğraf yoksa fotoğrafsız şablon (`liste`, `cta`) kullan. Yapay zekâ ile üretilmiş görsel gerçek tur fotoğrafı gibi sunulmaz. **Yapay zekâ görseli serbest** (acente sahibinin izni, 25 Aralık 2026): uygun gerçek fotoğraf yoksa gönderide en fazla gerçek fotoğraf sayısı kadar (ör. 2 gerçek + 2 yapay). `foto/yapay/` altına kaydedilir; render.js bu slaytlara "Temsilî görsel · yapay zekâ" etiketini kendisi koyar, açıklamaya da `🎨 "Temsilî görsel" yazan kareler yapay zekâ ile üretildi.` satırı eklenir. Kullanım: el işi, yemek, ürün yakın çekimi, genel atmosfer. Belirli bir yapı (Kasımiye, Deyrulzafaran vb.) yalnız açıkça çizim/illüstrasyon tarzında üretilir, fotoğraf gibi değil; çünkü misafir gerçekte olmayan bir detay beklemesin. Misafir, rehber ya da yorum görseli üretilmez.
10. Görseller 1080×1350 JPEG, karuselde en fazla 10 slayt; karuselde son slayt her zaman `cta` (WhatsApp). Tek görselli gönderi de olabilir (cta slaytı gerekmez, açıklamada WhatsApp satırı yine olur).
11. Açıklama 2.200 karakteri geçmez; ideal 600-1.000 karakter.
12. **Tekdüzelik yok** (acente sahibinin talimatı, 15 Aralık 2026): art arda iki gönderi aynı kapak şablonuyla ve aynı görünümle başlamaz; şablonları ve renk temalarını dönüşümlü kullan.
13. **Ulu Cami'ye ara** (acente sahibinin talimatı, 20 Aralık 2026: "Ulu Cami'nin suyunu çıkardın"): **15 Ocak 2027'ye kadar** hiçbir gönderide Ulu Cami fotoğrafı (minare, kubbe, uzaktan görünse bile ana konu olacak şekilde) ve Ulu Cami konusu yok. Sonrasında en fazla **10 gönderide 1**. Kapak ve CTA arka planları dahil. KATALOG.md'de "Ulu Cami" geçen fotoğraflar bu kurala tabidir.

## Gönderi dosya biçimi

`posts/<YYYY-MM-DD>/post.json` (örnek: `posts/2026-12-04/post.json`):
`date`, `publish_at`, `status` (`taslak` → `hazir` → `yayinlandi` / `atlandi`), `type` (`carousel` ya da `reel`), `caption`, `images` (render.js yazar), `slides`.
Reels gönderisinde `images`/`slides` yerine `video: "reel.mp4"` ve `cover: "kapak.jpg"` bulunur (örnek: `posts/2026-12-09/post.json`).
Yalnız `status: "hazir"` olan gönderiler paylaşılır.
