using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace EuP.Persistent.Migrations
{
    /// <inheritdoc />
    public partial class FilterSoftDeletedFromUniqueIndexes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_CourseRatings_CourseId_StudentId",
                table: "CourseRatings");

            migrationBuilder.DropIndex(
                name: "IX_CourseCategories_Code",
                table: "CourseCategories");

            migrationBuilder.DropIndex(
                name: "IX_Coupons_Code",
                table: "Coupons");

            migrationBuilder.UpdateData(
                table: "AspNetUsers",
                keyColumn: "Id",
                keyValue: "B22698B8-42A2-4115-9631-1C2D1E2AC5F7",
                columns: new[] { "ConcurrencyStamp", "PasswordHash", "SecurityStamp" },
                values: new object[] { "00b7a561-b7de-4b95-a60f-a23832c61f1b", "AQAAAAIAAYagAAAAEJ0VK/iUog0no6Gk3P8zj4UvyeoluGCHH8Aisx/3OToyHdTCmI0wDZStikcnduG/aw==", "2b5376d4-94b9-4f6c-8c48-5869a2b7222c" });

            migrationBuilder.CreateIndex(
                name: "IX_CourseRatings_CourseId_StudentId",
                table: "CourseRatings",
                columns: new[] { "CourseId", "StudentId" },
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.CreateIndex(
                name: "IX_CourseCategories_Code",
                table: "CourseCategories",
                column: "Code",
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.CreateIndex(
                name: "IX_Coupons_Code",
                table: "Coupons",
                column: "Code",
                unique: true,
                filter: "[IsDeleted] = 0");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_CourseRatings_CourseId_StudentId",
                table: "CourseRatings");

            migrationBuilder.DropIndex(
                name: "IX_CourseCategories_Code",
                table: "CourseCategories");

            migrationBuilder.DropIndex(
                name: "IX_Coupons_Code",
                table: "Coupons");

            migrationBuilder.UpdateData(
                table: "AspNetUsers",
                keyColumn: "Id",
                keyValue: "B22698B8-42A2-4115-9631-1C2D1E2AC5F7",
                columns: new[] { "ConcurrencyStamp", "PasswordHash", "SecurityStamp" },
                values: new object[] { "71e9b82e-9f48-4c94-90e7-a219e4b8b5cc", "AQAAAAIAAYagAAAAEEUBQYouiThD/pi0nR0qm+hFpiJ11F4eQVWAIw+HBzztnFbU0fKjCTN68svOALdJSg==", "793f4564-662e-42a7-b98e-be88876e32d8" });

            migrationBuilder.CreateIndex(
                name: "IX_CourseRatings_CourseId_StudentId",
                table: "CourseRatings",
                columns: new[] { "CourseId", "StudentId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_CourseCategories_Code",
                table: "CourseCategories",
                column: "Code",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Coupons_Code",
                table: "Coupons",
                column: "Code",
                unique: true);
        }
    }
}
