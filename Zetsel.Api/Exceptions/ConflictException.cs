using Microsoft.AspNetCore.Http;

namespace Zetsel.Api.Exceptions;

public class ConflictException : AppException
{
    public override int StatusCode => StatusCodes.Status409Conflict;

    public ConflictException(string message) : base(message)
    {
    }
}
