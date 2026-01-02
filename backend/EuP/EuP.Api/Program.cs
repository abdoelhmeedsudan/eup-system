using EuP.Infrastructure.Extension;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();

builder.Services.AddDbContext(builder.Configuration);
builder.Services.AddIdentityService(builder.Configuration);
builder.Services.AddMediatRService();
builder.Services.AddAutoMapperProfile();
builder.Services.AddSwaggerOpenAPI();
builder.Services.AddEmailServices(builder.Configuration);

var app = builder.Build();

app.ConfigureSwagger();

app.UseHttpsRedirection();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();