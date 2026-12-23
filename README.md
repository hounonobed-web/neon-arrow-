# Neon Arrows

Jeu de rythme arcade à quatre colonnes, avec une direction artistique néon et des sons synthétiques originaux.

## Fonctionnalités actuelles
- Trois pistes synthétiques : Neon Pulse, Cyber Drift et Aurora Flow.
- Quatre difficultés : Détente, Normal, Difficile et Expert.
- Tuiles à toucher au bon timing, quatre colonnes et séquences rythmiques.
- Score, précision, combos et records séparés par morceau et difficulté.
- Effets visuels, particules et retours sonores.
- Pause, reprise, redémarrage et retour au menu.
- Commandes tactiles et clavier (A/S/D/F ou flèches).
- Défi quotidien avec piste et difficulté du jour.
- Profil local avec XP, niveau, statistiques et succès.
- Calibration du timing tactile.
- Sauvegarde locale sans compte.
- Service worker pour mettre en cache l'interface et permettre une reprise hors connexion après le premier chargement.

## Développement Web
```bash
npm install
npm run dev
npm run build
```

## Android avec Capacitor
```bash
npm install
npm run build
npx cap add android
npx cap sync android
cd android && ./gradlew assembleDebug
```

APK debug : `android/app/build/outputs/apk/debug/app-debug.apk`.

## Automatisation
- GitHub Actions `.github/workflows/verify.yml` vérifie le build Web.
- GitHub Actions `.github/workflows/android.yml` prépare et compile l'APK debug.
- Codemagic reste disponible via `codemagic.yaml`.

Les workflows utilisent Node 22 et Java 21 pour Android. Les records et statistiques restent stockés sur l'appareil. Les morceaux sont des motifs synthétiques originaux générés par Web Audio, et non des chansons enregistrées complètes. Les classements en ligne, le multijoueur, les comptes et l'éditeur de morceaux ne sont pas encore implémentés.
