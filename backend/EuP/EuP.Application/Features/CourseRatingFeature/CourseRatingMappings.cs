using EuP.Application.Dtos.CourseRatingDtos;
using EuP.Domain.Entities.Application;

namespace EuP.Application.Features.CourseRatingFeature
{
    internal static class CourseRatingMappings
    {
        public static CourseRatingDto ToDto(CourseRating rating) => new()
        {
            Id = rating.Id,
            CourseId = rating.CourseId,
            StudentId = rating.StudentId,
            StudentName = rating.Student?.FullName ?? string.Empty,
            Rating = rating.Rating,
            Comment = rating.Comment,
            CreatedOn = rating.CreatedOn
        };
    }
}
