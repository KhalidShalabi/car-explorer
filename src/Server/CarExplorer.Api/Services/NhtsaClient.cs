using System.Text.Json;
using CarExplorer.Api.Models;

namespace CarExplorer.Api.Services;

public class NhtsaClient(HttpClient httpClient) : INhtsaClient
{
    private readonly HttpClient _httpClient = httpClient;
    private static readonly JsonSerializerOptions SerializerOptions = new() { PropertyNameCaseInsensitive = true };

    public async Task<IReadOnlyList<MakeDto>> GetMakesAsync(CancellationToken cancellationToken = default)
    {
        var response = await _httpClient.GetAsync("getallmakes?format=json", cancellationToken);
        response.EnsureSuccessStatusCode();

        var data = await DeserializeAsync<NhtsaResponse<NhtsaMake>>(response, cancellationToken);
        return data.Results
            .Select(make => new MakeDto(make.MakeId, make.MakeName))
            .OrderBy(m => m.Name)
            .ToList();
    }

    public async Task<IReadOnlyList<VehicleTypeDto>> GetVehicleTypesAsync(int makeId, CancellationToken cancellationToken = default)
    {
        var response = await _httpClient.GetAsync($"GetVehicleTypesForMakeId/{makeId}?format=json", cancellationToken);
        response.EnsureSuccessStatusCode();

        var data = await DeserializeAsync<NhtsaResponse<NhtsaVehicleType>>(response, cancellationToken);
        return data.Results
            .DistinctBy(vt => vt.VehicleTypeId)
            .Select(vt => new VehicleTypeDto(vt.VehicleTypeId, vt.VehicleTypeName))
            .OrderBy(vt => vt.Name)
            .ToList();
    }

    public async Task<IReadOnlyList<VehicleModelDto>> GetModelsAsync(int makeId, int year, string vehicleType, CancellationToken cancellationToken = default)
    {
        var encodedType = Uri.EscapeDataString(vehicleType);
        var response = await _httpClient.GetAsync($"GetModelsForMakeIdYear/makeId/{makeId}/modelyear/{year}/vehicletype/{encodedType}?format=json", cancellationToken);
        response.EnsureSuccessStatusCode();

        var data = await DeserializeAsync<NhtsaResponse<NhtsaModel>>(response, cancellationToken);
        return data.Results
            .Select(model => new VehicleModelDto(model.MakeId, model.MakeName, model.ModelId, model.ModelName))
            .OrderBy(m => m.ModelName)
            .ToList();
    }

    private static async Task<T> DeserializeAsync<T>(HttpResponseMessage response, CancellationToken cancellationToken)
    {
        await using var stream = await response.Content.ReadAsStreamAsync(cancellationToken);
        var payload = await JsonSerializer.DeserializeAsync<T>(stream, SerializerOptions, cancellationToken);
        return payload ?? throw new InvalidOperationException("Failed to deserialize API response.");
    }
}
