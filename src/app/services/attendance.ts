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

  // private readonly STORAGE_KEY = 'attendance-history';

  private readonly CURRENT_KEY = 'current-attendance';
  private readonly HISTORY_KEY = 'attendance-history';

  // Attendance History
  // attendanceList = signal<Attendance[]>([]);

  // Active Attendance (Only One)
  currentAttendance = signal<Attendance | null>(null);

  // Attendance History
  attendanceHistory = signal<Attendance[]>([]);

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
  todayAttendance = computed(() => this.currentAttendance());

  constructor() {
    this.loadAttendance();

    setTimeout(() => {
      this.loadCurrentLocation();
    }, 500);
  }

  // Load Attendance

  private loadAttendance() {

    const current = localStorage.getItem(this.CURRENT_KEY);

    if (current) {
      this.currentAttendance.set(JSON.parse(current));
    }

    const history = localStorage.getItem(this.HISTORY_KEY);

    if (history) {
      this.attendanceHistory.set(JSON.parse(history));
    }

  }

  // Save Attendance

  private saveAttendance() {

    if (this.currentAttendance()) {

      localStorage.setItem(
        this.CURRENT_KEY,
        JSON.stringify(this.currentAttendance())
      );

    } else {

      localStorage.removeItem(this.CURRENT_KEY);

    }

    localStorage.setItem(
      this.HISTORY_KEY,
      JSON.stringify(this.attendanceHistory())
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
      // CAPTURE SELFIE
      // ==========================

      console.log("Before Camera");


      const image = await Camera.getPhoto({
        quality: 20,
        allowEditing: false,
        source: CameraSource.Camera,
        resultType: CameraResultType.Uri
      });

      // ==========================
      // CREATE ATTENDANCE RECORD
      // ==========================

      const location = this.currentLocation();

      if (!location) {
        this.message.set('Location not available. Please refresh location.');
        return;
      }

      console.log('image:', image);

      const attendance: Attendance = {

        id: Date.now(),

        date: new Date().toISOString(),

        checkInTime: new Date().toLocaleTimeString(),

        checkOutTime: '',

        duration: '',

        latitude: location.latitude,

        longitude: location.longitude,

        address: '',

        selfie: image.webPath ?? ''

      };

      console.log('Attendance Record:', attendance);

      // ==========================
      // SAVE TO SIGNAL
      // ==========================

      this.currentAttendance.set(attendance);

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

    const current = this.currentAttendance();

    if (!current) {

      this.message.set('Please Check In First.');

      return;

    }

    const checkOutTime = new Date().toLocaleTimeString();

    const duration = this.calculateDuration(
      current.checkInTime,
      checkOutTime
    );

    const completedAttendance: Attendance = {

      ...current,

      checkOutTime,

      duration

    };

    this.attendanceHistory.update(history => [

      ...history,

      completedAttendance

    ]);

    this.currentAttendance.set(null);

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

    const start = new Date(`${today} ${checkIn}`);
    const end = new Date(`${today} ${checkOut}`);

    const diff = end.getTime() - start.getTime();

    const hours = Math.floor(diff / (1000 * 60 * 60));

    const minutes = Math.floor(
      (diff % (1000 * 60 * 60)) / (1000 * 60)
    );

    const seconds = Math.floor(
      (diff % (1000 * 60)) / 1000
    );

    return `${hours}h ${minutes}m ${seconds}s`;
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

    localStorage.removeItem(this.HISTORY_KEY);

    this.attendanceHistory.set([]);

    this.message.set('History Cleared');

  }

  deleteAttendance(id: number) {

  this.attendanceHistory.update(history =>
    history.filter(item => item.id !== id)
  );

  this.saveAttendance();

  this.message.set('Attendance deleted.');

}

}