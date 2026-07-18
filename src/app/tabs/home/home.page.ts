import { Component, computed, effect, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

import {
  IonContent,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonCard,
  IonCardContent,
  IonButton,
  IonChip,
  IonIcon,
  IonImg,
  IonSpinner,
  IonGrid,
  IonRow,
  IonCol,
  IonToast
} from '@ionic/angular/standalone';

import { AttendanceService } from 'src/app/services/attendance';

import { addIcons } from 'ionicons';

import {
  cameraOutline,
  locationOutline,
  timeOutline,
  checkmarkCircleOutline,
  locationSharp,
  personCircleOutline,
  logInOutline,
  logOutOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-home',
  standalone: true,
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  imports: [
    CommonModule,

    IonContent,
    IonHeader,
    IonToolbar,
    IonTitle,

    IonCard,
    IonCardContent,

    IonButton,

    IonChip,

    IonIcon,

    IonImg,
    IonToast,
    IonSpinner,

    IonGrid,
    IonRow,
    IonCol
  ]
})
export class HomePage {

  toastOpen = false;

toastMessage = '';

  private attendanceService = inject(AttendanceService);

  attendance = computed(() =>
    this.attendanceService.todayAttendance()
  );

  loading = computed(() =>
    this.attendanceService.loading()
  );

  currentLocation = computed(() =>
    this.attendanceService.currentLocation()
  );

  message = computed(() =>
    this.attendanceService.message()
  );

constructor() {

  addIcons({

    cameraOutline,

    locationOutline,

    locationSharp,

    timeOutline,

    checkmarkCircleOutline,

    personCircleOutline,

    logInOutline,

    logOutOutline

  });

  effect(() => {

    const msg = this.attendanceService.message();

    if (msg) {

      this.toastMessage = msg;

      this.toastOpen = true;

    }

  });

}

 async checkIn() {

  await this.attendanceService.checkIn();

}

checkOut() {

  this.attendanceService.checkOut();

}

  refreshLocation() {

    this.attendanceService.loadCurrentLocation();

  }

  showToast(message: string) {

  if (!message) return;

  this.toastMessage = message;

  this.toastOpen = true;

}

}