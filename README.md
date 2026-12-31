# Moje apki i gry

Strona ze zbiorem gier i apek: https://tylkotak7.github.io/

- `index.html` – cała strona. Gry i apki są w tablicy `DANE`: nowa pozycja to jeden wiersz i obrazki w `img/` (opis nad tablicą).
- `pokoj/` – pokój 3D (`pokoj.js` scena i animacje, `pokoj.json` klocki z wypalonym światłem: dzień, noc, noc przy lampie). Rzeczy do klikania są w tablicy `RZECZY` w `index.html`.
- `dzwiek.js`, `audio/` – muzyka i efekty wzięte z Demolki, Disc Golfa i Kanapowej Bitwy.
- `img/` – zrzuty (`ID-1.webp`), nagrania (`ID.mp4`) i ikony (`i-ID.webp`).

## Szyfrowane listy
- `szyfr.js` szyfruje listy w przeglądarce, `klucz.js` trzyma klucz (można go pokazać, bo prywatna część jest zaszyfrowana hasłem właściciela).
- Puste `KLUCZ` oznacza wysyłkę bez szyfrowania. Klucz powstaje w skrzynce, przy pierwszym otwarciu.
- Zmiana klucza sprawia, że starszych listów nie da się już odczytać.

## Disc POVlf
`lot/` to pełna kopia gry Disc POVlf (dawniej „Lot do kosza”, wersja z 31 grudnia 2026: 8 dołków, gra online i rekordy przez Firebase, własny dysk) z dołączonym three.js i fontem. Nową wersję wystarczy wgrać w to samo miejsce.
