import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { MockPersonService } from '../services/mock-person.service';
import { Person } from '../mocks/mock-persons';

@Component({
  selector: 'app-person-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './person-list.component.html',
  styleUrls: ['./person-list.component.scss']
})
export class PersonListComponent {
  persons$: Observable<Person[]>;
  search = '';
  selected?: Person;

  newFirst = '';
  newLast = '';
  newEmail = '';
  newPhone = '';

  constructor(private personService: MockPersonService) {
    this.persons$ = this.personService.getPersons();
  }

  trackById(index: number, person: Person) {
    return person.id;
  }

  select(person: Person) {
    this.selected = person;
  }

  clearSelection() {
    this.selected = undefined;
  }

  add() {
    if (!this.newFirst.trim() || !this.newLast.trim()) return;
    this.personService.addPerson({
      firstName: this.newFirst.trim(),
      lastName: this.newLast.trim(),
      email: this.newEmail.trim() || undefined,
      phone: this.newPhone.trim() || undefined
    });
    this.newFirst = this.newLast = this.newEmail = this.newPhone = '';
  }

  delete(id: number) {
    this.personService.deletePerson(id);
    if (this.selected?.id === id) this.selected = undefined;
  }

  filtered(persons: Person[]) {
    const q = this.search.trim().toLowerCase();
    if (!q) return persons;
    return persons.filter(p =>
      `${p.firstName} ${p.lastName}`.toLowerCase().includes(q) ||
      (p.email || '').toLowerCase().includes(q) ||
      (p.phone || '').toLowerCase().includes(q)
    );
  }

  saveSelected(changes: Partial<Person>) {
    if (!this.selected) return;
    this.personService.updatePerson(this.selected.id, changes);
    // refresh local selected reference
    this.selected = this.personService.getPersonById(this.selected.id);
  }
}
