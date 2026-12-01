# Kurulum: tam otomatik Instagram paylaşımı

Bu adımlar **bir kez** yapılır. Sonrasında gönderiler Pazartesi, Çarşamba ve Cuma 12:00'de kendiliğinden paylaşılır.

## 1. Instagram hesabını hazırlayın
1. Instagram uygulaması → Profil → ☰ → *Hesap türü ve araçlar* → **Profesyonel hesaba geç → İşletme**.
2. Hesabı acentenin Facebook sayfasına (facebook.com/mardingezirehberi) bağlayın: *Meta Business Suite → Ayarlar → Hesaplar → Instagram hesapları → Bağla*.

## 2. Meta geliştirici uygulaması
1. https://developers.facebook.com → *Uygulamalarım → Uygulama oluştur* → kullanım: **"Instagram'da içerik yönetimi"** (ya da tür: *İşletme*).
2. Uygulamaya **Instagram** ürününü ekleyin (*Facebook Girişi ile Instagram API*).
3. Uygulama "Geliştirme" modunda kalabilir: hesabın sahibi uygulamada yönetici olduğu sürece kendi hesabına paylaşım için uygulama incelemesi gerekmez.

## 3. Süresi dolmayan erişim anahtarı (önerilen yol)
1. *Graph API Gezgini* (developers.facebook.com/tools/explorer) → uygulamanızı seçin → şu izinleri ekleyin:
   `instagram_basic`, `instagram_content_publish`, `pages_show_list`, `pages_read_engagement`, `business_management` → **Generate Access Token**.
2. *Erişim Anahtarı Hata Ayıklayıcı* (developers.facebook.com/tools/debug/accesstoken) → anahtarı yapıştırın → **Erişim Anahtarını Uzat** (60 günlük kullanıcı anahtarı).
3. Gezginde bu uzun ömürlü anahtarla `GET me/accounts` çalıştırın → acente sayfasının `access_token` değeri **süresi dolmayan sayfa anahtarıdır**. Bu, `IG_ACCESS_TOKEN` olacak.
4. Aynı yerde `GET <sayfa-id>?fields=instagram_business_account` → dönen `id` değeri `IG_USER_ID` olacak.

> Alternatif: *Meta Business Ayarları → Sistem Kullanıcıları* ile süresiz anahtar da oluşturulabilir.

## 4. Anahtarları GitHub'a girin (sohbete YAPIŞTIRMAYIN)
GitHub → `imsebuktekin/mardin-instagram` → *Settings → Secrets and variables → Actions → New repository secret*:
- `IG_ACCESS_TOKEN`
- `IG_USER_ID`

## 5. Görsellerin herkese açık olması
Instagram, görseli internetteki bir adresten kendisi indirir. Varsayılan olarak görseller bu deponun `raw.githubusercontent.com` adresinden verilir; bunun çalışması için **depo herkese açık (public) olmalıdır**. Depoda gizli bilgi yok: anahtarlar GitHub Secrets'tadır, WhatsApp numarası zaten sitede herkese açık.

Depo özel kalacaksa, görsellerin yükleneceği herkese açık bir adres `Settings → Variables → IMAGE_BASE_URL` olarak girilmelidir.

## 6. Deneme
*Actions → Instagram paylaşımı → Run workflow*:
- `dry_run` işaretli: hiçbir şey paylaşmadan kontrol eder.
- `date` = bir gönderi tarihi: o gönderiyi hemen paylaşır.

Paylaşım başarısız olursa GitHub, depo sahibine e-posta gönderir.
