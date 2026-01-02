using Microsoft.Extensions.Options;
using System.Net;
using System.Net.Mail;
using System.Reflection;
using System.Text;

namespace EuP.Domain.HelperServices
{
    public class EmailService : IEmailService
    {
        private readonly EmailSettings _emailSettings;

        public EmailService(IOptions<EmailSettings> options)
        {
            _emailSettings = options.Value ?? throw new ArgumentNullException(nameof(options));
        }

        public async Task<int> SendAsync(string subject, string body, string receiver, string receiverName)
        {
            try
            {
                // التحقق من صحة المدخلات
                if (string.IsNullOrEmpty(subject))
                    throw new ArgumentException("Subject cannot be null or empty", nameof(subject));

                if (string.IsNullOrEmpty(body))
                    throw new ArgumentException("Body cannot be null or empty", nameof(body));

                if (string.IsNullOrEmpty(receiver))
                    throw new ArgumentException("Receiver cannot be null or empty", nameof(receiver));

                var smtpClient = new SmtpClient(_emailSettings.SmtpServer)
                {
                    Port = _emailSettings.SmtpPort,
                    EnableSsl = _emailSettings.EnableSsl,
                    UseDefaultCredentials = false,
                    Credentials = new NetworkCredential(_emailSettings.SmtpUsername, _emailSettings.SmtpPassword)
                };

                var fromAddress = new MailAddress(_emailSettings.SenderEmail, _emailSettings.SenderName);
                var toAddress = new MailAddress(receiver, receiverName);
                var mailMessage = new MailMessage(fromAddress, toAddress)
                {
                    Subject = subject,
                    SubjectEncoding = Encoding.UTF8,
                    Body = body,
                    BodyEncoding = Encoding.UTF8,
                    IsBodyHtml = true
                };

                await smtpClient.SendMailAsync(mailMessage);

                // تنظيف الموارد
                mailMessage.Dispose();
                smtpClient.Dispose();

                Console.WriteLine("Email sent successfully.");
                return 1;
            }
            catch (SmtpException ex)
            {
                Console.WriteLine($"Failed to send email. SMTP error: {ex.Message}");
                return -1;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"An error occurred: {ex.Message}");
                return -1;
            }
        }

        public async Task<int> SendWithTemplateAsync<T>(string subject, T bodyData, string mailTemplateSerial, string receiver, string receiverName)
        {
            try
            {
                // التحقق من صحة المدخلات
                if (bodyData == null)
                    throw new ArgumentNullException(nameof(bodyData));

                if (string.IsNullOrEmpty(mailTemplateSerial))
                    throw new ArgumentException("Mail template serial cannot be null or empty", nameof(mailTemplateSerial));

                if (string.IsNullOrEmpty(subject))
                    throw new ArgumentException("Subject cannot be null or empty", nameof(subject));

                if (string.IsNullOrEmpty(receiver))
                    throw new ArgumentException("Receiver cannot be null or empty", nameof(receiver));

                // قراءة قالب البريد الإلكتروني
                string templateContent = GetTemplateContent(mailTemplateSerial);

                // تعبئة القالب بالبيانات
                string emailBody = PopulateTemplate(templateContent, bodyData);

                // إرسال البريد الإلكتروني باستخدام القالب المعبأ
                return await SendAsync(subject, emailBody, receiver, receiverName);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"An error occurred while sending template email: {ex.Message}");
                return -1;
            }
        }

        // الحصول على محتوى القالب
        private string GetTemplateContent(string mailTemplateSerial)
        {
            return mailTemplateSerial switch
            {
                "REGISTER_VERIFY" => @"
                <html>
                  <body dir='rtl' style='font-family:Tahoma, Arial; background:#f7f9fc; padding:24px; color:#1f2937;'>
                    <table align='center' cellpadding='0' cellspacing='0' style='max-width:520px; width:100%; background:#ffffff; border-radius:12px; box-shadow:0 8px 28px rgba(15,23,42,0.08); overflow:hidden;'>
                      <tr>
                        <td style='background:#1a73e8; color:#fff; padding:18px 20px; font-size:18px; font-weight:bold;'>تأكيد الحساب</td>
                      </tr>
                      <tr>
                        <td style='padding:20px; font-size:15px; line-height:1.7;'>
                          <p style='margin:0 0 8px;'>مرحباً {{Name}},</p>
                          <p style='margin:0 0 16px;'>استخدم الرابط أو الرمز أدناه لتفعيل حسابك:</p>
                          <p style='margin:0 0 18px; text-align:center;'>
                            <a href='{{ActionUrl}}' style='display:inline-block; padding:12px 22px; background:#1a73e8; color:#fff; text-decoration:none; border-radius:8px; font-weight:bold;'>تأكيد الحساب</a>
                          </p>
                          <div style='text-align:center; margin:12px 0 8px; color:#6b7280;'>أو استخدم هذا الرمز</div>
                          <div style='text-align:center; font-size:20px; letter-spacing:2px; font-weight:bold; color:#111827;'>{{Code}}</div>
                          <p style='margin:18px 0 0; color:#6b7280;'>إذا لم تطلب التسجيل، يمكنك تجاهل هذه الرسالة.</p>
                        </td>
                      </tr>
                    </table>
                  </body>
                </html>",

                "FORGOT_PASSWORD" => @"
                <html>
                  <body dir='rtl' style='font-family:Tahoma, Arial; background:#f7f9fc; padding:24px; color:#1f2937;'>
                    <table align='center' cellpadding='0' cellspacing='0' style='max-width:520px; width:100%; background:#ffffff; border-radius:12px; box-shadow:0 8px 28px rgba(15,23,42,0.08); overflow:hidden;'>
                      <tr>
                        <td style='background:#d97706; color:#fff; padding:18px 20px; font-size:18px; font-weight:bold;'>إعادة تعيين كلمة المرور</td>
                      </tr>
                      <tr>
                        <td style='padding:20px; font-size:15px; line-height:1.7;'>
                          <p style='margin:0 0 8px;'>مرحباً {{Name}},</p>
                          <p style='margin:0 0 16px;'>استخدم الرابط أو الرمز أدناه لإعادة تعيين كلمة المرور:</p>
                          <p style='margin:0 0 18px; text-align:center;'>
                            <a href='{{ActionUrl}}' style='display:inline-block; padding:12px 22px; background:#d97706; color:#fff; text-decoration:none; border-radius:8px; font-weight:bold;'>إعادة التعيين</a>
                          </p>
                          <div style='text-align:center; margin:12px 0 8px; color:#6b7280;'>أو استخدم هذا الرمز</div>
                          <div style='text-align:center; font-size:20px; letter-spacing:2px; font-weight:bold; color:#111827;'>{{Code}}</div>
                          <p style='margin:18px 0 0; color:#6b7280;'>إذا لم تطلب إعادة التعيين، تجاهل الرسالة.</p>
                        </td>
                      </tr>
                    </table>
                  </body>
                </html>",

                "RESET_SUCCESS" => @"
                <html>
                  <body dir='rtl' style='font-family:Tahoma, Arial; background:#f7f9fc; padding:24px; color:#1f2937;'>
                    <table align='center' cellpadding='0' cellspacing='0' style='max-width:520px; width:100%; background:#ffffff; border-radius:12px; box-shadow:0 8px 28px rgba(15,23,42,0.08); overflow:hidden;'>
                      <tr>
                        <td style='background:#16a34a; color:#fff; padding:18px 20px; font-size:18px; font-weight:bold;'>تمت إعادة التعيين</td>
                      </tr>
                      <tr>
                        <td style='padding:20px; font-size:15px; line-height:1.7;'>
                          <p style='margin:0 0 8px;'>مرحباً {{Name}},</p>
                          <p style='margin:0 0 12px;'>تم إعادة تعيين كلمة المرور بنجاح.</p>
                          <p style='margin:0; color:#6b7280;'>إذا لم تكن أنت من قام بالطلب، يرجى التواصل مع الدعم.</p>
                        </td>
                      </tr>
                    </table>
                  </body>
                </html>",

                "CHANGE_PASSWORD" => @"
                <html>
                  <body dir='rtl' style='font-family:Tahoma, Arial; background:#f7f9fc; padding:24px; color:#1f2937;'>
                    <table align='center' cellpadding='0' cellspacing='0' style='max-width:520px; width:100%; background:#ffffff; border-radius:12px; box-shadow:0 8px 28px rgba(15,23,42,0.08); overflow:hidden;'>
                      <tr>
                        <td style='background:#0ea5e9; color:#fff; padding:18px 20px; font-size:18px; font-weight:bold;'>تم تغيير كلمة المرور</td>
                      </tr>
                      <tr>
                        <td style='padding:20px; font-size:15px; line-height:1.7;'>
                          <p style='margin:0 0 8px;'>مرحباً {{Name}},</p>
                          <p style='margin:0 0 12px;'>تم تغيير كلمة المرور بنجاح.</p>
                          <p style='margin:0; color:#6b7280;'>إذا لم تكن أنت من قام بالتغيير، تواصل مع الدعم فوراً.</p>
                        </td>
                      </tr>
                    </table>
                  </body>
                </html>",

                _ => "<html><body><p>Hello {{Name}}</p></body></html>"
            };
        }


        private string PopulateTemplate<T>(string templateContent, T body)
        {
            if (body == null)
                return templateContent;

            Type type = typeof(T);
            PropertyInfo[] properties = type.GetProperties();

            foreach (var property in properties)
            {
                string placeholder = $"{{{{{property.Name}}}}}";
                object value = property.GetValue(body) ?? string.Empty;
                templateContent = templateContent.Replace(placeholder, value.ToString());
            }

            return templateContent;
        }
    }
}
