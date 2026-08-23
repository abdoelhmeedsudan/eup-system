namespace EuP.Application.Dtos.InstructorFeatureDtos
{
    public class InstructorDto
    {
        public string Id { get; set; } = null!;
        public string FirstName { get; set; } = null!;
        public string LastName { get; set; } = null!;
        public string FullName { get; set; } = null!;
        public string Email { get; set; } = null!;
        public string? PhoneNumber { get; set; }
        public string? Bio { get; set; }
        public string? ProfileImageUrl { get; set; }
        public Guid? SpecializationId { get; set; }
        public string Role { get; set; } = "Instructor";
    }
}
