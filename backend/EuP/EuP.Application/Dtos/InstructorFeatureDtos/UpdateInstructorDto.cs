namespace EuP.Application.Dtos.InstructorFeatureDtos
{
    public class UpdateInstructorDto
    {
        public string FirstName { get; set; } = null!;
        public string LastName { get; set; } = null!;
        public string? Email { get; set; }
        public string? Password { get; set; }
        public string? PhoneNumber { get; set; }
        public string? Bio { get; set; }
        public string? ProfileImageUrl { get; set; }
        public Guid? SpecializationId { get; set; }
    }
}
