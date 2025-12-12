import { Component, OnDestroy, OnInit, TemplateRef, ViewChild, EmbeddedViewRef, ApplicationRef, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';

interface Person {
  id: number;
  firstName: string;
  lastName: string;
  idSeries?: string;
  idNumber?: string;
  birthDate?: string;
  expiryDate?: string;
  address?: string;
  photo?: string;
}

@Component({
  selector: 'person-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './person-list.component.html',
  styleUrls: ['./person-list.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class PersonListComponent implements OnInit, OnDestroy {
  persons: Person[] = [];
  searchTerm = '';
  selectedPerson: Person | null = null;

  editingPersonId: number | null = null;
  personForm!: FormGroup;

  personToDelete: Person | null = null;

  copyMsg: string | null = null;
  private copyTimer: any;
  private statusTimer: any;

  @ViewChild('modalTpl', { static: true }) modalTpl!: TemplateRef<any>;
  @ViewChild('deleteTpl', { static: true }) deleteTpl!: TemplateRef<any>;
  private modalView?: EmbeddedViewRef<any>;
  private deleteView?: EmbeddedViewRef<any>;

  constructor(private fb: FormBuilder, private appRef: ApplicationRef) {
    this.persons = [
      {
        id: 1,
        firstName: 'Ion',
        lastName: 'Popescu',
        idSeries: 'AB',
        idNumber: '0123456789012',
        birthDate: '1985-06-15',
        expiryDate: this.addYearsISO(new Date(), 1),
        address: 'Str. Exemplu 1, București',
      },
      {
        id: 2,
        firstName: 'Maria',
        lastName: 'Ionescu',
        idSeries: 'CD',
        idNumber: '9876543210987',
        birthDate: '1990-03-20',
        expiryDate: this.addYearsISO(new Date(), -1),
        address: 'Str. Altceva 5, Cluj',
      }
    ];
  }

  ngOnInit(): void {
    this.buildForm();
    this.statusTimer = setInterval(() => {}, 30000);
  }

  ngOnDestroy(): void {
    if (this.statusTimer) clearInterval(this.statusTimer);
    if (this.copyTimer) clearTimeout(this.copyTimer);
    this.closeDialog();
    this.closeDelete();
    document.body.classList.remove('no-scroll');
  }

  private buildForm() {
    this.personForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      idSeries: [''],
      idNumber: ['', [Validators.required, Validators.pattern(/^[0-9A-Z\-]{5,20}$/)]],
      birthDate: ['', Validators.required],
      expiryDate: ['', Validators.required],
      address: [''],
      photo: ['']
    });
  }

  private addYearsISO(d: Date, years: number) {
    const n = new Date(d);
    n.setFullYear(n.getFullYear() + years);
    return n.toISOString().slice(0, 10);
  }

  get filteredPersons(): Person[] {
    const q = this.searchTerm.trim().toLowerCase();
    if (!q) return this.persons;
    return this.persons.filter(p =>
      `${p.firstName} ${p.lastName}`.toLowerCase().includes(q) ||
      (p.idNumber || '').toLowerCase().includes(q) ||
      (p.idSeries || '').toLowerCase().includes(q)
    );
  }

  selectPerson(p: Person) {
    this.selectedPerson = p;
  }

  openAdd() {
    this.editingPersonId = null;
    this.personForm.reset();
    this.personForm.patchValue({ expiryDate: this.addYearsISO(new Date(), 5), birthDate: '' });
    this.openDialog();
  }

  openEdit(p: Person) {
    this.editingPersonId = p.id;
    this.personForm.patchValue({
      firstName: p.firstName,
      lastName: p.lastName,
      idSeries: p.idSeries,
      idNumber: p.idNumber,
      birthDate: p.birthDate,
      expiryDate: p.expiryDate,
      address: p.address,
      photo: p.photo
    });
    this.openDialog();
  }

  private openDialog() {
    if (this.modalView) return;
    this.modalView = this.modalTpl.createEmbeddedView({});
    this.appRef.attachView(this.modalView);
    this.modalView.rootNodes.forEach(node => document.body.appendChild(node));
    document.body.classList.add('no-scroll');
  }

  closeDialog() {
    if (!this.modalView) return;
    this.modalView.rootNodes.forEach(node => {
      if (node.parentNode) node.parentNode.removeChild(node);
    });
    this.appRef.detachView(this.modalView);
    this.modalView.destroy();
    this.modalView = undefined;
    document.body.classList.remove('no-scroll');
    this.personForm.reset();
  }

  savePerson() {
    if (this.personForm.invalid) {
      this.personForm.markAllAsTouched();
      return;
    }
    const val = this.personForm.value;
    if (this.editingPersonId == null) {
      const newPerson: Person = {
        id: this.nextId(),
        firstName: val.firstName,
        lastName: val.lastName,
        idSeries: val.idSeries,
        idNumber: val.idNumber,
        birthDate: val.birthDate,
        expiryDate: val.expiryDate,
        address: val.address,
        photo: val.photo
      };
      this.persons.unshift(newPerson);
      this.selectedPerson = newPerson;
    } else {
      const idx = this.persons.findIndex(p => p.id === this.editingPersonId);
      if (idx > -1) {
        this.persons[idx] = {
          ...this.persons[idx],
          firstName: val.firstName,
          lastName: val.lastName,
          idSeries: val.idSeries,
          idNumber: val.idNumber,
          birthDate: val.birthDate,
          expiryDate: val.expiryDate,
          address: val.address,
          photo: val.photo
        };
        if (this.selectedPerson?.id === this.editingPersonId) {
          this.selectedPerson = this.persons[idx];
        }
      }
    }
    this.closeDialog();
  }

  private nextId() {
    return this.persons.reduce((m, p) => Math.max(m, p.id), 0) + 1;
  }

  confirmDelete(p: Person) {
    this.personToDelete = p;
    this.openDelete();
  }

  private openDelete() {
    if (this.deleteView) return;
    this.deleteView = this.deleteTpl.createEmbeddedView({});
    this.appRef.attachView(this.deleteView);
    this.deleteView.rootNodes.forEach(node => document.body.appendChild(node));
    document.body.classList.add('no-scroll');
  }

  doDelete() {
    if (!this.personToDelete) return;
    this.persons = this.persons.filter(p => p.id !== this.personToDelete!.id);
    if (this.selectedPerson?.id === this.personToDelete.id) this.selectedPerson = null;
    this.personToDelete = null;
    this.closeDelete();
  }

  closeDelete() {
    if (!this.deleteView) return;
    this.deleteView.rootNodes.forEach(node => {
      if (node.parentNode) node.parentNode.removeChild(node);
    });
    this.appRef.detachView(this.deleteView);
    this.deleteView.destroy();
    this.deleteView = undefined;
    document.body.classList.remove('no-scroll');
  }

  copyPerson(p: Person) {
    const sentence = `${p.firstName} ${p.lastName}, seria ${p.idSeries || '-'} nr. ${p.idNumber || '-'}, născut(ă) la ${this.fmtDate(p.birthDate)}, locuiește în ${p.address || '-'}.`;
    this.copyText(sentence);
    this.copyMsg = 'Datele au fost copiate';
    if (this.copyTimer) clearTimeout(this.copyTimer);
    this.copyTimer = setTimeout(() => this.copyMsg = null, 1800);
  }

  private copyText(text: string) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => this.fallbackCopy(text));
    } else {
      this.fallbackCopy(text);
    }
  }

  private fallbackCopy(text: string) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
    } finally {
      document.body.removeChild(ta);
    }
  }

  onPhotoSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files && input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      if (this.modalView) {
        this.personForm.patchValue({ photo: dataUrl });
      } else if (this.selectedPerson) {
        const idx = this.persons.findIndex(p => p.id === this.selectedPerson!.id);
        if (idx > -1) {
          this.persons[idx] = { ...this.persons[idx], photo: dataUrl };
          this.selectedPerson = this.persons[idx];
        } else {
          this.selectedPerson.photo = dataUrl;
        }
      }
    };
    reader.readAsDataURL(file);
    input.value = '';
  }

  removePhotoFromForm() {
    this.personForm.patchValue({ photo: '' });
  }

  isExpired(p: Person | { expiryDate?: string } | null): boolean {
    if (!p || !p.expiryDate) return false;
    return new Date(p.expiryDate) < new Date();
  }

  daysUntilExpiry(p: Person | { expiryDate?: string } | null): number | null {
    if (!p || !p.expiryDate) return null;
    const diff = new Date(p.expiryDate).getTime() - new Date().getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }

  fmtDate(d?: string) {
    if (!d) return '-';
    try {
      return new Date(d).toLocaleDateString();
    } catch {
      return d;
    }
  }

  initials(p: Person) {
    const a = (p.firstName || '').trim().charAt(0) || '';
    const b = (p.lastName || '').trim().charAt(0) || '';
    return (a + b).toUpperCase();
  }

  badgeClass(p: Person) {
    const days = this.daysUntilExpiry(p);
    if (this.isExpired(p)) return 'badge expired';
    if (days !== null && days <= 30) return 'badge soon';
    return 'badge ok';
  }
}
