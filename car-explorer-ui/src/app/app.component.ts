import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { DropdownModule } from 'primeng/dropdown';
import { ToastModule } from 'primeng/toast';
import { finalize } from 'rxjs';
import { VehicleMake, VehicleModel, VehicleType } from './models/vehicle';
import { VehicleApiService } from './services/vehicle-api.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, DropdownModule, ToastModule],
  providers: [MessageService],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  title = 'Car Explorer';
  makes: VehicleMake[] = [];
  makeFilterTerm = '';
  private readonly defaultVisibleMakes = 50;
  vehicleTypes: VehicleType[] = [];
  models: VehicleModel[] = [];

  selectedMakeId: number | null = null;
  selectedVehicleType: string | null = null;
  selectedYear: number | null = null;

  loadingMakes = false;
  loadingTypes = false;
  loadingModels = false;
  errorMessage = '';

  constructor(private api: VehicleApiService, private messages: MessageService) {}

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
        error: () => this.handleError('Failed to load vehicle types.')
      });
  }

  onMakeFilter(term: string): void {
    this.makeFilterTerm = term ?? '';
  }

  get displayedMakes(): VehicleMake[] {
    const term = this.makeFilterTerm.trim().toLowerCase();
    if (!term) {
      return this.makes.slice(0, this.defaultVisibleMakes);
    }
    return this.makes.filter(m => m.name.toLowerCase().includes(term));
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
        error: () => this.handleError('Failed to load models. Please try again.')
      });
  }

  reset(): void {
    this.selectedMakeId = null;
    this.selectedVehicleType = null;
    this.selectedYear = null;
    this.vehicleTypes = [];
    this.models = [];
    this.makeFilterTerm = '';
    this.errorMessage = '';
  }

  private handleError(message: string): void {
    this.errorMessage = message;
    this.messages.add({ severity: 'error', summary: 'Error', detail: message, life: 4000 });
  }
}
