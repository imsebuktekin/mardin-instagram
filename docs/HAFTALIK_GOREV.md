# Haftalık içerik görevi

Amaç: **gelecek haftanın 3 gönderisini** (Pazartesi, Çarşamba, Cuma 12:00) hazırlayıp `main` dalına göndermek. Paylaşımı GitHub Actions kendisi yapar.

1. `CLAUDE.md` içindeki değişmez kuralları oku. Sonra `docs/KONU_HAVUZU.md`, `kaynak/acente.md` ve son 6 gönderinin `post.json` açıklamalarını oku (tekrar etme).
2. Hangi tarihlerin eksik olduğunu bul: bugünden itibaren 10 gün içindeki her Pzt/Çrş/Cum için `posts/<tarih>/post.json` var mı? Yalnız eksik olanları hazırla. Var olan gönderilere (ör. acentenin videosundan hazırlanmış Reels) dokunma; o hafta onu "duygu/ilham" ya da "misafir" gönderisi say.
3. Konu seç. Haftalık denge:
   - 1 **tur/program** gönderisi (bir turu durak durak anlatan karusel),
   - 1 **bilgi/rehber** gönderisi (blog yazısından: gezilecek yer, ipucu, tarih, mevsim, yemek, alışveriş),
   - Ayda en az 2 kez bir gönderiye `yorum` şablonuyla gerçek misafir yorumu ekle (`kaynak/yorumlar.md`; uydurma yok, metni değiştirme; kullandığını işaretle). Yorumlar biterse ekleme.
   - 1 **duygu/ilham** gönderisi (Mardin taşı, gün batımı, misafir anısı, "biliyor muydunuz").
   Mevsime ve yaklaşan özel günlere (bayram, yılbaşı, sömestr, Kültür Yolu Festivali, bienal) göre uyarla. Kullandığın konuyu `docs/KONU_HAVUZU.md` içinde "Kullanılanlar" bölümüne tarihle ekle.
4. Bilgiyi `kaynak/` altından al. Blog yazısını kelimesi kelimesine kopyalama, kendi cümlelerinle özetle. Emin olmadığın bilgiyi yazma.
5. Fotoğraf seç: önce `foto/tur/` (acentenin gönderdikleri; **`foto/tur/KATALOG.md`'yi oku**: ⛔ KULLANMA listesindekileri asla kullanma, yer adını yalnız ✅ olanlarda yaz, ≈ ve ? olanları yer adı vermeden kullan), sonra `foto/site/`. Haftada en az bir gönderide gerçek misafir/grup fotoğrafı kullan. Bir fotoğrafın neyi gösterdiğinden emin değilsen onu o yer için kullanma. Uygunu yoksa `liste` şablonu. Aynı fotoğrafı 3 hafta içinde kapakta tekrar kullanma. KATALOG.md'deki "📷 Fotoğrafçı hakkı" bölümündeki fotoğrafları kullanırsan açıklamaya fotoğrafçı satırını ekle.
6. `posts/<tarih>/post.json` yaz (`status: "hazir"`, `publish_at: "<tarih>T12:00:00+03:00"`), 3-7 slayt; ilk slayt `kapak` ya da `soz`, son slayt `cta`.
7. Görselleri üret: `node tools/render.js posts/<tarih>` (gerekirse önce `npm ci`). Her gönderinin görsellerini **kendin aç ve bak**: taşan yazı, okunmayan kontrast, kötü kırpma varsa düzelt ve yeniden üret.
8. Açıklamayı yaz (kurallar CLAUDE.md'de): ilk satırda anahtar kelime, emoji, WhatsApp çağrısı, sonda en fazla 3 hashtag.
9. Kontrol: `python3 tools/publish.py validate` hatasız geçmeli.
10. Commit at ve `main` dalına gönder. Commit mesajı: `Gönderiler: <tarih1>, <tarih2>, <tarih3>`.
11. Son olarak `posts/` altında `status: "yayinlandi"` olmayan ve tarihi geçmiş gönderi varsa (paylaşım başarısız olmuş demektir) raporda belirt.
