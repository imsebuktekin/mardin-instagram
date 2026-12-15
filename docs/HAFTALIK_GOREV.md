# Haftalık içerik görevi

Amaç: **önümüzdeki günlerin gönderilerini** (her gün 12:00) hazırlayıp `main` dalına göndermek. Paylaşımı GitHub Actions kendisi yapar.

1. `CLAUDE.md` içindeki değişmez kuralları oku. Sonra `docs/KONU_HAVUZU.md`, `kaynak/acente.md` ve son 6 gönderinin `post.json` açıklamalarını oku (tekrar etme).
2. Hangi tarihlerin eksik olduğunu bul: bugünden itibaren 10 gün içindeki **her gün** için `posts/<tarih>/post.json` var mı? Yalnız eksik olanları hazırla. Var olan gönderilere (ör. acentenin videosundan hazırlanmış Reels) dokunma; o hafta onu "duygu/ilham" ya da "misafir" gönderisi say.
3. **Kategori dengesi (acente sahibinin talimatı, 7 Aralık 2026): gönderilerin %50'si yorum, %50'si içerik.** Her `post.json`'a `"kategori": "yorum"` ya da `"kategori": "icerik"` yaz. Son 6 gönderinin kategorisine bak ve yorum ile içerik sayısını eşitleyecek şekilde seç (günler arasında yorum ve içerik dönüşümlü gitsin).
   - **Yorum gönderisi:** kapak + 2-4 yorum kartı + `cta` (örnekler: `posts/2026-12-17`, `2026-12-18`, `2026-12-22`) ya da tek görselli tek yorum (`yorumsade`, örnek `posts/2026-12-20`). Kartlarda `yorum` (fotoğraflı) ve `yorumsade` (renkli, fotoğrafsız) şablonlarını dönüşümlü kullan. Misafir videosu (Reels) da yorum sayılır. Yorumlar yalnız `kaynak/yorumlar.md`'den, kelimesi kelimesine; "Kullanıldı" işaretli olanları 2 ay tekrar kullanma; kullandıklarını işaretle. Arka planda acentenin grup fotoğrafları (bulanık) kullanılabilir. Yorumlar biterse içerik gönderisi yap.
   - **İçerik gönderisi:** ilk gönderiler gibi bilgi ve fotoğraf ağırlıklı karusel; aşağıdaki konu dengesine göre.
   Konu seç (içerik gönderileri için). Denge:
   - 1 **tur/program** gönderisi (bir turu durak durak anlatan karusel),
   - 1 **bilgi/rehber** gönderisi (blog yazısından: gezilecek yer, ipucu, tarih, mevsim, yemek, alışveriş),
   - 1 **duygu/ilham** gönderisi (Mardin taşı, gün batımı, misafir anısı, "biliyor muydunuz").
   Mevsime ve yaklaşan özel günlere (bayram, yılbaşı, sömestr, Kültür Yolu Festivali, bienal) göre uyarla. Kullandığın konuyu `docs/KONU_HAVUZU.md` içinde "Kullanılanlar" bölümüne tarihle ekle.
4. Bilgiyi `kaynak/` altından al. Blog yazısını kelimesi kelimesine kopyalama, kendi cümlelerinle özetle. Emin olmadığın bilgiyi yazma.
5. Fotoğraf seç: önce `foto/tur/` (acentenin gönderdikleri; **`foto/tur/KATALOG.md`'yi oku**: ⛔ KULLANMA listesindekileri asla kullanma, yer adını yalnız ✅ olanlarda yaz, ≈ ve ? olanları yer adı vermeden kullan), sonra `foto/site/`. Haftada en az bir gönderide gerçek misafir/grup fotoğrafı kullan. Bir fotoğrafın neyi gösterdiğinden emin değilsen onu o yer için kullanma. Uygunu yoksa `liste` şablonu. Aynı fotoğrafı 3 hafta içinde kapakta tekrar kullanma. KATALOG.md'deki "📷 Fotoğrafçı hakkı" bölümündeki fotoğrafları kullanırsan açıklamaya fotoğrafçı satırını ekle.
6. `posts/<tarih>/post.json` yaz (`status: "hazir"`, `publish_at: "<tarih>T12:00:00+03:00"`), 1-7 slayt; karuselde son slayt `cta`.
   **Stil çeşitliliği (15 Aralık 2026 talimatı: "gönderiler tekdüze olmasın"):** son 3 gönderinin ilk slaytına bak, aynı şablonu tekrar kullanma. Kapak için seçenekler: `kapak`, `soz`, `tam` (tam ekran fotoğraf, cam kutulu yazı), `cerceve` (kâğıt zeminde polaroid), `ikili` (iki fotoğraf: önce/sonra, gündüz/gece), `kolaj` (1 büyük + 2 küçük foto), `rakam` (büyük sayı: tarih, yaş, km, puan). İç slaytlarda da `durak`, `tam`, `rakam`, `liste` karıştır. Renk temaları (`tema`): `gece`, `kum`, `kiremit`, `krem`; aynı gönderide değiştir. Örnekler: `posts/2026-12-19` (gece fotoğrafları), `posts/2026-12-21` (rakamlarla manastırlar).
7. Görselleri üret: `node tools/render.js posts/<tarih>` (gerekirse önce `npm ci`). Her gönderinin görsellerini **kendin aç ve bak**: taşan yazı, okunmayan kontrast, kötü kırpma varsa düzelt ve yeniden üret.
8. Açıklamayı yaz (kurallar CLAUDE.md'de): ilk satırda anahtar kelime, emoji, WhatsApp çağrısı, sonda en fazla 3 hashtag.
9. Kontrol: `python3 tools/publish.py validate` hatasız geçmeli.
10. Commit at ve `main` dalına gönder. Commit mesajı: `Gönderiler: <tarih1>, <tarih2>, <tarih3>`.
11. Son olarak `posts/` altında `status: "yayinlandi"` olmayan ve tarihi geçmiş gönderi varsa (paylaşım başarısız olmuş demektir) raporda belirt.
