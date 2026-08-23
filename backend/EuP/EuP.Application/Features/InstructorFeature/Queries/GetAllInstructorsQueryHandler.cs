using EuP.Application.Dtos.InstructorFeatureDtos;
using EuP.Domain.Entities.UserManagement;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System.Net;

namespace EuP.Application.Features.InstructorFeature.Queries
{
    public class GetAllInstructorsQueryHandler
        : IRequestHandler<GetAllInstructorsQuery, Response<PagedList<InstructorDto>>>
    {
        private const string InstructorRole = "Instructor";
        private readonly ApplicationDbContext _context;

        public GetAllInstructorsQueryHandler(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<Response<PagedList<InstructorDto>>> Handle(
            GetAllInstructorsQuery request,
            CancellationToken cancellationToken)
        {
            var roleId = await _context.Roles
                .AsNoTracking()
                .Where(r => r.Name == InstructorRole)
                .Select(r => r.Id)
                .FirstOrDefaultAsync(cancellationToken);

            if (string.IsNullOrWhiteSpace(roleId))
            {
                return new Response<PagedList<InstructorDto>>
                {
                    Data = new PagedList<InstructorDto>(
                        new List<InstructorDto>(),
                        0,
                        request.Param.PageNumber,
                        request.Param.PageSize),
                    Succeeded = true,
                    HttpStatusCode = HttpStatusCode.OK
                };
            }

            IQueryable<AppUser> query =
                from user in _context.Users.AsNoTracking()
                join userRole in _context.UserRoles on user.Id equals userRole.UserId
                where userRole.RoleId == roleId
                select user;

            if (!string.IsNullOrWhiteSpace(request.Param.SearchTerm))
            {
                var search = request.Param.SearchTerm.Trim();
                query = query.Where(x =>
                    (x.FullName != null && x.FullName.Contains(search)) ||
                    (x.Email != null && x.Email.Contains(search)) ||
                    (x.UserName != null && x.UserName.Contains(search)));
            }

            query = query
                .OrderBy(x => x.FullName)
                .ThenBy(x => x.Email);

            var pageNumber = request.Param.PageNumber <= 0 ? 1 : request.Param.PageNumber;
            var pageSize = request.Param.PageSize <= 0 ? 10 : request.Param.PageSize;

            var totalCount = await query.CountAsync(cancellationToken);
            var users = await query
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync(cancellationToken);

            var items = users.Select(InstructorMappings.ToDto).ToList();

            return new Response<PagedList<InstructorDto>>
            {
                Data = new PagedList<InstructorDto>(items, totalCount, pageNumber, pageSize),
                Succeeded = true,
                HttpStatusCode = HttpStatusCode.OK
            };
        }
    }
}
