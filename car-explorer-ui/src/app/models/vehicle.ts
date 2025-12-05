export interface VehicleMake {
  id: number;
  name: string;
}

export interface VehicleType {
  id: number;
  name: string;
}

export interface VehicleModel {
  makeId: number;
  makeName: string;
  modelId: number;
  modelName: string;
}
