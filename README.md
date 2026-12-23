# Neon Arrows

Jeu de rythme arcade néon inspiré du principe des jeux de tuiles musicales, avec une identité visuelle et des sons originaux.

## Gameplay
- Quatre colonnes de tuiles lumineuses à toucher lorsqu'elles atteignent la ligne de rythme.
- Trois erreurs maximum par partie.
- Précision, combos, score, record local, pause et reprise.
- Commandes tactiles sur mobile et touches A/S/D/F ou flèches sur clavier.
- Effets sonores synthétiques originaux activables/désactivables.
- Interface responsive plein écran et thème néon.

## Web
```bash
npm install
npm run dev
npm run build
```

## Android
Le projet utilise Capacitor. Sur une machine avec Android SDK/JDK installés :
```bash
npm install
npm run build
npx cap add android
npx cap sync android
cd android && ./gradlew assembleDebug
```

APK debug : `android/app/build/outputs/apk/debug/app-debug.apk`.

## Build Codemagic
Le fichier `codemagic.yaml` prépare le projet Android puis compile un APK debug. Connecter le dépôt dans Codemagic et lancer le workflow `android-debug`.

Les scores sont stockés localement sur l'appareil. Aucun compte ni service externe requis.
