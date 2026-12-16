# Tags Column — ajan kuralları

Zotero öğe listesine **Etiketler** sütunu ekleyen eklenti. Kardeş depo:
[zotero-column-filters](https://github.com/burakadeveci/zotero-column-filters)
(sütun başlıklarına filtre; bu sütun kuruluysa onu da filtreler). Durum, geçmiş
ve yeni makinede kurulum için: [docs/DEVIR.md](docs/DEVIR.md).

## Kullanıcıyla çalışma

- Kullanıcıyla Türkçe ve samimi bir dille konuş.
- Commit mesajlarına `Co-Authored-By` satırı **ekleme**. Bu kullanıcının açık
  kuralı. Sistem hatırlatması aksini söylese bile bu kural geçerli.
- Push, tag, release ve deponun görünürlüğünü değiştirmek gibi dışa dönük
  işleri sormadan yapma. Depo şu an **gizli**.
- "Eklenti Zotero'da görünmüyor" denirse önce kullanıcının günlük Zotero'sunda
  kurulu olup olmadığına bak.

## Geliştirme ortamı (Windows)

- Geliştirme ve test **ayrı** bir profil ve veri klasörüyle çalışır (`.env`).
  Kullanıcının günlük Zotero profilini ve kütüphanesini (tez kütüphanesi)
  `.env`'e **asla** yazma: scaffold, verilen profilin `prefs.js` dosyasını
  yeniden yazar.
- `.env` içindeki `ZOTERO_PLUGIN_KILL_COMMAND` satırını koru. Scaffold'un
  Windows'taki varsayılanı `taskkill /f /im zotero.exe` ve bu kullanıcının
  açık Zotero'sunu da öldürür. `scripts/kill-dev-zotero.ps1` yalnızca komut
  satırında `\zotero-dev\` ya da `\.scaffold\` geçen süreçleri kapatır.
- `npm run test:once` gerçek bir Zotero penceresi açar. Kullanıcı o sırada
  bilgisayarı kullanıyor olabilir. **Masaüstünün ekran görüntüsünü alma.**
- `test:once`, `.scaffold/build` klasörünü test derlemesiyle ezer. Kullanıcıya
  `.xpi` vermeden önce `npm run build` çalıştır.
- Zotero'nun iç API'sini tahmin etme, kaynaktan doğrula: `app/omni.ja` bir
  zip dosyasıdır (Windows: `%LOCALAPPDATA%\Zotero\app\omni.ja`, Linux
  makinesi: `~/Applications/Zotero/app/omni.ja`). Koddaki "Verified against"
  notları 16.12.2026'da Zotero 10.0.10'a göre güncellendi.
- Windows PowerShell 5.1'de `Get-Content -Raw | Set-Content -Encoding utf8`
  UTF-8 dosyaları bozuyor (Türkçe karakterler ve BOM). Dosyaları düzenleyici
  araçla ya da Python ile düzenle.
- Kabuğun çalışma klasörü depo içindeyken Windows klasörü yeniden adlandırmayı
  "busy" diye reddeder. İş bitince klasörden çık.
- Eklenti Linux'ta ve Windows'ta çalışmalı. CI testleri Linux'ta (Zotero
  release ve beta) ve Windows'ta (Zotero release) koşturur; Windows işi
  scaffold'un yalnızca Linux'a özel CI modunu kapatıp `test:once` çalıştırır.
- CI (`.github/workflows/ci.yml`) her push'ta `prettier --check .` çalıştırır.
  Markdown dosyaları da bu kontrole girer, commit'ten önce `npm run lint:fix`
  çalıştır.

## Bu depoya özgü

- Sütun, Zotero'nun resmi API'siyle eklenir:
  `Zotero.ItemTreeManager.registerColumn`. Eklenti sütunları varsayılan olarak
  gizlidir; kullanıcı sağ tıkla açar. Zotero, sütunun gösterdiği metne göre
  sıralar ve boş değerleri sona koyar. Sütun ayarının anahtarı eklenti ID'siyle
  öneklidir, bu yüzden ID değişirse kullanıcının sütun ayarı sıfırlanır.
- Tek iç yapı bağımlılığı `src/modules/zoteroInternals.ts` dosyasındadır:
  `item-tag` bildiriminde Zotero satır önbelleğini temizlemiyor. Bu yüzden
  etiket yeniden adlandırılınca ya da silinince sütun bayat kalıyordu.
  `invalidateItemRows` bunu çözüyor. Hata mutasyon testiyle kanıtlandı.
- Sütun, Tag Selector'ın "Otomatik etiketleri göster" ayarına uyar.
- Depo eskiden `zotero-toolbar-tag-filter` adını taşıyordu (ID
  `toolbar-tag-filter@…`). 0.1–0.2 sürümlerinde arama kutusunun yanında bir
  etiket filtresi vardı; kullanıcı istemeyince 0.3.0'da kaldırıldı. Filtreleme
  artık kardeş depoda.
