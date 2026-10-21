using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using LookupFixture.Domain.Entities;

namespace LookupFixture.Infrastructure.Persistence.Configurations;

public class AssetConfiguration : IEntityTypeConfiguration<Asset>
{
    public void Configure(EntityTypeBuilder<Asset> builder)
    {
        builder.HasKey(e => e.Id);

        // If this entity becomes tenant-aware (ITenantAwareEntity), uncomment:
        // builder.HasIndex(e => e.TenantId);

    }
}
