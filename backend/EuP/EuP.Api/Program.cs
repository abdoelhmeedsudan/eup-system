using EuP.Application.Features.CourseCategoryFeature.Queries.Query;
using EuP.Infrastructure.Extension;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();

builder.Services.AddDbContext(builder.Configuration);
builder.Services.AddIdentityService(builder.Configuration);
builder.Services.AddMediatRService();
builder.Services.AddAutoMapperProfile();
builder.Services.AddSwaggerOpenAPI();
builder.Services.AddEmailServices(builder.Configuration);
builder.Services.AddMediatRService((typeof(GetCourseCategoryDtoByIdQuery).Assembly));


var app = builder.Build();

app.ConfigureSwagger();

app.UseHttpsRedirection();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();