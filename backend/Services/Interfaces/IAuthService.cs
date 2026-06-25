using System.Threading.Tasks;
using WebApplication1.Models.DTOs;

namespace WebApplication1.Services.Interfaces
{
    public interface IAuthService
    {
        Task<LoginResponseDto?> LoginAsync(LoginDto dto);
        Task<bool> CreateUserAsync(CreateUserDto dto);
    }
}
