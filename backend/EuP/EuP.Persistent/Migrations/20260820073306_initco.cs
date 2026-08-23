using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace EuP.Persistent.Migrations
{
    /// <inheritdoc />
    public partial class initco : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "AspNetUsers",
                keyColumn: "Id",
                keyValue: "B22698B8-42A2-4115-9631-1C2D1E2AC5F7",
                columns: new[] { "ConcurrencyStamp", "PasswordHash", "SecurityStamp" },
                values: new object[] { "d6391cdc-4738-4126-aa78-82743aa68ba9", "AQAAAAIAAYagAAAAEJlosrdx0U+icw9Ls7wZWShlA7o0Qko529WhiIA61XjfJz6rVbf61Z37mGbcLlIf5Q==", "d95ee4b8-2aa2-4c81-97b9-37f35a93face" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "AspNetUsers",
                keyColumn: "Id",
                keyValue: "B22698B8-42A2-4115-9631-1C2D1E2AC5F7",
                columns: new[] { "ConcurrencyStamp", "PasswordHash", "SecurityStamp" },
                values: new object[] { "00b7a561-b7de-4b95-a60f-a23832c61f1b", "AQAAAAIAAYagAAAAEJ0VK/iUog0no6Gk3P8zj4UvyeoluGCHH8Aisx/3OToyHdTCmI0wDZStikcnduG/aw==", "2b5376d4-94b9-4f6c-8c48-5869a2b7222c" });
        }
    }
}
