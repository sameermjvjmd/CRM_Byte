using System.ComponentModel.DataAnnotations;

namespace CRM.Api.Models
{
    public class CreateCustomRecordDto
    {
        public int CustomEntityId { get; set; }
        [Required]
        public string DataJson { get; set; }
    }
}
