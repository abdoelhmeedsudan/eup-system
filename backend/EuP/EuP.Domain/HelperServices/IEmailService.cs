
namespace EuP.Domain.HelperServices
{
    public interface IEmailService
    {
        Task<int> SendAsync(string subject, string body, string receiver, string receiverName);
        Task<int> SendWithTemplateAsync<T>(string subject, T bodyData, string mailTemplateSerial, string receiver, string receiverName);
    }
}