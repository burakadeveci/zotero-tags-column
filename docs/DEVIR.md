# Devir notu: Tags Column

Son güncelleme: 16.12.2026. Ajan kuralları [CLAUDE.md](../CLAUDE.md) dosyasında,
mimari [README.md](../README.md) dosyasında ve kaynak dosyaların başındaki
açıklamalarda.

## Durum

| Konu                      | Durum                                                                                |
| ------------------------- | ------------------------------------------------------------------------------------ |
| Sürüm                     | 0.3.0 (`package.json`)                                                               |
| ID                        | `tags-column@burakadeveci.github.io` (eskiden `toolbar-tag-filter@…`)                |
| Test edilen Zotero        | 9.0.6, Windows. Zotero 7 ve 8 bildirilmiş ama hiç test edilmedi.                     |
| Testler                   | 8 test (`test/*.test.ts`), gerçek bir Zotero içinde koşar                            |
| Kullanıcının Zotero'sunda | **Kurulu**, 18.09.2026'dan beri                                                      |
| Yayın                     | Yok. Hiç tag ya da release atılmadı; `update_url` derlemede doldurulur.              |
| Depo                      | GitHub'da **gizli**: `burakadeveci/zotero-tags-column`                               |
| CI                        | Her push'ta lint + build + test (`ci.yml`). İlk koşu (15.12.2026) tamamen yeşil.     |
| Kardeş depo               | [zotero-column-filters](https://github.com/burakadeveci/zotero-column-filters) 0.1.1 |

## Geçmiş

- **16.09.2026:** İş `zotero-toolbar-tag-filter` olarak başladı: arama
  kutusunun yanında, onay kutulu etiket listesi açan bir filtre ikonu (0.1–0.2).
  Kullanıcı ardından etiketlerin, Başlık ve Oluşturan gibi bir sütun olarak
  görünmesini istedi. İsteyen sütunu açacak, istemeyen açmayacak; en önemlisi
  sütuna göre sıralama yapılabilmesi.
- **17.09.2026, 0.3.0:** Kullanıcı arama kutusundaki filtreyi kaldırttı
  ("onunla işimiz kalmadı"). Depo yeniden adlandırıldı. Filtreleme ayrı bir
  depoya taşındı: sütun resmi API ile sağlam, filtre iç yapılara bağlı ve
  kırılgan. Kullanıcı eski eklentiyi kaldırıp yenisini kurdu.
- **15.12.2026:** İlk commit atıldı. Bu tarihe kadar depoda hiç commit yoktu.
- **16.12.2026:** Bu devir notları eklendi ve depo GitHub'a gizli olarak gönderildi.

Asıl geliştirme sohbeti (16–17.09) Claude Code'un 30 günlük otomatik
temizliğinde silindi. Geriye yalnızca kullanıcının kendi mesajları kaldı. Bu
sohbet ve not malzemesi kullanıcının bilgisayarında, depoların bir üst
klasöründe `_devir\` altında duruyor. Kişisel bilgi içerdiği için GitHub'a
konmadı. Eski arama kutusu filtresinin kodu saklanmadı.

## Açık işler

1. Kardeş deponun CI testi kırmızı (onun `docs/DEVIR.md` dosyasında). Bu depo
   etkilenmiyor.
2. Dependabot (`.github/dependabot.yml`) push'tan hemen sonra iki PR açtı:
   `@types/node` 24 → 26 (major) ve 5 küçük güncelleme. İkisi de birleştirilmedi.
   Kullanıcı istemezse Dependabot kapatılabilir. PR'ları sormadan birleştirme.
3. Zotero 7/8 testi ya da `strict_min_version` değerini yükseltme kararı.
4. Yayın istenirse önce depo herkese açık olmalı. Gizli depoda `update.json`
   indirilemez. `release.yml` yalnızca `v*` tag'iyle tetiklenir.

## Yeni makinede kurulum

1. `git clone https://github.com/burakadeveci/zotero-tags-column.git`
   (kardeş depoyu da yanına klonla), ardından `npm install`.
2. `.env.example` dosyasını `.env` olarak kopyala ve doldur:
   - `ZOTERO_PLUGIN_ZOTERO_BIN_PATH`: `zotero.exe` dosyasının yolu. Bu
     makinede `%LOCALAPPDATA%\Zotero\zotero.exe`.
   - `ZOTERO_PLUGIN_PROFILE_PATH` ve `ZOTERO_PLUGIN_DATA_DIR`: **ayrı** iki
     klasör. Bu makinede `<üst klasör>\zotero-dev\tags-column\profile` ve
     `...\data` kullanıldı. Klasörleri boş olarak önceden oluştur.
   - `ZOTERO_PLUGIN_KILL_COMMAND` satırına dokunma. Kill betiği dev
     süreçlerini komut satırındaki `\zotero-dev\` ya da `\.scaffold\`
     işaretinden tanır. Dev profil yolunda bu işaretlerden biri olmalı.
3. `npm start` geliştirme sunucusunu başlatır. `npm run test:once` testleri
   koşturur. `npm run build` kullanıcıya verilecek `.xpi`'yi
   `.scaffold/build/` altına derler.
