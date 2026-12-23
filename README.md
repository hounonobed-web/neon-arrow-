# Neon Arrows

Jeu de rythme arcade à quatre colonnes, avec une direction artistique néon et des motifs musicaux synthétiques originaux générés en direct.

## Fonctionnalités intégrées
- Six pistes originales intégrées : Neon Pulse, Cyber Drift, Aurora Flow, Starlight Run, Pulse Reactor et Moonwave, plus une piste personnalisable.
- Séquences mélodiques synchronisées aux tuiles, avec notes simples, accords à deux colonnes et notes longues à maintenir.
- Éditeur musical local : boucle de 12 temps, choix des quatre colonnes et tempo réglable de 70 à 180 BPM.
- Quatre styles : Classique, Sprint chronométré (45 s, multiplicateur de score), Zen (60 s, sans limite d'erreurs) et Carrière (10 niveaux à objectifs croissants).
- Quatre difficultés en mode Classique : Détente, Normal, Difficile et Expert.
- Score, combos, précision et records séparés par piste, difficulté et style.
- Mode Fever : bonus de score ×1,5 pendant 6 secondes après chaque série de 25 notes, avec jauge visuelle.
- Effets visuels, particules, sons synthétiques, retour haptique compatible.
- Pause, reprise, redémarrage, retour au menu et pause automatique en arrière-plan.
- Commandes tactiles et clavier (A/S/D/F ou flèches), y compris les lettres majuscules.
- Numéros de voies visibles sur les tuiles et prise en compte de la préférence système de réduction des animations.
- Défi quotidien, profil local, niveaux XP, 14 succès et campagne solo persistante de 10 niveaux avec objectifs de score.
- Statistiques détaillées : parties, frappes, ratés, points, meilleur combo et top 5 des scores locaux.
- Calibration du timing, volume général, réinitialisation des données locales.
- Cache hors connexion avec préchargement des fichiers JS/CSS de production après le premier chargement.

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

Les workflows utilisent Node 22 et Java 21. Records et statistiques sont conservés localement sur l'appareil. Les morceaux sont des motifs originaux générés par Web Audio, pas des chansons enregistrées complètes. Les classements en ligne, le multijoueur, les comptes, la synchronisation cloud ne sont pas encore implémentés.
