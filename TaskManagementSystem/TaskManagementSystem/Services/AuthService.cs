using AutoMapper;
using Microsoft.AspNetCore.Identity;
using TaskManagement.API.Models.Auth;
using TaskManagement.API.Models.ViewModels;
using TaskManagement.Core.Entities;
using TaskManagement.Infrastructure.Data;
using TaskManagementCore.Interfaces;
using TaskManagement.API.Services;
using TaskManagement.API.Services;

namespace TaskManagement.API.Services
{
    public class AuthService : IAuthService
    {
        private readonly IUserRepository _users;
        private readonly IPasswordHasher<User> _hasher;
        private readonly IJwtTokenService _jwt;
        private readonly IMapper _mapper;
        private readonly ApplicationDbContext _context;
        private readonly ILogger<AuthService> _logger;

        public AuthService(
            IUserRepository users,
            IPasswordHasher<User> hasher, 
            IJwtTokenService jwt,
            IMapper mapper,
            ApplicationDbContext context,
            ILogger<AuthService> logger)
        {
            _users = users;
            _hasher = hasher;
            _jwt = jwt;
            _mapper = mapper;
            _context = context;
            _logger = logger;
        }

        public async Task<LoginResponse?> LoginAsync(LoginRequest request)
        {
            try
            {
                var user = await _users.GetByEmailAsync(request.Email);
                if (user == null)
                {
                    _logger.LogWarning("Login attempt with non-existent email: {Email}", request.Email);
                    return null;
                }

                var passwordResult = _hasher.VerifyHashedPassword(user, user.PasswordHash, request.Password);
                if (passwordResult != PasswordVerificationResult.Success)
                {
                    _logger.LogWarning("Invalid password attempt for user: {UserId}", user.Id);
                    return null;
                }

                var token = _jwt.GenerateToken(user);
                var response = new LoginResponse
                {
                    Token = token,
                    ExpiresAt = DateTime.UtcNow.AddHours(24),
                    User = _mapper.Map<UserViewModel>(user)
                };

                _logger.LogInformation("User successfully logged in: {UserId}", user.Id);
                return response;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error during login for email: {Email}", request.Email);
                return null;
            }
        }

        public async Task<LoginResponse?> RegisterAsync(RegisterRequest request)
        {
            try
            {
                
                var existingUser = await _users.GetByEmailAsync(request.Email);
                if (existingUser != null)
                {
                    return null;
                }

                
                var user = _mapper.Map<User>(request);
                user.PasswordHash = _hasher.HashPassword(user, request.Password);

                await _users.AddAsync(user);
                await _context.SaveChangesAsync();

                
                var token = _jwt.GenerateToken(user);
                var response = new LoginResponse
                {
                    Token = token,
                    ExpiresAt = DateTime.UtcNow.AddHours(24),
                    User = _mapper.Map<UserViewModel>(user)
                };

                _logger.LogInformation("New user registered: {UserId}", user.Id);
                return response;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error during registration for email: {Email}", request.Email);
                return null;
            }
        }
    }
}
