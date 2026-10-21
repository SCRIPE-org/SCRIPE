using System.ComponentModel.DataAnnotations;
using Core.Domain.Abstractions;

namespace LookupFixture.Domain.Entities;

/// <summary>
      /// Asset entity - Pure data class.
      /// </summary>
public class Asset : AuditableEntity<Guid>, ITenantAwareEntity
      {
      [Required]
      [MaxLength(200)]
      public string Name { get; set; } = null!;

      [MaxLength(500)]
      public string? Description { get; set; }

      /// <summary>
      /// The tenant this asset belongs to. Null means system/global-level.
      /// </summary>
      public Guid? TenantId { get; set; }
      }