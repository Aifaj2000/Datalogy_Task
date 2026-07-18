export interface Attendance {

  id: number;

  date: string;

  checkInTime: string;

  checkOutTime: string;

  duration: string;

  latitude: number;

  longitude: number;

  address?: string;

  selfie: string;

}