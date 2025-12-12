import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Person } from '../models/person.model';
import { PersonService } from '../services/person.service';
import { PersonFormComponent } from '../person-form/person-form.component';

@Component({
  selector: 'app-person-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    PersonFormComponent
  ],
  templateUrl: './person-list.component.html',
  styleUrls: ['./person-list.component.scss']
})
export class PersonListComponent implements OnInit {
  persons: Person[] = [];
  filtered: Person[] = [];
  selected?: Person;
  searchText = '';

  showForm = false;
  editing?: Person;

  constructor(private svc: PersonService) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.persons = this.svc.list();
    this.applyFilter();
  }

  applyFilter() {
    const q = this.searchText.trim().toLowerCase();
    if (!q) this.filtered = [...this.persons];
    else {
      this.filtered = this.persons.filter(p =>
        `${p.firstName} ${p.lastName}`.toLowerCase().includes(q) ||
        (p.nationalId || '').toLowerCase().includes(q)
      );
    }
  }

  select(p: Person) {
    this.selected = p;
  }

  openCreate() {
    this.editing = undefined;
    this.showForm = true;
  }

  openEdit(p: Person) {
    this.editing = { ...p };
    this.showForm = true;
  }

  onFormClose(refresh: boolean) {
    this.showForm = false;
    this.editing = undefined;
    if (refresh) this.load();
  }

  delete(p: Person) {
    const ok = confirm(`Ștergi persoana ${p.firstName} ${p.lastName}?`);
    if (!ok) return;
    const res = this.svc.delete(p.id!);
    if (res) {
      alert('Persoană ștearsă');
      if (this.selected?.id === p.id) this.selected = undefined;
      this.load();
    } else {
      alert('Eroare la ștergere');
    }
  }

  copyToClipboard(p: Person) {
    const text = `${p.firstName} ${p.lastName}, ID ${p.nationalId}, născut(ă) la ${p.birthDate}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => alert('Copiat în clipboard'));
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      alert('Copiat în clipboard');
    }
  }

  isExpiringSoon(p: Person): boolean {
    if (!p.expiryDate) return false;
    const now = new Date();
    const exp = new Date(p.expiryDate);
    const days = (exp.getTime() - now.getTime()) / (1000*60*60*24);
    return days <= 30 && days >= 0;
  }

  isExpired(p: Person): boolean {
    if (!p.expiryDate) return false;
    return new Date(p.expiryDate) < new Date();
  }
}
