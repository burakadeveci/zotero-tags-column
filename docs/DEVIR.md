# Devir notu: Tags Column

Son güncelleme: 16.12.2026. Ajan kuralları [CLAUDE.md](../CLAUDE.md) dosyasında,
mimari [README.md](../README.md) dosyasında ve kaynak dosyaların başındaki
açıklamalarda.

## Durum

| Konu                      | Durum                                                                                                                                  |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Sürüm                     | 0.3.0 (`package.json`)                                                                                                                 |
| ID                        | `tags-column@burakadeveci.github.io` (eskiden `toolbar-tag-filter@…`)                                                                  |
| Test edilen Zotero        | Yerelde 9.0.6 (Windows). CI'da Zotero beta kanalı (aşağıda). 7, 8 ve 10 yerelde denenmedi.                                             |
| Testler                   | 8 test (`test/*.test.ts`), gerçek bir Zotero içinde koşar                                                                              |
| Kullanıcının Zotero'sunda | Kurulu (18.09.2026) ama **devre dışı**: makinedeki Zotero 10.0.8'e güncellendi, manifest `strict_max_version: "9.*"` diyor (açık iş 1) |
| Yayın                     | Yok. Hiç tag ya da release atılmadı; `update_url` derlemede doldurulur.                                                                |
| Depo                      | GitHub'da **gizli**: `burakadeveci/zotero-tags-column`                                                                                 |
| CI                        | Her push'ta lint + build + test (`ci.yml`). 16.12.2026'daki koşuların hepsi yeşil.                                                     |
| Yerel derleme             | `.scaffold/build/tags-column.xpi` 16.12.2026'da production modda yeniden derlendi; `tsc` temiz. Sınır hâlâ `9.*`.                      |
| Kardeş depo               | [zotero-column-filters](https://github.com/burakadeveci/zotero-column-filters) 0.1.1                                                   |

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

1. **Zotero 10 uyumu (öncelikli).** Kullanıcının Zotero'su 10.0.8 ve eklentiyi
   uyumsuz saydı: profildeki `extensions.json`'da `appDisabled: true`,
   `active: false`. Sınır `addon/manifest.json` dosyasındaki
   `strict_max_version: "9.*"`. CI testleri Zotero **beta** kanalında geçiyor:
   scaffold Linux'ta `channel=beta` indiriyor. Beta sürüm numarası logda
   yazmıyor, sınırın orada neden engel olmadığı da doğrulanmadı. İyi bir
   işaret, ama Zotero 10'da doğrulama değil. Yapılacak:
   sınırı `10.*`'a çek, `npm run test:once` ile yerel Zotero 10.0.8'de koştur
   (`.env` aynı `zotero.exe`'yi gösteriyor; gerçek pencere açar, kullanıcıya
   sor), `npm run build`, kullanıcıya kurdur. Tek iç yapı bağımlılığını
   (`zoteroInternals.ts`, satır önbelleği) Zotero 10'un `omni.ja` kaynağından
   yeniden doğrula.
2. Kardeş deponun CI testi kırmızı; muhtemelen aynı sürüm farkı (onun
   `docs/DEVIR.md` dosyasında).
3. Dependabot (`.github/dependabot.yml`) push'tan hemen sonra 5 PR açtı
   (16.12.2026). Bunların çoğu major sürüm atlaması: TypeScript 7, ESLint 10,
   Mocha 12, `@types/node` 26; bir de küçük güncellemeler grubu. Hiçbiri
   birleştirilmedi. Major atlamalar derleme ya da test kırabilir. Kullanıcı
   istemezse Dependabot kapatılabilir. PR'ları sormadan birleştirme.
4. Zotero 7/8 testi ya da `strict_min_version` değerini yükseltme kararı.
5. Yayın istenirse önce depo herkese açık olmalı. Gizli depoda `update.json`
   indirilemez. `release.yml` yalnızca `v*` tag'iyle tetiklenir.

## Yeni makinede kurulum

1. `git clone https://github.com/burakadeveci/zotero-tags-column.git`
   (kardeş depoyu da yanına klonla), ardından `npm install`.
   npm 12 git kaynaklı paketleri engeller; `zotero-types` paketinin kilit
   dosyasında sabitlenmiş tek git bağımlılığı için `npm install --allow-git=all`
   kullan.
2. `.env.example` dosyasını `.env` olarak kopyala ve doldur:
   - `ZOTERO_PLUGIN_ZOTERO_BIN_PATH`: `zotero.exe` dosyasının yolu. Bu
     makinede `%LOCALAPPDATA%\Zotero\zotero.exe`.
   - `ZOTERO_PLUGIN_PROFILE_PATH` ve `ZOTERO_PLUGIN_DATA_DIR`: **ayrı** iki
     klasör. Bu makinede `<üst klasör>\zotero-dev\tags-column\profile` ve
     `...\data` kullanıldı. Klasörleri boş olarak önceden oluştur.
   - `ZOTERO_PLUGIN_KILL_COMMAND` satırına dokunma. Kill betiği dev
     süreçlerini komut satırındaki `\zotero-dev\` ya da `\.scaffold\`
     işaretinden tanır. Dev profil yolunda bu işaretlerden biri olmalı.
   - **Linux:** `ZOTERO_PLUGIN_KILL_COMMAND = bash scripts/kill-dev-zotero.sh`
     yaz. Scaffold'un Linux varsayılanı `pkill -9 zotero` ve açık Zotero'yu da
     kapatır. Betik aynı işaretlere (`/zotero-dev/`, `/.scaffold/`) bakar.
     16.12.2026'dan beri geliştirme bir CachyOS makinesinde sürüyor.
3. `npm start` geliştirme sunucusunu başlatır. `npm run test:once` testleri
   koşturur. `npm run build` kullanıcıya verilecek `.xpi`'yi
   `.scaffold/build/` altına derler.
