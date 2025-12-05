using CarExplorer.Api.Models;

namespace CarExplorer.Api.Services;

public interface INhtsaClient
{
    Task<IReadOnlyList<MakeDto>> GetMakesAsync(CancellationToken cancellationToken = default);
    Task<IReadOnlyList<VehicleTypeDto>> GetVehicleTypesAsync(int makeId, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<VehicleModelDto>> GetModelsAsync(int makeId, int year, string vehicleType, CancellationToken cancellationToken = default);
}
