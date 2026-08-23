using EuP.Domain.Entities.Application;
using EuP.Shared.Wrappers;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace EuP.Domain.Entities.Configuration
{
    public class CouponConfiguration : IEntityTypeConfiguration<Coupon>
    {
        public void Configure(EntityTypeBuilder<Coupon> builder)
        {
            builder.ToTable("Coupons", t =>
                t.HasCheckConstraint("CK_Coupons_UsageCount_MaxUsageCount",
                    "UsageCount <= COALESCE(MaxUsageCount, UsageCount)"));

            builder.HasKey(x => x.Id);

            builder.Property(x => x.Id)
                   .HasDefaultValueSql(GuidConstant.SequentialGuid);

            builder.Property(x => x.Code)
                   .IsRequired()
                   .HasMaxLength(50);

            builder.HasIndex(x => x.Code)
                   .IsUnique()
                   .HasFilter("[IsDeleted] = 0");

            builder.Property(x => x.UsageCount)
                   .HasDefaultValue(0);

            builder.HasQueryFilter(x => !x.IsDeleted);
        }
    }


}
