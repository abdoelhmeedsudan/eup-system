namespace EuP.Application.Dtos.CourseCategoryDtos
{
    public class UpdateCourseCategoryDto
    {
        public Guid Id { get; set; }
        public string Code { get; set; } = null!;

        // EN / AR Names
        public string NameAr { get; set; } = null!;
        public string NameEn { get; set; } = null!;

        // EN: Optional description
        // AR: وصف اختياري
        public string? DescriptionAr { get; set; }
        public string? DescriptionEn { get; set; }
    }
}
