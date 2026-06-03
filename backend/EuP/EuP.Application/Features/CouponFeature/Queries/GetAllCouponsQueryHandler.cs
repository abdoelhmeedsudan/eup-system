using EuP.Application.Dtos.CouponDtos;
using EuP.Domain.Entities.Application;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System.Net;

namespace EuP.Application.Features.CouponFeature.Queries
{
    public class GetAllCouponsQueryHandler : IRequestHandler<GetAllCouponsQuery, Response<List<CouponDto>>>
    {
        private readonly ApplicationDbContext _context;

        public GetAllCouponsQueryHandler(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<Response<List<CouponDto>>> Handle(GetAllCouponsQuery request, CancellationToken cancellationToken)
        {
            IQueryable<Coupon> query = _context.Coupons
                .AsNoTracking()
                .Where(x => !x.IsDeleted);

            if (request.Param.IsActive.HasValue)
                query = query.Where(x => x.IsActive == request.Param.IsActive.Value);

            if (!string.IsNullOrWhiteSpace(request.Param.SearchTerm))
            {
                var codeFilter = request.Param.SearchTerm.Trim();
                query = query.Where(x => x.Code.Contains(codeFilter));
            }

            var entities = await query
                .OrderByDescending(x => x.CreatedOn)
                .Skip((request.Param.PageNumber - 1) * request.Param.PageSize)
                .Take(request.Param.PageSize)
                .ToListAsync(cancellationToken);

            var data = entities.Select(CouponMappings.ToDto).ToList();

            return new Response<List<CouponDto>>
            {
                Data = data,
                Succeeded = true,
                HttpStatusCode = HttpStatusCode.OK
            };
        }
    }
}
