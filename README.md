# Dopasuj pisaki

Aplikacja na telefon do kolorowanek po numerach. Ze zdjęcia palety podaje najbliższy marker Guangna (zestaw 360) i długopis żelowy Languo (zestaw 144).

**Otwórz aplikację: https://dbackowski.github.io/dopasuj-pisaki/**

## Instalacja na telefonie

1. Otwórz powyższy adres w Safari (iPhone) albo Chrome (Android).
2. Poczekaj na napis „Gotowa do pracy offline”.
3. Dodaj stronę do ekranu głównego. Od tej pory działa bez internetu.

## Jak używać

- **Jeden kolor:** dodaj zdjęcie palety, odznacz „Cała paleta”, wybierz „Ustaw biel” i stuknij czystą kartkę, a potem stuknij kolor. Jeśli na zdjęciu jest czarne pole, użyj też „Ustaw czerń”.
- **Cała paleta:** zostaw zaznaczone „Cała paleta” i stuknij środek pierwszego i ostatniego pola. Liczbę pól aplikacja ustali sama. Sprawdź, czy kropki leżą na polach i czy oznaczenia się zgadzają. Każde pole dostaje inny pisak. Pod wybranym pisakiem są dwa inne podobne: stuknij, żeby zamienić.
- **Kolory pisaków:** u góry wybierz „Od producenta” (grafiki producentów) albo „Z moich zdjęć” (zdjęcia pomalowanych kart Guangna 360 i Languo 144). Lista przelicza się od razu, a zmienione ręcznie pisaki są pamiętane osobno dla każdego trybu.
- **Własne próbki:** w zakładce „Moje pisaki” możesz zastąpić pojedyncze kolory z trybu „Z moich zdjęć” kolorami ze zdjęcia własnej kartki z próbkami. Dopasowanie będzie wtedy dokładniejsze. Na każdej kartce zrób też próbkę czarnym pisakiem i przed odczytem ustaw biel i czerń. Próbki zapisane w starszej wersji, bez ustawionej czerni, najlepiej odczytać jeszcze raz.

## Dobrze wiedzieć

- Zdjęcia nie są nigdzie wysyłane. Lista i własne próbki są zapisane tylko w telefonie, więc warto zrobić kopię zapasową w zakładce „Moje pisaki”.
- Kolory producentów pochodzą z ich grafik i mogą się różnić od tuszu na papierze. Kolory ze zdjęć (`guangna360-zdjecia.json`, `languo144-zdjecia.json`) są przeliczone względem białego papieru obok próbki.
- Projekt nie jest powiązany z firmami Guangna i Languo.

Czysty HTML i JavaScript, bez zależności i bez budowania.
