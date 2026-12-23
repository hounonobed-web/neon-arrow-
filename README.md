# Neon Arrows

Jeu d'adresse arcade néon, non violent, jouable au tactile et au clavier.

## Gameplay
- Trois voies : glisse à gauche/droite ou utilise les flèches.
- Récupère les éclats lumineux, évite les blocs et traverse les portails.
- Vitesse progressive, combo, score, meilleur score local, pause et relance.
- Interface responsive plein écran, effets néon et commandes mobiles.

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
`

APK debug : `android/app/build/outputs/apk/debug/app-debug.apk`.

## Build Codemagic
Le fichier `codemagic.yaml` crée le projet Android à la volée puis compile un APK debug. Connecter le dépôt dans Codemagic et lancer le workflow `android-debug`.

Les scores sont stockés localement sur l'appareil. Aucun compte ni service externe requis.
