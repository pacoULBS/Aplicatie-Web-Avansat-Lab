# Person List — Întrebări posibile la examen + Răspunsuri

Mai jos sunt întrebările pe care profesorul ți le-ar putea pune despre implementare și răspunsuri scurte, concrete și tehnice. Folosește-le ca suport pentru prezentare.

---

## 1. Cum afișezi lista de persoane și cum funcționează căutarea?
R: Lista este stocată în `persons: Person[]`. Getter-ul `filteredPersons` filtrează după `searchTerm` (căutare pe nume, serie, nr). Template-ul face `*ngFor="let p of filteredPersons"`. Căutarea e realizată local, sincron, fără request-uri.

Exemplu:
```ts
get filteredPersons(): Person[] {
  const q = this.searchTerm.trim().toLowerCase();
  if (!q) return this.persons;
  return this.persons.filter(p =>
    `${p.firstName} ${p.lastName}`.toLowerCase().includes(q) ||
    (p.idNumber || '').toLowerCase().includes(q) ||
    (p.idSeries || '').toLowerCase().includes(q)
  );
}
```

---

## 2. Cum selecționezi o persoană și cum afișezi detaliile?
R: La click pe un element listă se apelează `selectPerson(p)` care setează `selectedPerson`. Detaliile sunt afișate în partea dreaptă folosind `*ngIf="selectedPerson"`.

---

## 3. Unde este logica pentru dialogul de adăugare/ediție?
R: Folosim un `FormGroup` `personForm` construit în `buildForm()`. Deschidere: `openAdd()` / `openEdit(p)` → `openDialog()`. Salvare: `savePerson()` — adaugă sau actualizează `persons`.

---

## 4. Ce validări sunt aplicate în formular?
R:
- `firstName`, `lastName`, `birthDate`, `expiryDate` folosesc `Validators.required`.
- `idNumber` folosește `Validators.pattern(/^[0-9A-Z\-]{5,20}$/)` (exemplu simplificat).  
  Verificări vizibile în template cu `personForm.get('<control>')?.hasError(...)`.

---

## 5. Cum tratezi încărcarea pozei actului și preview-ul?
R: Input `<input type="file">` → `onPhotoSelected(event)`. Folosim `FileReader.readAsDataURL()`; când reader termină, obținem `dataUrl` și:
- dacă dialogul este deschis (`modalView` prezent) punem `photo` în `personForm` (preview în dialog);
- altfel actualizăm `persons[idx].photo` și `selectedPerson` pentru preview imediat.

---

## 6. Cum implementezi copierea în clipboard?
R: Funcția `copyPerson(p)` construiește o propoziție lizibilă și folosește `navigator.clipboard.writeText()` cu fallback `document.execCommand('copy')` printr-un textarea temporar (`fallbackCopy()`).

---

## 7. Cum verifici expirarea actului în timp real?
R: Două funcții: `isExpired(p)` (returnează boolean comparând `expiryDate` cu `new Date()`) și `daysUntilExpiry(p)` (calculează diferența în zile). Componenta are un timer (`statusTimer = setInterval(..., 30000)`) pentru a forța re-evaluarea la interval (afișajul se actualizează la schimbări).

---

## 8. Cum funcționează modal-ul/popup-ul (tehnic)?
R: Modal-urile sunt `ng-template` (ex. `#modalTpl`) create ca `EmbeddedViewRef` prin `this.modalTpl.createEmbeddedView({})`. Apoi facem `this.appRef.attachView(view)` și adăugăm `view.rootNodes` în `document.body`. Aceasta face modalul independent de layout-ul componentelor (portal).

- Deschidere: `openDialog()` — create + append.
- Închidere: `closeDialog()` — detach + destroy.
- Similar pentru dialogul de ștergere (`deleteTpl`).

---

## 9. De ce am folosit `ViewEncapsulation.None` și/sau injecție globală de stiluri?
R: Pentru că elementele portal sunt mutate în `document.body`; dacă CSS-ul era încapsulat, regulile nu se aplicau. Am setat `encapsulation: ViewEncapsulation.None` și/sau am injectat stiluri globale pentru `.pl-portal` ca să asigurăm afișarea corectă a modalului.

---

## 10. Ce probleme pot apărea când faci portal manual și cum le eviți?
R: Probleme posibile:
- Stiluri încapsulate care nu se aplică → soluție: stiluri globale sau encapsulare None.
- Scurgeri de memorie dacă nu `detachView()` sau nu distrugi view-urile → soluție: apel în `closeDialog()`, `ngOnDestroy()`.
- Blocking de scroll → adăugăm `document.body.classList.add('no-scroll')` și îl îndepărtăm la închidere.

---

## 11. De ce nu folosim Angular CDK Overlay?
R: CDK Overlay oferă o soluție robustă, cu gestionare automată a poziționării, layering, focus, escape handling etc. Soluția manuală funcționează, dar CDK Overlay e recomandată în producție. Poți menționa că e o îmbunătățire viitoare.

---

## 12. Cum previi închiderea modalului la click intern?
R: Template-ul folosește `(click)="$event.stopPropagation()"` pe `.modal-content`. Backdrop-ul are `(click)="closeDialog()"`.

---

## 13. Ce se întâmplă cu file input când selectezi aceeași imagine din nou?
R: După `FileReader`, setăm `input.value = ''` pentru a permite selectarea aceluiași fișier ulterior.

---

## 14. Cum tratezi cazurile de eroare la citirea fișierului?
R: `FileReader` poate avea handler `.onerror` — în implementarea curentă nu logăm explicit erori, dar recomand să adaugi `reader.onerror = () => { /* notificare utilizator */ }`.

---

## 15. Cum gestionezi persistenta datelor (dacă profesor întreabă)?
R: În acest proiect datele sunt în memorie. Pentru persistență poți:
- salva în `localStorage`/`IndexedDB`,
- sau apela un API REST prin serviciu Angular (HTTP) pentru backend.

---

## 16. Ce probleme legate de timezone/date pot apărea?
R: `new Date(expiryDate)` tratează data în funcție de timezone; afișarea poate varia. Pentru operații precise pe date fără fus orar recomand folosirea unei librării (date-fns, Luxon) sau normalizarea la UTC.

---

## 17. Ce făcut dacă `expiryDate` este invalid sau lipsă?
R: `isExpired()` și `daysUntilExpiry()` returnează `false` / `null` dacă `expiryDate` nu există. Formularul are `Validators.required` pentru data expirării, astfel la salvare nu se acceptă absența acesteia.

---

## 18. Cum se verifică că nu există memory leaks?
R:
- Dezactivează timerul în `ngOnDestroy()` (`clearInterval(statusTimer)`).
- La închidere/distrugere a modalului facem `appRef.detachView(view)` și `view.destroy()`.
  Acestea previn scurgerile de memorie.

---

## 19. Cum asiguri accesibilitatea modalului?
R: Pași rapizi:
- Setează `role="dialog"` și `aria-modal="true"` pe containerul modal.
- Dacă dorești: gestionează focusul (focus pe primul input la `openDialog()` cu `setTimeout(...)`).
- Permite închiderea la `Escape` (key listener) și asigură tab trapping (CDK oferă utilitare).

---

## 20. Cum ai testat funcționalitățile?
R: Testare manuală principală:
- Căutare (terminologie diferită), selectare, deschidere modal, validări, upload imagine, copiere clipboard, ștergere confirmată.
  Sugestii pentru unit testing:
- Teste pentru `filteredPersons`, `savePerson()` (add/update), `onPhotoSelected()` (folosind mock FileReader), `isExpired()`.

---

## 21. Ce îmbunătățiri ai propune după laborator?
R:
- Folosirea Angular CDK Overlay pentru modaluri.
- Persistență cu un serviciu HTTP / localStorage.
- Validări mai stricte pentru CNP/serie folosind expresii regulare specifice.
- Limite de mărime pentru imagini și optimizare (redimensionare pe client).
- Adăugare testelor e2e (Cypress) pentru fluxuri principale.

---

## 22. Unde caut rapid funcția care face upload-ul și preview-ul?
R: `onPhotoSelected(event: Event)` în `person-list.component.ts`.

---

## 23. Cum se șterge o persoană? Ce variabile sunt implicate?
R: `confirmDelete(p)` setează `personToDelete` și deschide dialogul `deleteTpl`. Confirmarea apelează `doDelete()` care filtrează `persons` pentru a elimina id-ul respectiv.

---

## 24. Cum construiești propoziția pentru clipboard?
R: În `copyPerson(p)`:
```ts
const sentence = `${p.firstName} ${p.lastName}, seria ${p.idSeries || '-'} nr. ${p.idNumber || '-'}, născut(ă) la ${this.fmtDate(p.birthDate)}, locuiește în ${p.address || '-'}.`;
```

---

## 25. Ce se întâmplă la `savePerson()` când editezi o persoană?
R: Se află indexul în `persons` cu `findIndex` și se suprascriu câmpurile relevante. Apoi, dacă `selectedPerson` era aceeași persoană, se actualizează și `selectedPerson`.

---

## 26. Cum previi stilurile nedorite când pui modalul în `body`?
R: Am folosit una din două abordări:
- `ViewEncapsulation.None` + reguli CSS specifice `.pl-portal`, sau
- injectare globală de stiluri în `document.head` la `ngOnInit()` (am oferit această alternativă în cod).
  Aceasta asigură că regulile modalului sunt aplicate chiar dacă elementele sunt în afara arborelui component.

---

## 27. Ce întrebări practice ar putea veni în plus?
- „Arată-mi unde detaliile sunt redate în template.” → arată secțiunea cu `*ngIf="selectedPerson"`.
- „Cum adaugi focus pe primul input când se deschide modalul?” → menționează `@ViewChild('firstInput') firstInputRef` + `setTimeout(() => this.firstInputRef.nativeElement.focus());`.
- „Unde eliberezi resursele?” → `ngOnDestroy()` (clearInterval, clearTimeout, detach/destroy view).

---

Dacă vrei, îți pot genera un fișier slide/notes pentru prezentare (puncte cheie) sau o listă scurtă „talk track” (ce spui în 3-4 minute) pentru fiecare cerință. Spune care variantă preferi.
