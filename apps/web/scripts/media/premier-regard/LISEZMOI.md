# Film « Premier regard, premier danger scolaire »

Fabrication du film d'animation (3 min 20), dans l'ordre, depuis un dossier de travail `/tmp/film` :

1. `lines.py` : texte (narration, répliques, sous-titres français et anglais).
2. `synth.py` : voix de synthèse Piper (`pip install piper-tts soundfile numpy scipy`), modèles français décompressés dans `/tmp/film/v/`. La réplique du professeur utilise la voix upmc (2e locuteur).
3. `film.js` + `film.html` : décors, personnages et animation ; `render.mjs <partie> <total>` calcule les images (Playwright, ffmpeg).
4. `mix.py` : musique et bruitages originaux, mixage avec les voix.
5. `poster.mjs` : affiches.

Crédits des voix : tom (Tjiho), siwis (CC BY 4.0), upmc (CC BY-SA 4.0), gilles (CC0).
Les personnages sont des lycéens : aucune description de leur physique, ni dans le texte ni à l'image.
