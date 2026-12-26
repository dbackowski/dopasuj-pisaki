# Dopasuj pisaki

[![Testy i publikacja](https://github.com/dbackowski/dopasuj-pisaki/actions/workflows/pages.yml/badge.svg?branch=main)](https://github.com/dbackowski/dopasuj-pisaki/actions/workflows/pages.yml)

Aplikacja na telefon do kolorowanek po numerach. Ze zdjęcia palety podaje najbliższy marker Guangna (zestaw 360) i długopis żelowy Languo (zestaw 144).

<img src="zrzut.png" alt="Trzy ekrany aplikacji: ustawienia i wczytana paleta z 11 polami, lista dopasowanych pisaków Guangna i Languo, koniec listy z przyciskami kopiowania i czyszczenia">

**Otwórz aplikację: https://dbackowski.github.io/dopasuj-pisaki/**

## Instalacja na telefonie

1. Otwórz powyższy adres w Safari (iPhone) albo Chrome (Android).
2. Poczekaj na napis „Gotowa do pracy offline”.
3. Dodaj stronę do ekranu głównego. Od tej pory działa bez internetu.

Gdy pojawi się nowa wersja, aplikacja pokaże na dole komunikat z przyciskiem „Odśwież”. Sprawdza to po otwarciu i po powrocie do niej, jeśli jest internet.

## Jak używać

- **Jeden kolor:** dodaj zdjęcie palety, odznacz „Cała paleta”, wybierz „Ustaw biel” i stuknij czystą kartkę, a potem stuknij kolor. Jeśli na zdjęciu jest czarne pole, użyj też „Ustaw czerń”.
- **Cała paleta:** zostaw zaznaczone „Cała paleta” i dodaj zdjęcie. Aplikacja sama znajdzie pola i je policzy, a za pierwsze uzna czarne. Sprawdź, czy kropki leżą na polach i czy oznaczenia się zgadzają. Jeśli kolejność jest odwrotna, wybierz „Odwróć kolejność pól”, a jeśli pola są źle znalezione, stuknij środek pierwszego i ostatniego. Każde pole dostaje inny pisak. Pod wybranym pisakiem są dwa inne podobne: stuknij, żeby zamienić.
- **Kolory pisaków:** domyślnie „Ze zdjęć”, czyli ze zdjęć pomalowanych kart Guangna 360 i Languo 144. U góry możesz przełączyć na „Od producenta” (grafiki producentów). Lista przelicza się od razu, a zmienione ręcznie pisaki są pamiętane osobno dla każdego trybu.

## Dobrze wiedzieć

- Zdjęcia nie są nigdzie wysyłane. Lista jest zapisana tylko w telefonie.
- Kolory producentów pochodzą z ich grafik i mogą się różnić od tuszu na papierze. Kolory ze zdjęć (`guangna360-zdjecia.json`, `languo144-zdjecia.json`) są przeliczone względem białego papieru obok próbki.
- Projekt nie jest powiązany z firmami Guangna i Languo.

Czysty HTML i JavaScript, bez zależności i bez budowania.
