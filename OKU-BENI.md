# Özbekçe içerik arşivi

Uygulamadan kaldırılan Özbekçe içerik burada saklanıyor (12 Aralık 2026).

- `uz.sodik.txt.gz` — Muhammad Sodik Muhammad Yusuf, Özbekçe (Kiril). Her satır bir ayet, 6236 satır, sure sırasıyla. Uygulamadaki `TRM` kaydının açılmış hâli.
- Uygulamada indirilebilir olarak listelenen Özbekçe çeviriler (fawazahmed0/quran-api): `uzb-alaaudeenmansou`, `uzb-alauddinmansour`.
  Adres: `https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions/uzb-alauddinmansour.json`

Geri eklemek için: `uz.sodik.txt.gz` dosyasını base64 yapıp `TRM` listesine `{"id":"uz.sodik","n":"Özbekçe: Мухаммад Содик","d":"..."}` olarak ekle, `TRMA` ve `LDEF` içinde `uz.sodik` geri koy.

## Hadislerdeki dualar (Özbekçe)

- `hadis-dualari.js.gz` — uygulamadaki "Hadislerdeki dualar" bölümünün verisi, olduğu gibi (JavaScript):
  - `HD`: 1–105 arası dualar; başlık Kiril + Latin Özbekçe, metin blokları `["t"|"a"|"m"|"s", kiril, latin]` (t = açıklama, a = Arapça, m = anlam, s = kaynak).
  - `HX`: 106 ve sonrası (Hısnü'l-Müslim, Greentech/gtaf.org kaynaklı; sesler archive.org/HisnulMuslimAudio_201510), ayrıca tr/uz/ru/en başlıklar.
  - `SRCN`: hadis kaynaklarının 4 dilde adları.
  - `HCATS`: kategoriler.
- Geri eklemek için: dosyadaki satırları `index.html` içindeki `const HD=[];` ve `const HX=[]` yerine koy, `HUB` listesine `["h","scroll","Hadislerdeki dualar","Hadisdagi duolar","#8e5bd0,#6a3fb0"]` ekle.
