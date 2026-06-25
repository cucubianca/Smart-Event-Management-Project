using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace WebApplication1.Migrations
{
    /// <inheritdoc />
    public partial class AddAnonymousQuestions : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_EventQuestions_Events_EventId",
                table: "EventQuestions");

            migrationBuilder.AddColumn<bool>(
                name: "IsAnonymous",
                table: "EventQuestions",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddForeignKey(
                name: "FK_EventQuestions_Events_EventId",
                table: "EventQuestions",
                column: "EventId",
                principalTable: "Events",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_EventQuestions_Events_EventId",
                table: "EventQuestions");

            migrationBuilder.DropColumn(
                name: "IsAnonymous",
                table: "EventQuestions");

            migrationBuilder.AddForeignKey(
                name: "FK_EventQuestions_Events_EventId",
                table: "EventQuestions",
                column: "EventId",
                principalTable: "Events",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
