import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonCard,
  IonCardContent,
  IonButton,
  IonButtons,
  IonIcon,
  IonAvatar,
  IonRefresher,
  IonRefresherContent
} from '@ionic/angular/standalone';

import { AttendanceService } from 'src/app/services/attendance';

import { addIcons } from 'ionicons';

import {
  trashOutline,
  calendarOutline,
  timeOutline,
  locationOutline,
  checkmarkCircleOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-history',
  standalone: true,
  templateUrl: './history.page.html',
  styleUrls: ['./history.page.scss'],
  imports: [
    CommonModule,

    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,

    IonCard,
    IonCardContent,

    IonButton,
    IonButtons,

    IonIcon,

    IonAvatar,

    IonRefresher,
    IonRefresherContent
  ]
})
export class HistoryPage {

  private attendanceService = inject(AttendanceService);

  attendanceList = computed(() =>
    [...this.attendanceService.attendanceHistory()].reverse()
  );

  constructor() {

    addIcons({

      trashOutline,

      calendarOutline,

      timeOutline,

      locationOutline,

      checkmarkCircleOutline

    });

  }

  refresh(event: any) {

    this.attendanceService.refresh();

    setTimeout(() => {

      event.target.complete();

    }, 1000);

  }

  clearHistory() {

    const confirmDelete = confirm(
      'Delete all attendance history?'
    );

    if (confirmDelete) {

      this.attendanceService.clearHistory();

    }

  }

  deleteAttendance(id: number) {

  const confirmDelete = confirm(
    'Delete this attendance record?'
  );

  if (confirmDelete) {
    this.attendanceService.deleteAttendance(id);
  }

}



}