using AutoMapper;
using EuP.Application.Dtos.CourseCategoryDtos;
using EuP.Application.Dtos.CourseDtos;
using EuP.Application.Dtos.CourseSectionDtos;
using EuP.Application.Dtos.CourseLessonDtos;
using EuP.Application.Dtos.CourseEnrollmentDtos;
using EuP.Application.Dtos.PaymentDtos;
using EuP.Application.Dtos.CouponDtos;
using EuP.Domain.Entities.Application;

namespace EuP.Application.AutoMapper
{
    public class AutoMapperProfile : Profile
    {
        public AutoMapperProfile()
        {
            // CourseCategory Mappings
            CreateMap<CreateCourseCategoryDto, CourseCategory>();
            CreateMap<UpdateCourseCategoryDto, CourseCategory>();
            CreateMap<CourseCategory, CourseCategoryDto>();

            // Course Mappings
            CreateMap<CreateCourseDto, Course>();
            CreateMap<UpdateCourseDto, Course>();
            CreateMap<Course, CourseDto>();

            // CourseSection Mappings
            CreateMap<CreateCourseSectionDto, CourseSection>();
            CreateMap<UpdateCourseSectionDto, CourseSection>();
            CreateMap<CourseSection, CourseSectionDto>();

            // CourseLesson Mappings
            CreateMap<CreateCourseLessonDto, CourseLesson>();
            CreateMap<UpdateCourseLessonDto, CourseLesson>();
            CreateMap<CourseLesson, CourseLessonDto>();

            // CourseEnrollment Mappings
            CreateMap<CreateCourseEnrollmentDto, CourseEnrollment>();
            CreateMap<UpdateCourseEnrollmentDto, CourseEnrollment>();
            CreateMap<CourseEnrollment, CourseEnrollmentDto>();

            // Payment Mappings
            CreateMap<CreatePaymentDto, Payment>();
            CreateMap<UpdatePaymentDto, Payment>();
            CreateMap<Payment, PaymentDto>();

            // Coupon Mappings
            CreateMap<CreateCouponDto, Coupon>();
            CreateMap<UpdateCouponDto, Coupon>();
            CreateMap<Coupon, CouponDto>();
        }
    }
}
