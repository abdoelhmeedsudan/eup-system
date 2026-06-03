using EuP.Domain.HelperServices;
using Microsoft.AspNetCore.Hosting;

namespace EuP.Infrastructure.Services
{
    public class FileStorageService : IFileStorageService
    {
        private readonly IWebHostEnvironment _environment;

        public FileStorageService(IWebHostEnvironment environment)
        {
            _environment = environment;
        }

        public async Task<string> SaveAsync(Stream fileStream, string originalFileName, string folderName, CancellationToken cancellationToken = default)
        {
            if (fileStream == null || !fileStream.CanRead)
                throw new ArgumentException("Invalid file stream.", nameof(fileStream));

            if (string.IsNullOrWhiteSpace(originalFileName))
                throw new ArgumentException("File name is required.", nameof(originalFileName));

            var rootPath = _environment.WebRootPath;
            if (string.IsNullOrWhiteSpace(rootPath))
            {
                rootPath = Path.Combine(_environment.ContentRootPath, "wwwroot");
            }

            var folderPath = Path.Combine(rootPath, folderName);
            Directory.CreateDirectory(folderPath);

            var extension = Path.GetExtension(originalFileName);
            var safeName = $"{Guid.NewGuid():N}{extension}";
            var filePath = Path.Combine(folderPath, safeName);

            await using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await fileStream.CopyToAsync(stream, cancellationToken);
            }

            return $"/{folderName}/{safeName}";
        }
    }
}
