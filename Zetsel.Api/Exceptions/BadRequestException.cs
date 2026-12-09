using Microsoft.AspNetCore.Http;

namespace Zetsel.Api.Exceptions;

public class BadRequestException : AppException
{
    public override int StatusCode => StatusCodes.Status400BadRequest;

    public BadRequestException(string message) : base(message)
    {
    }
}
