import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { VehicleMake, VehicleModel, VehicleType } from './models/vehicle';
import { VehicleApiService } from './services/vehicle-api.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  title = 'Car Explorer';
  makes: VehicleMake[] = [];
  vehicleTypes: VehicleType[] = [];
  models: VehicleModel[] = [];

  selectedMakeId: number | null = null;
  selectedVehicleType: string | null = null;
  selectedYear: number | null = null;

  loadingMakes = false;
  loadingTypes = false;
  loadingModels = false;
  errorMessage = '';

  constructor(private api: VehicleApiService) {}

  ngOnInit(): void {
    this.fetchMakes();
  }

  fetchMakes(): void {
    this.loadingMakes = true;
    this.api
      .getMakes()
      .pipe(finalize(() => (this.loadingMakes = false)))
      .subscribe({
        next: makes => (this.makes = makes),
        error: () => (this.errorMessage = 'Failed to load makes. Please try again.')
      });
  }

  onMakeChange(): void {
    this.vehicleTypes = [];
    this.models = [];
    this.selectedVehicleType = null;

    if (!this.selectedMakeId) {
      return;
    }

    this.loadingTypes = true;
    this.api
      .getVehicleTypes(this.selectedMakeId)
      .pipe(finalize(() => (this.loadingTypes = false)))
      .subscribe({
        next: types => (this.vehicleTypes = types),
        error: () => (this.errorMessage = 'Failed to load vehicle types.')
      });
  }

  searchModels(): void {
    this.errorMessage = '';
    this.models = [];

    if (!this.selectedMakeId || !this.selectedVehicleType || !this.selectedYear) {
      this.errorMessage = 'Please select make, type, and enter a model year.';
      return;
    }

    this.loadingModels = true;
    this.api
      .getModels(this.selectedMakeId, this.selectedYear, this.selectedVehicleType)
      .pipe(finalize(() => (this.loadingModels = false)))
      .subscribe({
        next: models => (this.models = models),
        error: () => (this.errorMessage = 'Failed to load models. Please try again.')
      });
  }
}
