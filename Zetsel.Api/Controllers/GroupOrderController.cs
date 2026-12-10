using Microsoft.AspNetCore.Mvc;
using Zetsel.Api.Dtos;
using Zetsel.Api.Services;

namespace Zetsel.Api.Controllers;

[ApiController]
[Route("api/grouporders")]
public class GroupOrdersController : ControllerBase
{
    private readonly IGroupOrderService _orders;

    public GroupOrdersController(IGroupOrderService orders)
    {
        _orders = orders;
    }

    [HttpGet]
    public async Task<ActionResult<List<GroupOrderDto>>> GetAll()
    {
        var orders = await _orders.GetAllAsync();
        return Ok(orders);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<GroupOrderDto>> GetById(int id)
    {
        var order = await _orders.GetByIdAsync(id);

        if (order is null)
            return NotFound();

        return Ok(order);
    }

    [HttpPost]
    public async Task<ActionResult<GroupOrderDto>> Create(
        CreateGroupOrderDto dto)
    {
        var order = await _orders.CreateAsync(dto);

        return CreatedAtAction(
            nameof(GetById),
            new { id = order.Id },
            order);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<GroupOrderDto>> Update(
        int id,
        UpdateGroupOrderDto dto)
    {
        var order = await _orders.UpdateAsync(id, dto);

        if (order is null)
            return NotFound();

        return Ok(order);
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var deleted = await _orders.DeleteAsync(id);

        if (!deleted)
            return NotFound();

        return NoContent();
    }
}
