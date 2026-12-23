# Neon Arrows

Jeu de rythme arcade à quatre colonnes, avec une direction artistique néon et des compositions sonores synthétiques originales.

## Fonctionnalités
- Trois pistes originales : Neon Pulse, Cyber Drift et Aurora Flow.
- Quatre niveaux : Détente, Normal, Difficile et Expert.
- Tuiles à toucher au bon timing sur une ligne lumineuse.
- Évaluation de précision, combos, score et record par morceau/difficulté.
- Particules, flashs, retour visuel et sonore à chaque frappe.
- Trois à cinq erreurs autorisées selon le niveau.
- Pause, reprise, redémarrage et retour au menu.
- Commandes tactiles et clavier (A/S/D/F ou flèches).
- Son généré en Web Audio, activable/désactivable, sans morceau commercial intégré.
- Sauvegarde locale des records, sans compte.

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

## Vérification automatique\nLe workflow GitHub Actions `.github/workflows/verify.yml` lance `npm install` puis `npm run build` à chaque push sur `main` et sur les pull requests.\n\n## Compilation Codemagic
Le workflow `android-debug` utilise Node 22 et Java 21, prépare le projet Android si nécessaire et produit un APK debug. Connecter le dépôt dans Codemagic puis lancer ce workflow.

## État
Le gameplay de base, les sélections de pistes/difficulté, les records et l'interface sont implémentés. Une compilation et des essais réels sur plusieurs téléphones restent nécessaires avant une publication. Les musiques sont des motifs synthétiques originaux générés en temps réel, pas encore des chansons enregistrées complètes.
