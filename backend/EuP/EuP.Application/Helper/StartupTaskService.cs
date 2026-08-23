using EuP.Domain.Entities.Application;
using EuP.Domain.Entities.UserManagement;
using EuP.Domain.Enums;
using EuP.Persistent.Contexts;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace EuP.Application.Helper
{
    public class StartupTaskService : IHostedService
    {
        private const string SystemUser = "System";
        private readonly IServiceScopeFactory _scopeFactory;
        private readonly ILogger<StartupTaskService> _logger;

        private static readonly Guid CatInstruments = Guid.Parse("A11A1111-1111-4111-8111-111111111111");
        private static readonly Guid CatImaging = Guid.Parse("A22A2222-2222-4222-8222-222222222222");
        private static readonly Guid CatBiosignals = Guid.Parse("A33A3333-3333-4333-8333-333333333333");
        private static readonly Guid CatBiomaterials = Guid.Parse("A44A4444-4444-4444-8444-444444444444");
        private static readonly Guid CatClinical = Guid.Parse("A55A5555-5555-4555-8555-555555555555");

        private static readonly Guid CourseIntro = Guid.Parse("B11B1111-1111-4111-8111-111111111101");
        private static readonly Guid CourseDevices = Guid.Parse("B22B2222-2222-4222-8222-222222222202");
        private static readonly Guid CourseImaging = Guid.Parse("B33B3333-3333-4333-8333-333333333303");
        private static readonly Guid CourseSignals = Guid.Parse("B44B4444-4444-4444-8444-444444444404");
        private static readonly Guid CourseMaterials = Guid.Parse("B55B5555-5555-4555-8555-555555555505");
        private static readonly Guid CourseSafety = Guid.Parse("B66B6666-6666-4666-8666-666666666606");

        public StartupTaskService(
            IServiceScopeFactory scopeFactory,
            ILogger<StartupTaskService> logger)
        {
            _scopeFactory = scopeFactory;
            _logger = logger;
        }

        public async Task StartAsync(CancellationToken cancellationToken)
        {
            try
            {
                using var scope = _scopeFactory.CreateScope();
                var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
                var userManager = scope.ServiceProvider.GetRequiredService<UserManager<AppUser>>();
                var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

                await SeedRolesAsync(roleManager);
                var users = await SeedUsersAsync(userManager);
                await SeedCatalogAsync(context, users, cancellationToken);

                _logger.LogInformation("Biomedical demo data is ready.");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to seed biomedical demo data.");
            }
        }

        public Task StopAsync(CancellationToken cancellationToken) => Task.CompletedTask;

        private async Task SeedRolesAsync(RoleManager<IdentityRole> roleManager)
        {
            foreach (var role in new[] { "Admin", "Instructor", "Student" })
            {
                if (await roleManager.RoleExistsAsync(role))
                    continue;

                await roleManager.CreateAsync(new IdentityRole
                {
                    Name = role,
                    NormalizedName = role.ToUpperInvariant()
                });
            }
        }

        private async Task<SeedUsers> SeedUsersAsync(UserManager<AppUser> userManager)
        {
            var admin = await EnsureUserAsync(userManager, "Admin@gmail.com", "Admin", "مدير منصة الهندسة الطبية", "Admin@0489", "Admin");
            var instructor = await EnsureUserAsync(userManager, "Instructor@gmail.com", "Instructor", "د. سارة القحطاني", "Instructor@0489", "Instructor");
            var instructor2 = await EnsureUserAsync(userManager, "clinical.eng@eup.sa", "ClinicalEng", "م. فهد العتيبي", "Instructor@0489", "Instructor");
            var student = await EnsureUserAsync(userManager, "Student@gmail.com", "Student", "خالد السالم", "Student@0489", "Student");
            var student2 = await EnsureUserAsync(userManager, "lama.intern@eup.sa", "LamaIntern", "لمى الشهري", "Student@0489", "Student");

            return new SeedUsers(admin.Id, instructor.Id, instructor2.Id, student.Id, student2.Id);
        }

        private async Task<AppUser> EnsureUserAsync(
            UserManager<AppUser> userManager,
            string email,
            string userName,
            string fullName,
            string password,
            string role)
        {
            var user = await userManager.FindByEmailAsync(email);
            if (user == null)
            {
                user = new AppUser
                {
                    UserName = userName,
                    Email = email,
                    FullName = fullName,
                    EmailConfirmed = true
                };

                var created = await userManager.CreateAsync(user, password);
                if (!created.Succeeded)
                    throw new InvalidOperationException($"Failed to seed {email}: {string.Join(", ", created.Errors.Select(e => e.Description))}");
            }

            if (!await userManager.IsInRoleAsync(user, role))
                await userManager.AddToRoleAsync(user, role);

            return user;
        }

        private async Task SeedCatalogAsync(ApplicationDbContext context, SeedUsers users, CancellationToken ct)
        {
            await EnsureCategoriesAsync(context, ct);

            if (await context.Courses.AnyAsync(x => x.Id == CourseIntro, ct))
                return;

            var intro = CreateCourse(
                CourseIntro, users.InstructorId, CatClinical,
                "مقدمة في الهندسة الطبية الحيوية",
                "Introduction to Biomedical Engineering",
                "الأساس العلمي لمهنة المهندس الطبي داخل المستشفى والصناعة.",
                "The scientific foundation of the clinical and industrial BME career.",
                "تعرّف على تاريخ التخصص، دورة حياة الجهاز الطبي، ودور المهندس الطبي بين الطبيب والفني والمصنع. الدورة تربط التشريح الوظيفي بمتطلبات التصميم والسلامة.",
                "Learn the history of the field, the medical-device lifecycle, and the biomedical engineer's role between clinician, technician, and manufacturer.",
                CourseLevel.Beginner, 249, 480, CourseStatus.Published, 4.7, 18, 2,
                "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1200",
                "https://www.youtube.com/watch?v=8jPQjjsBbIc");

            var devices = CreateCourse(
                CourseDevices, users.InstructorId, CatInstruments,
                "الأجهزة الطبية وأساسيات الصيانة",
                "Medical Devices and Maintenance Basics",
                "مضخات التسريب، أجهزة المراقبة، وأجهزة التنفس من منظور مهندس سريري.",
                "Infusion pumps, patient monitors, and ventilators from a clinical engineering view.",
                "تغطي الدورة تصنيف الأجهزة حسب الخطورة، الفحص الوقائي، ومعايرة المستشعرات الشائعة في وحدات العناية. تتضمن حالات أعطال حقيقية من أقسام الطوارئ والعناية المركزة.",
                "Covers device risk classes, preventive inspection, and sensor calibration used in ICU. Includes realistic failure cases from ER and critical care.",
                CourseLevel.Intermediate, 399, 720, CourseStatus.Published, 4.8, 12, 2,
                "https://images.unsplash.com/photo-1582719471384-894fbb16e074?w=1200",
                "https://www.youtube.com/watch?v=oHg5SJYRHA0");

            var imaging = CreateCourse(
                CourseImaging, users.Instructor2Id, CatImaging,
                "التصوير الطبي: الأشعة والرنين والموجات",
                "Medical Imaging: X-ray, MRI and Ultrasound",
                "مبادئ تكوين الصورة وجودة الصورة والسلامة الإشعاعية.",
                "Image formation, image quality, and radiation safety principles.",
                "شرح فيزيائي مبسّط لتوهين الأشعة، مجالات الرنين المغناطيسي، ومسبار الموجات فوق الصوتية، مع معايير ضمان الجودة اليومية لجهاز الأشعة.",
                "A practical physics walkthrough of X-ray attenuation, MRI fields, and ultrasound probes, plus daily QA checks for radiography systems.",
                CourseLevel.Intermediate, 449, 840, CourseStatus.Published, 4.6, 9, 1,
                "https://images.unsplash.com/photo-1516549655169-df83a0774514?w=1200",
                "https://www.youtube.com/watch?v=1C3qYdDYnOs");

            var signals = CreateCourse(
                CourseSignals, users.InstructorId, CatBiosignals,
                "الإشارات الحيوية: تخطيط القلب والدماغ",
                "Biosignals: ECG and EEG Fundamentals",
                "اكتساب الإشارة، إزالة الضجيج، واستخراج المعالم السريرية.",
                "Signal acquisition, noise rejection, and clinical feature extraction.",
                "من وضع الأقطاب إلى قراءة موجة QRS وموجات الدماغ الأساسية. مناسبة لطلاب الهندسة الطبية ومختصي تقنية الأجهزة.",
                "From electrode placement to QRS landmarks and basic brain rhythms. Built for BME students and device technicians.",
                CourseLevel.Intermediate, 379, 600, CourseStatus.Published, 4.9, 7, 1,
                "https://images.unsplash.com/photo-1559757175-5700b5153513?w=1200",
                "https://www.youtube.com/watch?v=x5yQjlzBM6g");

            var materials = CreateCourse(
                CourseMaterials, users.Instructor2Id, CatBiomaterials,
                "المواد الحيوية والزرعات الطبية",
                "Biomaterials and Medical Implants",
                "التوافق الحيوي، المعادن، البوليمرات، والسيراميك الطبي.",
                "Biocompatibility, metals, polymers, and medical ceramics.",
                "تشرح الدورة تفاعل الأنسجة مع الزرعة، التآكل، واختبارات ISO 10993 على مستوى تطبيقي لطلاب السنة الثالثة فما فوق.",
                "Covers tissue–implant interaction, corrosion, and ISO 10993 testing for third-year BME students and above.",
                CourseLevel.Advanced, 529, 660, CourseStatus.Published, 4.5, 6, 1,
                "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=1200",
                "https://www.youtube.com/watch?v=2v8vlXgGXwE");

            var safety = CreateCourse(
                CourseSafety, users.Instructor2Id, CatClinical,
                "السلامة الكهربائية في المستشفيات IEC 60601",
                "Hospital Electrical Safety — IEC 60601",
                "تيارات التسريب، المناطق الطبية، واختبار السلامة السنوي.",
                "Leakage currents, medical locations, and annual electrical safety tests.",
                "دورة تطبيقية لفريق الهندسة السريرية حول قياس تيار التسريب، العزل، ومتطلبات غرف العمليات حسب IEC 60601-1.",
                "A hands-on clinical engineering course on leakage current, isolation, and operating-room requirements under IEC 60601-1.",
                CourseLevel.Advanced, 599, 540, CourseStatus.Draft, 0, 0, 0,
                "https://images.unsplash.com/photo-1581093458791-9d42e3c7e933?w=1200",
                "https://www.youtube.com/watch?v=aqz-KE-bpKQ");

            context.Courses.AddRange(intro, devices, imaging, signals, materials, safety);

            var introS1 = Section(intro.Id, users.InstructorId, 1, "مدخل التخصص", "Field orientation");
            var introS2 = Section(intro.Id, users.InstructorId, 2, "الجهاز الطبي ودورة حياته", "The medical device lifecycle");
            var deviceS1 = Section(devices.Id, users.InstructorId, 1, "أجهزة المراقبة والتسريب", "Monitors and infusion");
            var deviceS2 = Section(devices.Id, users.InstructorId, 2, "الصيانة الوقائية والمعايرة", "PPM and calibration");
            var imagingS1 = Section(imaging.Id, users.Instructor2Id, 1, "فيزياء الصورة", "Imaging physics");
            var imagingS2 = Section(imaging.Id, users.Instructor2Id, 2, "ضمان الجودة والسلامة", "QA and safety");
            var signalS1 = Section(signals.Id, users.InstructorId, 1, "اكتساب إشارة ECG", "ECG acquisition");
            var signalS2 = Section(signals.Id, users.InstructorId, 2, "معالجة الإشارة", "Signal processing");
            var matS1 = Section(materials.Id, users.Instructor2Id, 1, "التوافق الحيوي", "Biocompatibility");
            var safeS1 = Section(safety.Id, users.Instructor2Id, 1, "قياسات السلامة", "Safety measurements");

            context.CourseSections.AddRange(
                introS1, introS2, deviceS1, deviceS2, imagingS1, imagingS2,
                signalS1, signalS2, matS1, safeS1);

            var introLessons = new[]
            {
                Lesson(introS1.Id, users.InstructorId, 1, true, LessonContentType.Video, 18,
                    "ما هي الهندسة الطبية؟", "What is biomedical engineering?",
                    null, null, "https://www.youtube.com/watch?v=8jPQjjsBbIc"),
                Lesson(introS1.Id, users.InstructorId, 2, false, LessonContentType.Text, 22,
                    "دور المهندس الطبي في المستشفى", "The clinical engineer's hospital role",
                    "يشمل الدور استلام الأجهزة، التدريب، إدارة الأعطال، والمشاركة في لجان السلامة وطلبات الشراء.",
                    "The role includes acceptance testing, user training, fault management, and participation in safety and procurement committees.",
                    null),
                Lesson(introS2.Id, users.InstructorId, 1, false, LessonContentType.Video, 25,
                    "دورة حياة الجهاز من التصميم إلى الإخراج", "Device lifecycle from design to decommissioning",
                    null, null, "https://www.youtube.com/watch?v=1C3qYdDYnOs"),
                Lesson(introS2.Id, users.InstructorId, 2, false, LessonContentType.Link, 12,
                    "لائحة الأجهزة الطبية في السعودية", "Saudi medical device regulations",
                    null, null, "https://www.sfda.gov.sa")
            };

            var deviceLessons = new[]
            {
                Lesson(deviceS1.Id, users.InstructorId, 1, true, LessonContentType.Video, 20,
                    "جهاز مراقبة المريض متعدد المعاملات", "Multi-parameter patient monitor",
                    null, null, "https://www.youtube.com/watch?v=x5yQjlzBM6g"),
                Lesson(deviceS1.Id, users.InstructorId, 2, false, LessonContentType.Text, 16,
                    "مضخة التسريب الذكية وأخطاء الجرعة", "Smart infusion pumps and dose errors",
                    "أخطاء البرمجة من أكثر الحوادث شيوعاً. راجع حدود الجرعة، مكتبات الدواء، وإنذار الانسداد.",
                    "Programming errors are among the most common incidents. Review hard limits, drug libraries, and occlusion alarms.",
                    null),
                Lesson(deviceS2.Id, users.InstructorId, 1, false, LessonContentType.File, 15,
                    "نموذج فحص وقائي لجهاز التنفس", "Ventilator PPM checklist",
                    null, null, "/uploads/ventilator-ppm-checklist.pdf"),
                Lesson(deviceS2.Id, users.InstructorId, 2, false, LessonContentType.Video, 28,
                    "معايرة مستشعر الضغط والتدفق", "Pressure and flow sensor calibration",
                    null, null, "https://www.youtube.com/watch?v=2v8vlXgGXwE")
            };

            var imagingLessons = new[]
            {
                Lesson(imagingS1.Id, users.Instructor2Id, 1, true, LessonContentType.Video, 24,
                    "كيف تتكوّن صورة الأشعة السينية", "How an X-ray image is formed",
                    null, null, "https://www.youtube.com/watch?v=1C3qYdDYnOs"),
                Lesson(imagingS1.Id, users.Instructor2Id, 2, false, LessonContentType.Text, 18,
                    "مكونات جهاز الرنين المغناطيسي", "MRI system building blocks",
                    "المغناطيس الرئيسي، ملفات التدرج، وملف التردد الراديوي تحدد التباين والدقة المكانية.",
                    "The main magnet, gradient coils, and RF coil determine contrast and spatial resolution.",
                    null),
                Lesson(imagingS2.Id, users.Instructor2Id, 1, false, LessonContentType.Link, 10,
                    "دليل السلامة الإشعاعية", "Radiation safety guidance",
                    null, null, "https://www.iaea.org/resources/rpop")
            };

            var signalLessons = new[]
            {
                Lesson(signalS1.Id, users.InstructorId, 1, true, LessonContentType.Video, 19,
                    "وضع أقطاب تخطيط القلب 12 derivations", "12-lead ECG electrode placement",
                    null, null, "https://www.youtube.com/watch?v=x5yQjlzBM6g"),
                Lesson(signalS1.Id, users.InstructorId, 2, false, LessonContentType.Text, 14,
                    "مصادر الضجيج: الحركة وقدرة المستشفى", "Noise sources: motion and mains interference",
                    "استخدم مرشح 50 هرتز بحذر حتى لا تشوّه موجة QRS، وثبّت الكابلات لتقليل حركة الأقطاب.",
                    "Apply a 50 Hz notch carefully so QRS morphology is preserved, and strain-relieve cables to reduce motion artifact.",
                    null),
                Lesson(signalS2.Id, users.InstructorId, 1, false, LessonContentType.Video, 26,
                    "استخراج معدل القلب وكشف اضطراب النظم", "Heart-rate extraction and arrhythmia flags",
                    null, null, "https://www.youtube.com/watch?v=8jPQjjsBbIc")
            };

            var materialLessons = new[]
            {
                Lesson(matS1.Id, users.Instructor2Id, 1, true, LessonContentType.Video, 21,
                    "ما هو التوافق الحيوي؟", "What is biocompatibility?",
                    null, null, "https://www.youtube.com/watch?v=2v8vlXgGXwE"),
                Lesson(matS1.Id, users.Instructor2Id, 2, false, LessonContentType.Text, 20,
                    "اختبارات ISO 10993 الأساسية", "Core ISO 10993 tests",
                    "السمية الخلوية، التحسس، والتهيج هي نقطة البداية قبل اختبارات الزرع طويلة الأمد.",
                    "Cytotoxicity, sensitization, and irritation are the starting battery before long-term implantation studies.",
                    null)
            };

            var safetyLessons = new[]
            {
                Lesson(safeS1.Id, users.Instructor2Id, 1, false, LessonContentType.Text, 17,
                    "قياس تيار التسريب في جهاز مراقبة", "Measuring leakage current on a monitor",
                    "اتبع إجراء IEC 62353 للقياس أثناء الخدمة، وسجّل القيمة قبل إعادة الجهاز للقسم.",
                    "Follow IEC 62353 in-service measurements and record the value before returning the device to the ward.",
                    null)
            };

            var allLessons = introLessons
                .Concat(deviceLessons)
                .Concat(imagingLessons)
                .Concat(signalLessons)
                .Concat(materialLessons)
                .Concat(safetyLessons)
                .ToArray();

            context.CourseLessons.AddRange(allLessons);

            var coupons = new[]
            {
                new Coupon
                {
                    Id = Guid.Parse("C11C1111-1111-4111-8111-111111111111"),
                    Code = "BME20",
                    DiscountType = DiscountType.Percent,
                    Value = 20,
                    MaxUsageCount = 100,
                    UsageCount = 1,
                    MinPurchaseAmount = 200,
                    ExpireOn = DateTime.UtcNow.AddMonths(6),
                    IsActive = true,
                    CreatedBy = SystemUser
                },
                new Coupon
                {
                    Id = Guid.Parse("C22C2222-2222-4222-8222-222222222222"),
                    Code = "HOSPITAL50",
                    DiscountType = DiscountType.FixedAmount,
                    Value = 50,
                    MaxUsageCount = 40,
                    UsageCount = 1,
                    MinPurchaseAmount = 249,
                    ExpireOn = DateTime.UtcNow.AddMonths(3),
                    IsActive = true,
                    CreatedBy = SystemUser
                },
                new Coupon
                {
                    Id = Guid.Parse("C33C3333-3333-4333-8333-333333333333"),
                    Code = "INTERNSHIP",
                    DiscountType = DiscountType.Percent,
                    Value = 15,
                    MaxUsageCount = 25,
                    UsageCount = 0,
                    ExpireOn = DateTime.UtcNow.AddMonths(2),
                    IsActive = true,
                    CreatedBy = SystemUser
                }
            };
            context.Coupons.AddRange(coupons);

            var payIntro = Payment(users.StudentId, intro, coupons[0].Id, 49.80m, PaymentMethod.Mada, "pay_bme_khalid_intro");
            var payDevices = Payment(users.StudentId, devices, null, 0, PaymentMethod.Card, "pay_bme_khalid_devices");
            var payImaging = Payment(users.Student2Id, imaging, coupons[1].Id, 50, PaymentMethod.ApplePay, "pay_bme_lama_imaging");
            context.Payments.AddRange(payIntro, payDevices, payImaging);

            var enrollIntro = new CourseEnrollment
            {
                StudentId = users.StudentId,
                CourseId = intro.Id,
                Payment = payIntro,
                Status = EnrollmentStatus.Completed,
                ProgressPercent = 100,
                CompletedOn = DateTime.UtcNow.AddDays(-3),
                CreatedBy = users.StudentId
            };
            var enrollDevices = new CourseEnrollment
            {
                StudentId = users.StudentId,
                CourseId = devices.Id,
                Payment = payDevices,
                Status = EnrollmentStatus.Active,
                ProgressPercent = 50,
                CreatedBy = users.StudentId
            };
            var enrollImaging = new CourseEnrollment
            {
                StudentId = users.Student2Id,
                CourseId = imaging.Id,
                Payment = payImaging,
                Status = EnrollmentStatus.Active,
                ProgressPercent = 33,
                CreatedBy = users.Student2Id
            };
            context.CourseEnrollments.AddRange(enrollIntro, enrollDevices, enrollImaging);

            context.LessonProgress.AddRange(
                introLessons.Select(lesson => new LessonProgress
                {
                    StudentId = users.StudentId,
                    LessonId = lesson.Id,
                    IsCompleted = true,
                    CompletedOn = DateTime.UtcNow.AddDays(-4),
                    WatchedSeconds = lesson.DurationMinutes * 55,
                    CreatedBy = users.StudentId
                }));

            context.LessonProgress.AddRange(
                deviceLessons.Take(2).Select(lesson => new LessonProgress
                {
                    StudentId = users.StudentId,
                    LessonId = lesson.Id,
                    IsCompleted = true,
                    CompletedOn = DateTime.UtcNow.AddDays(-1),
                    WatchedSeconds = lesson.DurationMinutes * 50,
                    CreatedBy = users.StudentId
                }));

            context.LessonProgress.Add(new LessonProgress
            {
                StudentId = users.Student2Id,
                LessonId = imagingLessons[0].Id,
                IsCompleted = true,
                CompletedOn = DateTime.UtcNow.AddHours(-10),
                WatchedSeconds = 1200,
                CreatedBy = users.Student2Id
            });

            context.CourseRatings.AddRange(
                new CourseRating
                {
                    CourseId = intro.Id,
                    StudentId = users.StudentId,
                    Rating = 5,
                    Comment = "شرح واضح لدور المهندس الطبي، وربط ممتاز بأنظمة المستشفى السعودية.",
                    CreatedBy = users.StudentId
                },
                new CourseRating
                {
                    CourseId = imaging.Id,
                    StudentId = users.Student2Id,
                    Rating = 4,
                    Comment = "فيزياء الأشعة مبسطة ومفيدة قبل التدريب في قسم الأشعة.",
                    CreatedBy = users.Student2Id
                });

            context.CourseCertificates.Add(new CourseCertificate
            {
                Enrollment = enrollIntro,
                StudentId = users.StudentId,
                CourseId = intro.Id,
                IssuedOn = DateTime.UtcNow.AddDays(-3),
                CertificateUrl = $"/certificates/{users.StudentId}_{intro.Id}_20260821.pdf"
            });

            context.FileAttachments.AddRange(
                new FileAttachment
                {
                    RefId = deviceLessons[2].Id,
                    FileUrl = "/uploads/ventilator-ppm-checklist.pdf",
                    CreatedBy = users.InstructorId
                },
                new FileAttachment
                {
                    RefId = intro.Id,
                    FileUrl = "/uploads/bme-intro-syllabus.pdf",
                    CreatedBy = users.InstructorId
                });

            await context.SaveChangesAsync(ct);
        }

        private async Task EnsureCategoriesAsync(ApplicationDbContext context, CancellationToken ct)
        {
            var extra = new[]
            {
                Category(CatInstruments, "MED_DEVICES", "الأجهزة الطبية", "Medical Devices",
                    "مضخات، أجهزة مراقبة، تنفس صناعي، وأجهزة غرف العمليات.",
                    "Pumps, monitors, ventilators, and operating-room equipment."),
                Category(CatImaging, "MED_IMAGING", "التصوير الطبي", "Medical Imaging",
                    "الأشعة السينية، الرنين المغناطيسي، والموجات فوق الصوتية.",
                    "X-ray, MRI, and ultrasound systems."),
                Category(CatBiosignals, "BIOSIGNALS", "الإشارات الحيوية", "Biosignals",
                    "تخطيط القلب والدماغ ومعالجة الإشارات الفسيولوجية.",
                    "ECG, EEG, and physiological signal processing."),
                Category(CatBiomaterials, "BIOMATERIALS", "المواد الحيوية", "Biomaterials",
                    "الزرعات، التوافق الحيوي، واختبارات المواد الطبية.",
                    "Implants, biocompatibility, and medical-material testing."),
                Category(CatClinical, "CLINICAL_ENG", "الهندسة السريرية", "Clinical Engineering",
                    "إدارة الأجهزة داخل المستشفى، السلامة، والجودة.",
                    "In-hospital device management, safety, and quality.")
            };

            foreach (var category in extra)
            {
                var exists = await context.CourseCategories.AnyAsync(x => x.Code == category.Code, ct);
                if (!exists)
                    context.CourseCategories.Add(category);
            }

            if (context.ChangeTracker.HasChanges())
                await context.SaveChangesAsync(ct);
        }

        private static CourseCategory Category(
            Guid id, string code, string nameAr, string nameEn, string descAr, string descEn) =>
            new()
            {
                Id = id,
                Code = code,
                NameAr = nameAr,
                NameEn = nameEn,
                DescriptionAr = descAr,
                DescriptionEn = descEn,
                CreatedBy = SystemUser,
                CreatedOn = DateTime.UtcNow
            };

        private static Course CreateCourse(
            Guid id, string instructorId, Guid categoryId,
            string titleAr, string titleEn, string subtitleAr, string subtitleEn,
            string descriptionAr, string descriptionEn,
            CourseLevel level, decimal price, int minutes, CourseStatus status,
            double rating, int ratingsCount, int enrollments,
            string cover, string promo) =>
            new()
            {
                Id = id,
                InstructorId = instructorId,
                CategoryId = categoryId,
                TitleAr = titleAr,
                TitleEn = titleEn,
                SubtitleAr = subtitleAr,
                SubtitleEn = subtitleEn,
                DescriptionAr = descriptionAr,
                DescriptionEn = descriptionEn,
                Level = level,
                Price = price,
                Currency = "SAR",
                EstimatedDurationMinutes = minutes,
                Status = status,
                AverageRating = rating,
                RatingsCount = ratingsCount,
                EnrollmentsCount = enrollments,
                CoverImageUrl = cover,
                PromoVideoUrl = promo,
                CreatedBy = instructorId
            };

        private static CourseSection Section(Guid courseId, string createdBy, int order, string titleAr, string titleEn) =>
            new()
            {
                Id = Guid.NewGuid(),
                CourseId = courseId,
                TitleAr = titleAr,
                TitleEn = titleEn,
                Order = order,
                CreatedBy = createdBy
            };

        private static CourseLesson Lesson(
            Guid sectionId, string createdBy, int order, bool preview,
            LessonContentType type, int minutes,
            string titleAr, string titleEn,
            string? contentAr, string? contentEn, string? url) =>
            new()
            {
                Id = Guid.NewGuid(),
                SectionId = sectionId,
                TitleAr = titleAr,
                TitleEn = titleEn,
                ContentType = type,
                ContentAr = contentAr,
                ContentEn = contentEn,
                ContentUrl = url,
                DurationMinutes = minutes,
                Order = order,
                IsFreePreview = preview,
                CreatedBy = createdBy
            };

        private static Payment Payment(
            string studentId, Course course, Guid? couponId, decimal discount, PaymentMethod method, string providerId) =>
            new()
            {
                StudentId = studentId,
                CourseId = course.Id,
                OriginalPrice = course.Price,
                DiscountAmount = discount,
                FinalAmount = Math.Max(0, course.Price - discount),
                Currency = "SAR",
                CouponId = couponId,
                Method = method,
                Status = PaymentStatus.Paid,
                Provider = "Moyasar",
                ProviderPaymentId = providerId,
                CreatedBy = studentId
            };

        private sealed record SeedUsers(
            string AdminId,
            string InstructorId,
            string Instructor2Id,
            string StudentId,
            string Student2Id);
    }
}
