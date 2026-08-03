using Core.Infrastructure.Architecture;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[ApiController]
[Route("api/v{version:apiVersion}/widgets")]
[BelongsToModule("Widgets")]
public class WidgetController : ControllerBase
{
    [HttpGet]
    [PermissionRequired("widgets.view")]
    public IActionResult List() => Ok();
}
