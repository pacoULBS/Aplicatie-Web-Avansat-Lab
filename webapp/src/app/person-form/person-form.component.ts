import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Person } from '../models/person.model';
import { PersonService } from '../services/person.service';

@Component({
  selector: 'app-person-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './person-form.component.html',
  styleUrls: ['./person-form.component.scss']
})
export class PersonFormComponent implements OnInit {
  @Input() person?: Person;
  @Output() close = new EventEmitter<boolean>();

  form: FormGroup;
  expiryWarning = '';

  constructor(private fb: FormBuilder, private svc: PersonService) {
    this.form = this.fb.group({
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      nationalId: ['', [Validators.required]],
      birthDate: ['', Validators.required],
      issueDate: ['', Validators.required],
      expiryDate: ['', Validators.required],
      address: [''],
      nationality: [''],
      gender: ['']
    });
  }

  ngOnInit() {
    if (this.person) {
      this.form.patchValue(this.person);
    }
    this.form.get('expiryDate')!.valueChanges.subscribe(v => this.checkExpiry(v));
    this.form.get('issueDate')!.valueChanges.subscribe(() => {
      const issue = new Date(this.form.get('issueDate')!.value);
      const expiry = new Date(this.form.get('expiryDate')!.value);
      if (issue && expiry && expiry < issue) {
        this.form.get('expiryDate')!.setErrors({ beforeIssue: true });
      } else {
        const errs = this.form.get('expiryDate')!.errors;
        if (errs) {
          delete (errs as any)['beforeIssue'];
          if (Object.keys(errs).length === 0) this.form.get('expiryDate')!.setErrors(null);
        }
      }
    });
  }

  checkExpiry(val: any) {
    if (!val) { this.expiryWarning = ''; return; }
    const now = new Date();
    const exp = new Date(val);
    if (exp < now) this.expiryWarning = 'Actul este expirat!';
    else {
      const days = Math.round((exp.getTime() - now.getTime()) / (1000*60*60*24));
      this.expiryWarning = days <= 30 ? `Actul expiră în ${days} zile.` : '';
    }
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const payload: Person = { ...this.person, ...this.form.value };
    if (this.person && this.person.id) {
      this.svc.update(this.person.id, payload);
      alert('Persoană actualizată');
      this.close.emit(true);
    } else {
      this.svc.create(payload);
      alert('Persoană creată');
      this.close.emit(true);
    }
  }

  cancel() {
    this.close.emit(false);
  }

  async onFileChange(ev: any) {
    const file: File = ev.target.files && ev.target.files[0];
    if (!file) return;
    if (!this.person || !this.person.id) {
      alert('Salvează persoana mai întâi (apasă Salvează) pentru a putea încărca poza.');
      return;
    }
    try {
      await this.svc.uploadPhoto(this.person.id!, file);
      alert('Poză încărcată');
      const updated = this.svc.get(this.person.id!);
      if (updated) {
        this.person = updated;
        this.form.patchValue(updated);
      }
    } catch (e) {
      alert('Eroare la încărcare poza');
    }
  }
}
