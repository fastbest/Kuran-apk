# Özbekçe meal arşivi

Uygulamadan kaldırılan Özbekçe Kur'an çevirileri burada saklanıyor (12 Aralık 2026).

- `uz.sodik.txt.gz` — Muhammad Sodik Muhammad Yusuf, Özbekçe (Kiril). Her satır bir ayet, 6236 satır, sure sırasıyla. Uygulamadaki `TRM` kaydının açılmış hâli.
- Uygulamada indirilebilir olarak listelenen Özbekçe çeviriler (fawazahmed0/quran-api): `uzb-alaaudeenmansou`, `uzb-alauddinmansour`.
  Adres: `https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions/uzb-alauddinmansour.json`

Geri eklemek için: `uz.sodik.txt.gz` dosyasını base64 yapıp `TRM` listesine `{"id":"uz.sodik","n":"Özbekçe: Мухаммад Содик","d":"..."}` olarak ekle, `TRMA` ve `LDEF` içinde `uz.sodik` geri koy.
