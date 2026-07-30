# GitHub Copilot Demo

Un repository public, fara dependinte externe, creat pentru o demonstratie live a
fluxului de lucru GitHub Copilot.

## Ce demonstreaza

- generarea unei aplicatii web pornind de la o cerinta;
- navigarea, explicarea si modificarea codului;
- adaugarea de teste automate;
- folosirea Git pentru commit-uri si branch-uri;
- deschiderea si descrierea unui Pull Request.
- generarea interactiva a unui flux pentru feature, bug fix sau documentatie.
- urmarirea progresului intr-un checklist salvat local pentru fiecare flux.

## Rulare locala

```bash
npm test
npm run serve
```

Aplicatia va fi disponibila la <http://localhost:8000>.

Din interfata poti alege un tip de schimbare si genera pasii pe care Copilot ii
poate executa pentru a ajunge de la cerinta la Pull Request. Pasii pot fi bifati,
iar progresul ramane salvat in browser separat pentru fiecare tip de schimbare.

## Structura

```text
.
|-- index.html
|-- styles.css
|-- src/
|   `-- app.js
`-- tests/
    `-- app.test.js
```
