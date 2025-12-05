using System.Text.Json.Serialization;

namespace CarExplorer.Api.Models;

public record MakeDto(int Id, string Name);

public record VehicleTypeDto(int Id, string Name);

public record VehicleModelDto(int MakeId, string MakeName, int ModelId, string ModelName);

public class NhtsaResponse<T>
{
    [JsonPropertyName("Count")]
    public int Count { get; init; }

    [JsonPropertyName("Message")]
    public string? Message { get; init; }

    [JsonPropertyName("Results")]
    public List<T> Results { get; init; } = [];
}

public class NhtsaMake
{
    [JsonPropertyName("Make_ID")]
    public int MakeId { get; init; }

    [JsonPropertyName("Make_Name")]
    public string MakeName { get; init; } = string.Empty;
}

public class NhtsaVehicleType
{
    [JsonPropertyName("VehicleTypeId")]
    public int VehicleTypeId { get; init; }

    [JsonPropertyName("VehicleTypeName")]
    public string VehicleTypeName { get; init; } = string.Empty;
}

public class NhtsaModel
{
    [JsonPropertyName("Make_ID")]
    public int MakeId { get; init; }

    [JsonPropertyName("Make_Name")]
    public string MakeName { get; init; } = string.Empty;

    [JsonPropertyName("Model_ID")]
    public int ModelId { get; init; }

    [JsonPropertyName("Model_Name")]
    public string ModelName { get; init; } = string.Empty;
}
