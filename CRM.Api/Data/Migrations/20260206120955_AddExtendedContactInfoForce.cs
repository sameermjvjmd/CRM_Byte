using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CRM.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddExtendedContactInfoForce : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // These tables were retroactively added to InitialCreate.
            // Executing CreateTable here will crash on brand new tenant databases.
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // Empty
        }
    }
}
