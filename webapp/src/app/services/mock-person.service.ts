import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Person, MOCK_PERSONS } from '../mocks/mock-persons';

@Injectable({
  providedIn: 'root'
})
export class MockPersonService {
  private personsSubject = new BehaviorSubject<Person[]>([...MOCK_PERSONS]);
  readonly persons$ = this.personsSubject.asObservable();

  getPersons(): Observable<Person[]> {
    return this.persons$;
  }

  getPersonById(id: number): Person | undefined {
    return this.personsSubject.getValue().find(p => p.id === id);
  }

  addPerson(person: Omit<Person, 'id'>): Person {
    const current = this.personsSubject.getValue();
    const nextId = current.length ? Math.max(...current.map(p => p.id)) + 1 : 1;
    const newPerson: Person = { id: nextId, ...person };
    this.personsSubject.next([...current, newPerson]);
    return newPerson;
  }

  updatePerson(id: number, changes: Partial<Person>): Person | undefined {
    const current = this.personsSubject.getValue();
    const idx = current.findIndex(p => p.id === id);
    if (idx === -1) return undefined;
    const updated = { ...current[idx], ...changes };
    const next = [...current];
    next[idx] = updated;
    this.personsSubject.next(next);
    return updated;
  }

  deletePerson(id: number): void {
    const next = this.personsSubject.getValue().filter(p => p.id !== id);
    this.personsSubject.next(next);
  }
}
