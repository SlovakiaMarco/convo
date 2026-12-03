# CONVO: scroll príbeh „Bodka, ktorá nezastaví“

## Nápad v jednej vete
Zelená bodka z loga Convo vypadne, dokotúľa sa pod dodávku a stane sa z nej koleso. Dodávka potom celým webom ide jedným dňom: ráno práca, poobede hory, v noci rave a ráno znova štart. Scroll je cesta a v rohu menu bežia hodiny dňa.

## Prečo práve takto
- **Motív = to, čo Convo naozaj dáva.** Dodávka je zároveň príbeh aj informácia: auto od Conva. V jej útrobách je náradie a pracovné oblečenie.
- **Bodka z loga je hrdina.** Nie je to cudzí obrázok, ale samotná značka. Najprv je kolesom, potom zapadajúcim slnkom a nakoniec štítkom vinylovej platne.
- **Bez dlhých textov.** Hlavnú myšlienku („práca je súčasť života, nie celý život“) ukazuje to, čo sa deje s dodávkou: pracovný box sa zmení na surf a z dodávky sa stane sound systém.
- **Pre 18–25 a mobil.** Veľké úzke verzálky, krátke vety, tykanie, rave/festival/cestovanie. Žiadne obleky, tabuľky ani korporátna modrá.

## Scény (storyboard)
| # | Scéna | Čo sa deje pri scrolle | Text |
|---|-------|------------------------|------|
| 1 | Úvod | Logo + dodávka bez predného kolesa. Bodka z loga skočí dole a stane sa kolesom. | YOUR LIFE. YOUR RULES. |
| 2 | Čo je Convo | Dodávka sa rozbehne, okolo ide mesto so žeriavmi (pracovný svet). | Spájame ľudí s príležitosťami. |
| 3 | Premena 1 | Koniec šichty: nebo zfialovie, vyrastú hory, bodka je zapadajúce slnko, box na streche sa **zmorfuje** na surf, dodávka je silueta so svetlami. | Práca nie je celý tvoj život. |
| 4 | Premena 2 | Noc: z dodávky je sound systém (reproduktory, ekvalizér), kolesá sú vinylové platne, lasery, dav. Tlačidlo „Pusti beat“. | Work hard. Live loud. |
| 5 | Čo dostaneš | Ráno: dodávka zaparkuje, otvorí dvere (vnútri náradie a oblečenie), štítok „Auto · od nás“, vyletia 3 karty: auto, náradie, oblečenie. Potom dodávka odíde. | Nezačínaš od nuly. |
| 6 | Pridaj sa | Fialová plocha, zelené tlačidlo, kontakty, záverečný slogan. | Možno hľadáme práve teba. |

Premeny sú viazané na scroll so **scrub**, takže idú dopredu aj dozadu presne podľa prsta/kolieska.

**Vodorovná cesta:** návštevník scrolluje normálne dole, ale stránka ide do strany ako jazda. Každá scéna príde sprava, podrží sa, kým prebehne jej premena, a odíde doľava. Posledná scéna (Pridaj sa) tiež príde sprava a potom sa už normálne scrolluje dole ku kontaktom.

**Živé scény:** nič nečaká na scroll. Po načítaní bodka sama skočí do kolesa a dodávka sa rozbehne. Kolesá, cesta a pruženie idú stále (pri parkovaní v scéne 5 zastanú). Na rave sa lasery, dav, ekvalizér a reproduktory hýbu samy a texty sa po príchode do scény prehrajú samy.

## Povinné body zo zadania
- 6 scén na jednej stránke ✔
- vlastný motív, ktorý sa hýbe podľa scrollu dopredu aj dozadu ✔
- 2 premeny na voľný čas (+ bonusová 3.: ráno → práca) ✔
- auto, náradie a oblečenie jasne odkomunikované (karty + otvorená dodávka) ✔
- farby iba #604CFB, #00A551, biela, čierna (hory sú tmavšie odtiene fialovej); písma Big Shoulders Display, Inter, Space Mono ✔
- menu so skokom na každú scénu, tlačidlo CHCEM SA PRIDAŤ otvorí formulár ✔
- mobil: testované na 375 × 812, texty čitateľné ✔
- `prefers-reduced-motion`: web sa zobrazí ako bežná statická stránka s farebnými sekciami ✔ (náhľad: `index.html?static`)
- ilustrácie sú SVG, žiadne ťažké obrázky; animujú sa hlavne transform a opacity ✔

## Inšpirované referenciou Kebabing
- **Lenis plynulý scroll:** scrub premeny pôsobia plynulejšie a koliesko je o niečo rýchlejšie.
- **Dock dole:** ukazuje, v ktorej scéne si, a má rýchle tlačidlo „Pridaj sa“. Na mobile cez neho otvoríš menu, takže ho palec dosiahne.
- **Slovo po slove:** texty v scénach 2 a 3 sa rozsvecujú podľa scrollu.
- **„Čo dostaneš“ po krokoch:** Auto → Náradie → Oblečenie s počítadlom 01/03 a čipmi. V otvorenej dodávke pri tom „vyskočí“ náradie aj oblečenie.
- **Náklon dodávky za myšou** (iba desktop).

## Bonusy
- skutočný morfing tvaru (box → surf, GSAP MorphSVG)
- animácia loga: bodka sa odkotúľa a stane sa kolesom
- vlastný kurzor: zelená bodka (len pri myši)
- ukazovateľ postupu: malé koleso, ktoré sa kotúľa po pravom okraji
- zvuk: beat generovaný v prehliadači (Web Audio), **iba po kliknutí**, pri odchode zo scény stíchne; reproduktory pulzujú do rytmu
- hodiny v menu ukazujú čas príbehu (07:00 → 16:30 → 23:45 → 07:00)

## Čo treba od Conva doplniť
1. **Logo:** `assets/convo-logo.svg` a `assets/convo-logo-white.svg` sú vektorizované z loga v PDF zadaní (presné farby #604CFB a #00A551). Bodka je samostatný kruh, aby sa dala animovať. Ak má Convo originálny vektorový súbor (SVG/AI), stačí ním nahradiť tieto dva súbory a cestu písmen v symbole `#convo-letters` v `index.html`.
2. **Kontakty:** doplnené (info@convo.sk, 0905 506 055, Instagram, Facebook, adresa v Prešove).
3. **Formulár:** zámerne iba cez mailto: pripraví e-mail na info@convo.sk, návštevník ho odošle zo svojej pošty. Vhodné je doplniť odkaz na zásady ochrany osobných údajov.
4. Finálne texty a fotky (zadanie počíta s ich dodaním). Fotky ukladať ako WebP.

## Ako to spustiť
Stačí otvoriť `index.html` cez lokálny server, napr. v priečinku projektu:
```
python -m http.server 5510
```
a potom otvoriť `http://localhost:5510`. Verzia bez animácií: `http://localhost:5510/?static`.

## Súbory
- `index.html`: štruktúra, 6 scén, SVG dodávka, formulár
- `css/style.css`: farby, písma, rozloženie, mobil, statická verzia
- `js/story.js`: celý scroll príbeh (jedna časová os GSAP + ScrollTrigger, scrub)
- `js/ui.js`: menu, farba menu podľa scény, formulár, kurzor, beat
- `assets/`: logo (zatiaľ náhradné), favicon

## Môj prompt pre AI (vlastnými slovami)
> Robím jednostránkový scroll web pre Convo (práca pre ľudí 18–25). Hlavný motív je fialová dodávka Conva. Na začiatku jej chýba predné koleso a zelená bodka z loga doň pri scrolle skočí. Scroll je jeden deň: mesto so žeriavmi → západ slnka v horách (box na streche sa zmení na surf, slnko je zelená bodka) → noc a rave (dodávka je sound systém, kolesá sú platne) → ráno dodávka otvorí dvere a ukáže auto, náradie a oblečenie → výzva „Chcem sa pridať“. Použi GSAP ScrollTrigger so scrub, SVG po vrstvách, animuj iba transform a opacity. Iba 4 farby loga, zelená len ako akcent. Na mobile to musí byť čitateľné a s vypnutými animáciami to musí fungovať ako normálna stránka.
