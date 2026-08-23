using EuP.Application.Features.CourseCategoryFeature.Queries.Query;
using EuP.Application.Helper;
using EuP.Infrastructure.Extension;

var builder = WebApplication.CreateBuilder(args);

// ======================
// Services
// ======================
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();

// Infrastructure / Persistence
builder.Services.AddDbContext(builder.Configuration);

// Identity + Auth
builder.Services.AddIdentityService(builder.Configuration);

// MediatR (مرة واحدة فقط)
builder.Services.AddMediatRService(typeof(GetCourseCategoryDtoByIdQuery).Assembly);

// AutoMapper
builder.Services.AddAutoMapperProfile();

// Swagger
builder.Services.AddSwaggerOpenAPI();

// Email
builder.Services.AddEmailServices(builder.Configuration);
builder.Services.AddFileSetting(builder.Configuration);
builder.Services.AddCurrentUserService();
builder.Services.AddHostedService<StartupTaskService>();

// CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("DefaultCors", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

var app = builder.Build();

// ======================
// Pipeline
// ======================
app.ConfigureSwagger();

app.UseHttpsRedirection();
app.UseStaticFiles();

app.UseCors("DefaultCors");

app.UseRouting();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

await app.RunAsync();
