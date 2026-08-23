namespace EuP.Application.Dtos.InstructorFeatureDtos
{
    public class CreateInstructorDto
    {
        public string FirstName { get; set; } = null!;
        public string LastName { get; set; } = null!;
        public string Email { get; set; } = null!;
        public string Password { get; set; } = null!;
        public string? PhoneNumber { get; set; }
        public string? Bio { get; set; }
        public string? ProfileImageUrl { get; set; }
        public Guid? SpecializationId { get; set; }
    }
}
