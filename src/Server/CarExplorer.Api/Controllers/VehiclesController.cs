using CarExplorer.Api.Models;
using CarExplorer.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace CarExplorer.Api.Controllers;

[ApiController]
[Route("api")]
public class VehiclesController(INhtsaClient client, ILogger<VehiclesController> logger) : ControllerBase
{
    private readonly INhtsaClient _client = client;
    private readonly ILogger<VehiclesController> _logger = logger;

    [HttpGet("makes")]
    public async Task<ActionResult<IReadOnlyList<MakeDto>>> GetMakes(CancellationToken cancellationToken)
    {
        var makes = await _client.GetMakesAsync(cancellationToken);
        return Ok(makes);
    }

    [HttpGet("makes/{makeId:int}/types")]
    public async Task<ActionResult<IReadOnlyList<VehicleTypeDto>>> GetVehicleTypes(int makeId, CancellationToken cancellationToken)
    {
        if (makeId <= 0) return BadRequest("makeId must be positive.");
 
        var types = await _client.GetVehicleTypesAsync(makeId, cancellationToken);
        return Ok(types);
    }

    [HttpGet("makes/{makeId:int}/models")]
    public async Task<ActionResult<IReadOnlyList<VehicleModelDto>>> GetModels(
        int makeId,
        [FromQuery] int year,
        [FromQuery] string vehicleType,
        CancellationToken cancellationToken)
    {
        if (makeId <= 0) return BadRequest("makeId must be positive.");
        if (year <= 0) return BadRequest("year must be provided.");
        if (string.IsNullOrWhiteSpace(vehicleType)) return BadRequest("vehicleType is required.");

        try
        {
            var models = await _client.GetModelsAsync(makeId, year, vehicleType, cancellationToken);
            return Ok(models);
        }
        catch (HttpRequestException ex)
        {
            _logger.LogError(ex, "Failed to fetch models for {MakeId} {Year} {Type}", makeId, year, vehicleType);
            return StatusCode(StatusCodes.Status502BadGateway, "Upstream API error.");
        }
    }
}
