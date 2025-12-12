import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PersonListComponent } from './person-list/person-list.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, PersonListComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {}
