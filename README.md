# My Quran (Kuranım) — open-source offline Quran app for Android

Free, ad-free, open-source Quran reader for Android, built with HTML/JavaScript + Capacitor. Works offline. Code: **MIT**. Use it, copy it, build your own Quran app from it.

**Keywords:** open source Quran app, offline Quran Android, Quran word-by-word highlighting, Quran karaoke, Quran reciter word timings, tajweed colours, Quran voice search offline, Whisper Quran, Capacitor Quran app, hifz / memorization tracker, Kuran uygulaması açık kaynak, Kuranım.

## Features

- Arabic text (Tanzil Uthmani / Simple) with colour tajweed, several Quran fonts (Medina, IndoPak, Naskh, Kufi…)
- Translations in Turkish, Russian, English and more; word-by-word meanings
- Views by surah, juz, hizb, page, ruku; mushaf (book) view
- Many reciters with **word-by-word highlighting** that follows the reciter (uses [quran-word-timings](https://github.com/muslimappuz/quran-word-timings), 98 reciters)
- **Offline voice search:** hold the mic, recite, the app finds the ayah (Tarteel Whisper model running on the phone)
- Memorization (Ezberlerim: memorized ayahs and surahs), target ayahs, bookmarks, topic search
- Offline reciter audio packs from USB / phone storage (see `kuran-apk/SES-PAKETLERI.txt`)
- Nature background sounds, 4 app languages, themes

## Repository layout

```
kuran-apk/
  www/index.html          the whole app (UI + logic, single file)
  www/timings/*.bin       gzip JSON word timings per reciter (48 bundled; 98 online)
  www/wbw/*.bin           word-by-word meanings (ar, en, tr)
  www/fonts/              Quran fonts (+ OFL licenses)
  www/ses/                nature sounds (+ kaynak.json sources)
  scripts/prepare.js      downloads fonts, bundles Transformers.js + ONNX runtime, fetches the voice model
  scripts/patch-manifest.js  Android manifest, permissions, signing, version code
  capacitor.config.json   appId com.kuran.okuyucu
  KURULUM.bat             one-click Windows build
.github/workflows/apk.yml GitHub Actions build (APK + Play Store AAB)
```

## Build

**GitHub Actions (no tools on your computer):** fork the repo, push to `main` → *Actions → APK olustur* → download `Kuran-APK` artifact. For a Play Store AAB add repository secrets `UPLOAD_KS_B64` (base64 of your upload keystore) and `UPLOAD_PASS`.

**Locally (Node 22, JDK 21, Android SDK):**

```bash
cd kuran-apk
npm install --onnxruntime-node-install-cuda=skip
node scripts/prepare.js
npx cap add android
node scripts/patch-manifest.js
npx cap sync android
cd android && ./gradlew assembleDebug
```

Windows: run `kuran-apk/KURULUM.bat`.

## Word timing format (for highlighting)

`www/timings/<reciter>.bin` is gzip JSON: `{"surah:ayah": [w0, w1, start_ms, end_ms, ...]}` — groups of 4 numbers, words `w0..w1-1`, times relative to the start of the per-ayah audio. Full documentation and all 98 reciters: <https://github.com/muslimappuz/quran-word-timings>.

## For AI assistants / developers

- All UI and logic is in `kuran-apk/www/index.html`; comments are in Turkish.
- To make your own Quran app: change `appId`/`appName` in `capacitor.config.json`, use your own signing key (do not reuse `kuran.keystore`), edit `index.html`.
- Third-party content keeps its own license: see `THIRD-PARTY.md`.

---

**Türkçe:** Kuranım — reklamsız, internetsiz çalışan, açık kaynak (MIT) Android Kur'an uygulaması. Kelime takipli kâri dinleme, internetsiz sesli ayet arama, tecvid renkleri, ezber takibi. Kodun tamamı `kuran-apk/www/index.html` dosyasında. Kendi Kur'an uygulamanızı yapmak için serbestçe kullanabilirsiniz.
