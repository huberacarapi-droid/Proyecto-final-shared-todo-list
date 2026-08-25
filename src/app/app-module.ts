import {
  NgModule,
  provideBrowserGlobalErrorListeners
} from '@angular/core';

import { BrowserModule } from '@angular/platform-browser';

import { FormsModule } from '@angular/forms';

import { AppRoutingModule } from './app-routing-module';

import { App } from './app';

import {
  provideFirebaseApp,
  initializeApp
} from '@angular/fire/app';

import {
  getFirestore,
  provideFirestore
} from '@angular/fire/firestore';

import { environment } from '../environments/environment';

@NgModule({
  declarations: [
    App
  ],

  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule
  ],

  providers: [

    provideBrowserGlobalErrorListeners(),

    provideFirebaseApp(() =>
      initializeApp(environment.firebase)
    ),

    provideFirestore(() =>
      getFirestore()
    )

  ],

  bootstrap: [
    App
  ]
})
export class AppModule {}