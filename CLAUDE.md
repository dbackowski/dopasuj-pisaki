# CLAUDE.md

- Czysty HTML i JavaScript: bez zależności, bez budowania, bez frameworka.
- Cały kod aplikacji zostaje w `index.html`. Nie wydzielaj go do plików .js: aktualizacja mogłaby wtedy zmieszać dwie wersje.
- Nowy plik, który wczytuje aplikacja, dopisz do `FILES` w `sw.js`, inaczej nie zadziała offline.
- Wszystko musi działać offline. Zdjęcia nigdy nie opuszczają telefonu.
- Interfejs, README i opisy commitów są po polsku, kod i komentarze w kodzie po angielsku.
- Gdy zmienia się działanie aplikacji, zaktualizuj README.md w tym samym commicie.
- Klucze localStorage (`matchList`, `penColours`) trzymają dane na telefonach użytkowników: stare dane muszą dać się odczytać.
- Stałe dotyczące kolorów (np. `BLACK`, wagi odcienia i jasności) są dobrane na prawdziwych zdjęciach. Nie zmieniaj ich bez sprawdzenia na zdjęciach.
- `main` to wersja, którą dostają użytkownicy: po pushu GitHub Actions (`.github/workflows/pages.yml`) uruchamia testy i publikuje stronę tylko, gdy przejdą.
- Commituj bezpośrednio do `main`, bez tworzenia gałęzi.
- Testy: `node test.mjs` (Node, bez instalowania czegokolwiek). Uruchom po każdej zmianie w `index.html`, `sw.js` lub plikach z kolorami.
