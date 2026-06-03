namespace EuP.Domain.HelperServices
{
    public interface IFileStorageService
    {
        Task<string> SaveAsync(Stream fileStream, string originalFileName, string folderName, CancellationToken cancellationToken = default);
    }
}
