import { Injectable } from '@angular/core';
import { Person } from '../models/person.model';

@Injectable({ providedIn: 'root' })
export class PersonService {
  private storageKey = 'persons_v1';
  private idKey = 'persons_next_id';

  constructor() {
    this.ensureSeed();
  }

  private ensureSeed() {
    const v = localStorage.getItem(this.storageKey);
    if (!v) {
      const seed: Person[] = [
        {
          id: 1,
          firstName: 'Ion',
          lastName: 'Popescu',
          nationalId: 'AB123456',
          birthDate: '1985-04-12',
          issueDate: '2018-01-01',
          expiryDate: new Date(new Date().getTime() + 1000*60*60*24*400).toISOString().slice(0,10),
          address: 'Str. Principala 1, București',
          nationality: 'Română',
          gender: 'M'
        },
        {
          id: 2,
          firstName: 'Maria',
          lastName: 'Ionescu',
          nationalId: 'CD654321',
          birthDate: '1990-08-20',
          issueDate: '2020-05-15',
          expiryDate: new Date(new Date().getTime() - 1000*60*60*24*10).toISOString().slice(0,10),
          address: 'Str. Lalelelor 5, Cluj',
          nationality: 'Română',
          gender: 'F'
        }
      ];
      localStorage.setItem(this.storageKey, JSON.stringify(seed));
      localStorage.setItem(this.idKey, '3');
    }
  }

  private readAll(): Person[] {
    const v = localStorage.getItem(this.storageKey);
    return v ? JSON.parse(v) as Person[] : [];
  }

  private writeAll(list: Person[]) {
    localStorage.setItem(this.storageKey, JSON.stringify(list));
  }

  // Sync API used by the components (keeps frontend simple for the lab)
  list(filter?: string): Person[] {
    const all = this.readAll();
    if (!filter) return all;
    const q = filter.toLowerCase();
    return all.filter(p =>
      `${p.firstName} ${p.lastName}`.toLowerCase().includes(q) ||
      (p.nationalId || '').toLowerCase().includes(q)
    );
  }

  get(id: number): Person | undefined {
    return this.readAll().find(p => p.id === id);
  }

  create(person: Person): Person {
    const next = Number(localStorage.getItem(this.idKey) || '1');
    person.id = next;
    const all = this.readAll();
    all.push(person);
    this.writeAll(all);
    localStorage.setItem(this.idKey, String(next + 1));
    return person;
  }

  update(id: number, person: Person): Person | undefined {
    const all = this.readAll();
    const idx = all.findIndex(p => p.id === id);
    if (idx === -1) return undefined;
    all[idx] = { ...person, id };
    this.writeAll(all);
    return all[idx];
  }

  delete(id: number): boolean {
    const all = this.readAll();
    const filtered = all.filter(p => p.id !== id);
    if (filtered.length === all.length) return false;
    this.writeAll(filtered);
    return true;
  }

  // Upload foto: stochează local ca data URL
  async uploadPhoto(id: number, file: File): Promise<string> {
    const reader = new FileReader();
    return new Promise<string>((res, rej) => {
      reader.onload = () => {
        const data = reader.result as string;
        const p = this.get(id);
        if (p) {
          p.photoUrl = data;
          this.update(id, p);
          res(data);
        } else {
          rej('Persoană nu găsită');
        }
      };
      reader.onerror = () => rej('Eroare citire fișier');
      reader.readAsDataURL(file);
    });
  }
}
