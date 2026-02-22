using System.ComponentModel.DataAnnotations;

namespace CRM.Api.Models
{
    public class CreateCustomFieldDto
    {
        [Required]
        public string Name { get; set; }
        [Required]
        public string DisplayName { get; set; }
        [Required]
        public string DataType { get; set; }
        public bool IsRequired { get; set; }
        public string? Options { get; set; }
        public string? DefaultValue { get; set; }
        public int DisplayOrder { get; set; }
        public int CustomEntityId { get; set; }
    }
}
