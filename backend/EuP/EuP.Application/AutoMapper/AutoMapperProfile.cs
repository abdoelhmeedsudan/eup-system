using AutoMapper;
using EuP.Application.CourseCategoryDtos;
using EuP.Domain.Entities.Application;

namespace EuP.Application.AutoMapper
{
    public class AutoMapperProfile : Profile
    {
        public AutoMapperProfile()
        {
            // DumpTruck Mappings
            CreateMap<CreateCourseCategoryDto, CourseCategory>();
            CreateMap<UpdateCourseCategoryDto, CourseCategory>();
            CreateMap<CourseCategory, CourseCategoryDto>();
        }
    }
}
