import { Injectable, signal, computed } from '@angular/core';
import { Attendance } from '../models/attendance';

import {
  Camera,
  CameraResultType,
  CameraSource
} from '@capacitor/camera';

import { Geolocation } from '@capacitor/geolocation';

@Injectable({
  providedIn: 'root',
})
export class AttendanceService {

  private readonly STORAGE_KEY = 'attendance-history';

  // Attendance History
  attendanceList = signal<Attendance[]>([]);

  // Loading
  loading = signal(false);

  // Message
  message = signal('');

  // Current Location
  currentLocation = signal<{
    latitude: number;
    longitude: number;
  } | null>(null);

  // Today's Attendance
  todayAttendance = computed(() => {

    const today = new Date().toDateString();

    return this.attendanceList().find(item =>
      new Date(item.date).toDateString() === today
    ) ?? null;

  });

  constructor() {
  this.loadAttendance();

  setTimeout(() => {
    this.loadCurrentLocation();
  }, 500);
}

  // Load Attendance

  private loadAttendance() {

    const data = localStorage.getItem(this.STORAGE_KEY);

    if (data) {

      this.attendanceList.set(JSON.parse(data));

    }

  }

  // Save Attendance

  private saveAttendance() {

    localStorage.setItem(
      this.STORAGE_KEY,
      JSON.stringify(this.attendanceList())
    );

  }

  // Get Current GPS

  async loadCurrentLocation() {
  console.log('Step 1');

  try {
    console.log('Step 2');

    const permission = await Geolocation.requestPermissions();
    console.log('Permission:', permission);

    if (permission.location !== 'granted') {
      this.message.set('Location permission denied');
      return;
    }

    console.log('Step 3');

    const position = await Geolocation.getCurrentPosition();

    console.log(position);

    this.currentLocation.set({
      latitude: position.coords.latitude,
      longitude: position.coords.longitude
    });

    console.log('Step 4');

  } catch (e) {
    console.error('Location Error', e);
  }
}

    // ===========================
  // CHECK IN
  // ===========================

  async checkIn() {

  // Prevent duplicate check-in
  if (this.todayAttendance()) {

    this.message.set('You have already checked in today.');

    return;

  }

  try {

    this.loading.set(true);

    // ==========================
    // CAMERA PERMISSION
    // ==========================

    let cameraPermission = await Camera.checkPermissions();

    if (cameraPermission.camera !== 'granted') {

      cameraPermission = await Camera.requestPermissions();

    }

    if (cameraPermission.camera !== 'granted') {

      this.message.set('Camera permission denied.');

      return;

    }

    // ==========================
    // LOCATION PERMISSION
    // ==========================

    let locationPermission = await Geolocation.checkPermissions();

    if (locationPermission.location !== 'granted') {

      locationPermission = await Geolocation.requestPermissions();

    }

    if (locationPermission.location !== 'granted') {

      this.message.set('Location permission denied.');

      return;

    }

    // ==========================
    // CAPTURE SELFIE
    // ==========================

    const image = await Camera.getPhoto({

      quality: 90,

      allowEditing: false,

      source: CameraSource.Camera,

      resultType: CameraResultType.DataUrl

    });

    // ==========================
    // GET CURRENT LOCATION
    // ==========================

    const position = await Geolocation.getCurrentPosition({

      enableHighAccuracy: true

    });

    // Update current location signal
    this.currentLocation.set({

      latitude: position.coords.latitude,

      longitude: position.coords.longitude

    });

    // ==========================
    // CREATE ATTENDANCE RECORD
    // ==========================

    const attendance: Attendance = {

      id: Date.now(),

      date: new Date().toISOString(),

      checkInTime: new Date().toLocaleTimeString(),

      checkOutTime: '',

      duration: '',

      latitude: position.coords.latitude,

      longitude: position.coords.longitude,

      address: '',

      selfie: image.dataUrl ?? ''

    };

    // ==========================
    // SAVE TO SIGNAL
    // ==========================

    this.attendanceList.update(records => [

      ...records,

      attendance

    ]);

    // Save to LocalStorage
    this.saveAttendance();

    this.message.set('Check-In Successful');

  }
  catch (error) {

    console.error('Check-In Error:', error);

    this.message.set('Unable to complete Check-In.');

  }
  finally {

    this.loading.set(false);

  }

}

    // ===========================
  // CHECK OUT
  // ===========================

  checkOut() {

    const today = this.todayAttendance();

    if (!today) {

      this.message.set('Please Check In First.');

      return;

    }

    if (today.checkOutTime) {

      this.message.set('Already Checked Out.');

      return;

    }

    const checkOutTime = new Date().toLocaleTimeString();

    const duration = this.calculateDuration(

      today.checkInTime,

      checkOutTime

    );

    this.attendanceList.update(records =>

      records.map(item =>

        item.id === today.id

          ? {

              ...item,

              checkOutTime,

              duration

            }

          : item

      )

    );

    this.saveAttendance();

    this.message.set('Check-Out Successful');

  }

  // ===========================
  // CALCULATE DURATION
  // ===========================

  private calculateDuration(

    checkIn: string,

    checkOut: string

  ): string {

    const today = new Date().toDateString();

    const start = new Date(today + ' ' + checkIn);

    const end = new Date(today + ' ' + checkOut);

    const diff = end.getTime() - start.getTime();

    const hours = Math.floor(

      diff / (1000 * 60 * 60)

    );

    const minutes = Math.floor(

      (diff % (1000 * 60 * 60))

      / (1000 * 60)

    );

    return `${hours}h ${minutes}m`;

  }

  // ===========================
  // REFRESH
  // ===========================

  refresh() {

    this.loadAttendance();

    this.loadCurrentLocation();

  }

  // ===========================
  // CLEAR HISTORY
  // ===========================

  clearHistory() {

    localStorage.removeItem(this.STORAGE_KEY);

    this.attendanceList.set([]);

    this.message.set('History Cleared');

  }

}