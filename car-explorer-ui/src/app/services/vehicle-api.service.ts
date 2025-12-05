import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { VehicleMake, VehicleModel, VehicleType } from '../models/vehicle';

@Injectable({
  providedIn: 'root'
})
export class VehicleApiService {
  private readonly baseUrl = '/api';

  constructor(private http: HttpClient) {}

  getMakes(): Observable<VehicleMake[]> {
    return this.http.get<VehicleMake[]>(`${this.baseUrl}/makes`);
  }

  getVehicleTypes(makeId: number): Observable<VehicleType[]> {
    return this.http.get<VehicleType[]>(`${this.baseUrl}/makes/${makeId}/types`);
  }

  getModels(makeId: number, year: number, vehicleType: string): Observable<VehicleModel[]> {
    const params = new HttpParams()
      .set('year', year)
      .set('vehicleType', vehicleType);

    return this.http.get<VehicleModel[]>(`${this.baseUrl}/makes/${makeId}/models`, { params });
  }
}
