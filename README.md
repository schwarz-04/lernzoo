# Lernzoo 🦁📚

Lern-App (Web-App/PWA) für Kinder der 1. Klasse in Bayern. Mathe, Deutsch und Sachunterricht werden spielerisch mit Tieren geübt. Für richtige Antworten gibt es Goldmünzen, Kristalle und Pokale, und mit den Münzen baut das Kind seinen eigenen Zoo auf.

**Starten:** `index.html` über GitHub Pages ausliefern und auf dem Tablet oder Handy öffnen. In Safari über „Teilen → Zum Home-Bildschirm“, in Chrome über „App installieren“ wird daraus eine App, die auch offline funktioniert.

## Inhalte (orientiert am LehrplanPLUS Grundschule Bayern, Jahrgangsstufe 1/2)

Jedes Thema hat drei Stufen. Die nächste Stufe wird mit zwei Sternen freigeschaltet (im Elternbereich lassen sich alle Stufen sofort freischalten).

**🔢 Mathe (16 Themen)**
Tiere zählen, Obst raten (Körbe mit Obst), Zahlen erkennen, Zahlen schreiben (nachspuren), Blitzblick (Würfel, Zehner- und Zwanzigerfeld), **Zahlenhäuser** (Zahlzerlegung mit 2–3 Stockwerken, auch mit fehlendem Dach), Zahlenstrahl und Nachbarzahlen, Größer/kleiner/gleich mit dem Krokodil, **Plus und Minus mit Tieren** als Rechengeschichten (bis 10, bis 20, über die 10), Rechenpäckchen, Verdoppeln und Halbieren, Formen, Links/rechts/oben/unten, Muster und Zahlenfolgen, Geld (Euro-Münzen und -Scheine bis 20 €)

**📖 Deutsch (10 Themen)**
Anlaute, Buchstaben finden (groß und klein), Buchstaben schreiben (nachspuren), Silben klatschen, Reime, Wörter lesen, Wörter bauen, Sätze lesen (Stimmt das? Lückensätze), Selbstlaute, das ABC

**🌍 Heimat- und Sachunterricht (11 Themen)**
Sicher unterwegs (Ampel, Zebrastreifen, Notruf 112), Körper und Sinne, Gesund essen, Obst oder Gemüse, Tierkinder, Wo leben die Tiere (auch Igel und Co. im Herbst und Winter), Jahreszeiten und Wetter, Tag und Woche, Müll trennen, Gefühle und Miteinander, Meine Heimat Bayern

Alle Aufgaben werden vorgelesen (Sprachausgabe des Browsers), damit auch Kinder, die noch nicht lesen können, alleine üben können. Beim Lesen-Üben wird das Wort natürlich nicht vorgelesen.

## Belohnungen und Fortschritt

- 🪙 Goldmünzen: 2 pro Aufgabe beim ersten Versuch, 1 beim zweiten
- 💎 Kristalle: für eine fehlerfreie Runde und für das Tagesziel (3 Runden am Tag)
- ⭐ Sterne: 1 bis 3 pro Stufe und Thema
- 🏆 27 Pokale (z. B. Zahlenhaus-Meister, Rechenkönig, Lese-Eule, Tierpfleger, 7 Tage in Folge)
- 🦁 Mein Zoo: 27 Tiere zum Kaufen, besondere Tiere (Einhorn, Drache, Dino, Pfau) gibt es nur für Kristalle. Die Tiere laufen, schwimmen, schlafen nachts und spielen mit den Spielsachen
- 🍖 Füttern: Tiere bekommen mit der Zeit Hunger. Futter (Gemüse, Heu, Obst, Körner, Insekten, Fisch, Fleisch) kostet Münzen. Wer das falsche Futter gibt, erfährt, was das Tier wirklich frisst
- 🎁 12 Spielsachen für den Zoo: Spielball, Kuscheltier, Hundehütte, Kletterbaum, Brunnen, Karussell und mehr
- 📊 Fortschritt: Aufgaben der letzten 7 Tage, Trefferquote, Sterne pro Fach und Thema, Vorschläge, was sich zu üben lohnt

## Für Eltern

Über das Zahnrad (geschützt durch eine Rechenaufgabe): Name und Begleiter-Tier, automatisches Vorlesen, Sprechtempo, Töne, Aufgaben pro Runde, alle Stufen freischalten, Sicherung herunterladen und laden, alles zurücksetzen.

## Datenschutz

Alle Daten bleiben lokal im Browser (localStorage). Es gibt kein Konto und keinen Server. Schriften werden von Google Fonts geladen.

## Dateien

- `index.html`, `style.css`: Grundgerüst und Gestaltung
- `data.js`: Wörter, Fragen, Tiere. Neue Fragen hier im gleichen Format ergänzen
- `games.js`: Fächer, Themen und die Aufgaben-Generatoren
- `app.js`: die App (Ansichten, Spielablauf, Belohnungen, Zoo, Fortschritt, Elternbereich)
- `sw.js`, `manifest.webmanifest`, `icon-*.png`: Offline-Funktion und App-Symbol

Nach Änderungen an Dateien die Versionsnummer `?v=` in `index.html` und `sw.js` sowie den Cache-Namen in `sw.js` erhöhen, damit installierte Apps die neue Version laden.
