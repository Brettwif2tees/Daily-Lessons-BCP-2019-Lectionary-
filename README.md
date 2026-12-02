# Daily Lessons

2019 Book of Common Prayer (ACNA) Daily Office Lectionary reader (Psalms omitted), with canonical readings in the CSB and Apocrypha readings in the NRSVUE. All lectionary schedules and scripture texts are bundled inside the app so it works **100% offline**.

## Get the Android APK via GitHub

1. Push this repository to GitHub (on the `main` or `master` branch):
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. Wait ~2–3 minutes for the **Build Android APK** GitHub Actions workflow (`.github/workflows/build-android-apk.yml`) to finish.
3. Open your repository's **Releases** page on your Android phone, tap **`Daily-Lessons.apk`** under **Latest**, download it, and tap to install (enable *"Install unknown apps"* if Android prompts).

## Local Development

```bash
npm install
npm run dev
```

## Local Android APK Build (Optional)

Requires **Node.js 22+**, **Java 21**, and the **Android SDK**:

```bash
npm run android:apk
```

The APK will be generated at `android/app/build/outputs/apk/debug/app-debug.apk`.
