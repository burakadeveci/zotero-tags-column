# Devir notu: Tags Column

Son güncelleme: 19.12.2026. Ajan kuralları [AGENTS.md](../AGENTS.md) (proje) ve [CLAUDE.md](../CLAUDE.md) (bu kullanıcıyla çalışma) dosyalarında,
mimari [README.md](../README.md) dosyasında ve kaynak dosyaların başındaki
açıklamalarda.

## Durum

| Konu                      | Durum                                                                                                                                                                |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sürüm                     | 0.3.2 (`package.json`)                                                                                                                                               |
| ID                        | `tags-column@burakadeveci.github.io` (eskiden `toolbar-tag-filter@…`)                                                                                                |
| Test edilen Zotero        | Yerelde 9.0.6 (Windows) ve 10.0.10/10.0.11 (Linux, 19.12.2026, 11/11). CI'da Zotero beta kanalı. 7 ve 8 denenmedi.                                                   |
| Testler                   | 11 test (`test/*.test.ts`), gerçek bir Zotero içinde koşar                                                                                                           |
| Kullanıcının Zotero'sunda | Linux makinesinde (Zotero 10.0.10, `~/.zotero`) 0.3.1 kurulu ve etkin (16.12.2026). Windows makinesine henüz kurulmadı.                                              |
| Yayın                     | v0.3.2, 19.12.2026'da GitHub Releases'ta yayınlandı (CI `release.yml`). `update.json` 'release' etiketinde; kurulu eklentiler güncellemeleri kendiliğinden alır.     |
| Depo                      | GitHub'da **herkese açık** (16.12.2026'dan beri): `burakadeveci/zotero-tags-column`                                                                                  |
| CI                        | Her push'ta lint, build ve test; test üç ortamda: Linux + Zotero release, Linux + Zotero beta, Windows + Zotero release. 16.12.2026'da hepsi yeşil (Windows'ta 8/8). |
| Yerel derleme             | `.scaffold/build/tags-column.xpi` 0.3.1, 16.12.2026'da Linux'ta production modda derlendi; `tsc` temiz.                                                              |
| Kardeş depo               | [zotero-column-filters](https://github.com/burakadeveci/zotero-column-filters) 0.2.2 (yalnızca Zotero 10)                                                            |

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
- **16.12.2026, 0.3.1:** Geliştirme bir CachyOS (Linux) makinesine taşındı.
  Zotero 10 için sınır `10.*` yapıldı.
- **16.12.2026:** Depo herkese açıldı, v0.3.1 yayınlandı. Yeni sürüm için: `package.json`
  sürümünü artır, commit'le, `git tag -a vX.Y.Z` ve tag'i push et.
- **16.12.2026:** README'ye ekran görüntüsü eklendi (`docs/screenshot.png`).
  Kullanıcının ekranına dokunmadan çekildi: görünmez bir KDE ekranı
  (`kwin_wayland --virtual`) içinde Xwayland `:99`, Zotero `DISPLAY=:99` ile
  geçici bir `describe.only` testinden açıldı. Örnek veri klasik bilim
  yayınlarıydı, ayrı test profili kullanıldı.
- **16.12.2026:** README'ye CI rozeti, "Design decisions" ve doğruluğun nasıl
  ölçüldüğü eklendi. Proje kuralları araçtan bağımsız `AGENTS.md`'ye taşındı;
  `CLAUDE.md` ona yönlendiriyor ve Linux geliştirmesini de anlatıyor.
- **19.12.2026:** Terminaldeki Claude Code ile uçtan uca test yapıldı: üretim
  `.xpi`'leri temiz bir deneme profiline Eklenti Yöneticisi'nden kuruldu,
  görünmez ekranda (`:99`) gerçek fare ve klavye olaylarıyla (XTest) denendi,
  6000 öğelik kütüphanede hız ölçüldü (sonuçlar README'de). İki küçük hata bulundu: Etiketler'e göre sıralıyken etiket yeniden adlandırılınca ya da silinince liste yeniden sıralanmıyordu; Etiketler'e göre sıralıyken eklenti kapatılınca Zotero var olmayan bir sütuna göre sıralı kalıyordu. Ayrıntılar ve ölçümler deponun dışındaki `logs/e2e-report.md` dosyasında.
- **19.12.2026:** Kullanıcı iki hatanın da düzeltilmesini istedi. (1) Etiketler'e
  göre sıralıyken etkilenen ve listede görünen öğeler, Zotero'nun öğe
  düzenlemede kullandığı `itemsView.notify('modify', 'item', ids)` yoluna
  verilir: yeni yerlerine taşınır, seçim ve kaydırma korunur. Başka sıralamada
  ek iş yapılmaz. (2) `bootstrap.js` kapatma nedenini iletir; eklenti
  kapatılır ya da kaldırılırken (güncellemede değil) liste Etiketler'e göre
  sıralıysa Başlık başlığına tıklanmış gibi Başlık'a göre sıralanır. Üç yeni
  test düzeltme olmadan başarısız oluyor; 10.0.11'de 11/11 geçti. 0.3.2 olarak yayınlandı.

Asıl geliştirme sohbeti (16–17.09) Claude Code'un 30 günlük otomatik
temizliğinde silindi. Geriye yalnızca kullanıcının kendi mesajları kaldı. Bu
sohbet ve not malzemesi kullanıcının bilgisayarında, depoların bir üst
klasöründe `_devir\` altında duruyor. Kişisel bilgi içerdiği için GitHub'a
konmadı. Eski arama kutusu filtresinin kodu saklanmadı.

## Açık işler

1. **Zotero 10 uyumu: yapıldı (0.3.1, 16.12.2026).** Sınır `10.*`. Testler
   Zotero 10.0.10'da 8/8 geçti. `zoteroInternals.ts`'teki satır önbelleği
   varsayımı 10.0.10'un `omni.ja` kaynağından doğrulandı: `item-tag` bildirimi
   önbelleği hâlâ temizlemiyor, düzeltme hâlâ gerekli. CI'ın `9.*` sınırına
   neden takılmadığı da anlaşıldı: scaffold test derlemesinde
   `strict_max_version` değerini `999.*.*` yapıyor, yani testler sürüm
   sınırını denetlemez. Kalan: `.xpi`'yi kullanıcının Zotero'suna kurmak.
2. Kardeş deponun CI testi Zotero 10'daki çoklu koleksiyon değişikliği
   yüzünden kırmızıydı; 0.2.0'da düzeltildi.
3. Dependabot güncellemeleri alındı (16.12.2026, kullanıcı istedi):
   ESLint 10, Mocha 12, `@types/node` 26, `zotero-plugin-toolkit` 6.0.0,
   scaffold 0.9.4 ve küçük güncellemeler. PR'lar birleştirilmek yerine
   güncellemeler `main`'e doğrudan uygulandı (hepsi aynı kilit dosyasına
   dokunuyordu), testler geçti. **TypeScript 7:** typescript-eslint yalnızca
   TypeScript < 6.1'i destekliyor, 7'de ESLint çöküyordu. Önce 6.0.3'te
   kalındı. Aynı gün kullanıcı onayıyla şablonun yöntemine geçildi: proje
   TypeScript 7, `package.json`'daki `overrides` typescript-eslint'e 6.0.3
   veriyor (tip denetimi yaklaşık 3 kat hızlandı). typescript-eslint
   TypeScript 7'yi desteklediğinde `overrides` girdisini kaldır. PR'ları sormadan birleştirme.
4. Zotero 7/8 testi ya da `strict_min_version` değerini yükseltme kararı.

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
