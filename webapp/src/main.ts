// src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { importProvidersFrom } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent, {
  providers: [
    importProvidersFrom(
      BrowserModule,
      ReactiveFormsModule,
      FormsModule
    )
    // poți adăuga aici alți provideri, HttpClientModule, router etc:
    // importProvidersFrom(HttpClientModule), importProvidersFrom(provideRouter(routes))
  ]
}).catch(err => console.error(err));
