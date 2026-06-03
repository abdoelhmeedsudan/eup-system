using EuP.Shared.Wrappers;

namespace EuP.Application.Dtos.CourseRatingDtos
{
    public class CourseRatingParamDto : PaginationParamsDto
    {
        public Guid CourseId { get; set; }
    }
}
