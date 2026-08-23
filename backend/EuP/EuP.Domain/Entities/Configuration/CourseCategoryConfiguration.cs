using EuP.Domain.Entities.Application;
using EuP.Shared.Wrappers;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace EuP.Domain.Entities.Configuration
{
    public class CourseCategoryConfiguration : IEntityTypeConfiguration<CourseCategory>
    {
        private static readonly DateTime SeedDate = new(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc);

        public void Configure(EntityTypeBuilder<CourseCategory> builder)
        {
            builder.ToTable("CourseCategories");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.Id)
                   .HasDefaultValueSql(GuidConstant.SequentialGuid);

            builder.Property(x => x.Code)
                   .IsRequired()
                   .HasMaxLength(50);

            builder.HasIndex(x => x.Code)
                   .IsUnique()
                   .HasFilter("[IsDeleted] = 0");

            builder.Property(x => x.NameAr)
                   .IsRequired()
                   .HasMaxLength(200);

            builder.Property(x => x.NameEn)
                   .IsRequired()
                   .HasMaxLength(200);

            builder.HasData(
                new CourseCategory
                {
                    Id = Guid.Parse("8B956F44-2A41-4A8D-9D38-0247CBAED201"),
                    Code = "PROGRAMMING",
                    NameAr = "البرمجة",
                    NameEn = "Programming",
                    DescriptionAr = "دورات تطوير البرمجيات وتقنيات الويب.",
                    DescriptionEn = "Software development and web technologies courses.",
                    CreatedOn = SeedDate,
                    CreatedBy = "System"
                },
                new CourseCategory
                {
                    Id = Guid.Parse("2D5F4B34-1F8A-4E94-B2B4-0F89473FEA59"),
                    Code = "BUSINESS",
                    NameAr = "الأعمال",
                    NameEn = "Business",
                    DescriptionAr = "دورات في ريادة الأعمال والإدارة.",
                    DescriptionEn = "Entrepreneurship and management courses.",
                    CreatedOn = SeedDate,
                    CreatedBy = "System"
                },
                new CourseCategory
                {
                    Id = Guid.Parse("D97E7C73-662A-461D-8D95-1D4D8DA11CCF"),
                    Code = "DESIGN",
                    NameAr = "التصميم",
                    NameEn = "Design",
                    DescriptionAr = "دورات التصميم الجرافيكي وتجربة المستخدم.",
                    DescriptionEn = "Graphic design and user experience courses.",
                    CreatedOn = SeedDate,
                    CreatedBy = "System"
                }
            );

            builder.HasQueryFilter(x => !x.IsDeleted);
        }
    }


}
