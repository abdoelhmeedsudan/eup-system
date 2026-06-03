using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System.Net;

namespace EuP.Application.Features.CouponFeature.Commands
{
    public class DeleteCouponCommandHandler : IRequestHandler<DeleteCouponCommand, Response<bool>>
    {
        private readonly ApplicationDbContext _context;

        public DeleteCouponCommandHandler(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<Response<bool>> Handle(DeleteCouponCommand request, CancellationToken cancellationToken)
        {
            var entity = await _context.Coupons
                .FirstOrDefaultAsync(x => x.Id == request.Id && !x.IsDeleted, cancellationToken);

            if (entity == null)
            {
                return new Response<bool>
                {
                    Data = false,
                    Succeeded = false,
                    Message = "Coupon not found",
                    HttpStatusCode = HttpStatusCode.NotFound
                };
            }

            entity.IsDeleted = true;
            entity.ModifiedBy = request.UserId.ToString();
            entity.ModifiedOn = DateTime.UtcNow;

            _context.Coupons.Update(entity);
            var deleted = await _context.SaveChangesAsync(cancellationToken);

            if (deleted <= 0)
            {
                return new Response<bool>
                {
                    Data = false,
                    Succeeded = false,
                    Message = "Error while deleting coupon.",
                    HttpStatusCode = HttpStatusCode.BadRequest
                };
            }

            return new Response<bool>
            {
                Data = true,
                Succeeded = true,
                Message = "Deleted Successfully",
                HttpStatusCode = HttpStatusCode.OK
            };
        }
    }
}
