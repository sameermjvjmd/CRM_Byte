using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace CRM.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class RemoveSeedData : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "Activities",
                keyColumn: "Id",
                keyValue: 1);

            migrationBuilder.DeleteData(
                table: "Groups",
                keyColumn: "Id",
                keyValue: 1);

            migrationBuilder.DeleteData(
                table: "HistoryItems",
                keyColumn: "Id",
                keyValue: 1);

            migrationBuilder.DeleteData(
                table: "HistoryItems",
                keyColumn: "Id",
                keyValue: 2);

            migrationBuilder.DeleteData(
                table: "HistoryItems",
                keyColumn: "Id",
                keyValue: 3);

            migrationBuilder.DeleteData(
                table: "Opportunities",
                keyColumn: "Id",
                keyValue: 1);

            migrationBuilder.DeleteData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 1);

            migrationBuilder.DeleteData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 2);

            migrationBuilder.DeleteData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 3);

            migrationBuilder.DeleteData(
                table: "Contacts",
                keyColumn: "Id",
                keyValue: 1);

            migrationBuilder.DeleteData(
                table: "Companies",
                keyColumn: "Id",
                keyValue: 1);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.InsertData(
                table: "Companies",
                columns: new[] { "Id", "Address", "Address2", "AnnualRevenue", "City", "CompanyType", "Country", "CreatedAt", "Description", "Email", "EmployeeCount", "Fax", "FiscalYearEnd", "Industry", "LastModifiedAt", "LogoUrl", "NAICSCode", "Name", "ParentCompanyId", "Phone", "SICCode", "State", "StockExchange", "TickerSymbol", "Website", "YearFounded", "ZipCode" },
                values: new object[] { 1, null, null, null, null, null, null, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), null, null, null, null, null, "Technology", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), null, null, "ByteSymphony", null, null, null, null, null, null, "https://bytesymphony.co.in", null, null });

            migrationBuilder.InsertData(
                table: "Groups",
                columns: new[] { "Id", "Category", "CreatedAt", "Description", "DynamicQuery", "IsDynamic", "Name", "ParentGroupId", "UpdatedAt" },
                values: new object[] { 1, null, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), "High value clients", null, false, "VIP Customers", null, null });

            migrationBuilder.InsertData(
                table: "Users",
                columns: new[] { "Id", "CreatedAt", "Email", "FullName", "IsActive", "LastLogin", "Role", "Username" },
                values: new object[,]
                {
                    { 1, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), "admin@nexus-crm.io", "System Administrator", true, null, "Admin", "admin" },
                    { 2, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), "sameer.mj@gmail.com", "Sameer MJ", true, null, "Manager", "sameer" },
                    { 3, new DateTime(2026, 1, 5, 0, 0, 0, 0, DateTimeKind.Unspecified), "john.s@nexus-crm.io", "John Sales", true, null, "User", "sales1" }
                });

            migrationBuilder.InsertData(
                table: "Contacts",
                columns: new[] { "Id", "Address1", "Address2", "City", "CompanyId", "ContactSource", "Country", "CreatedAt", "Department", "Email", "Fax", "FirstName", "JobTitle", "LastModifiedAt", "LastName", "LastResult", "LeadScore", "LeadSource", "MobilePhone", "Notes", "OwnerId", "Phone", "PhoneExtension", "PhotoUrl", "PreferredContactMethod", "ReferredBy", "ReferredById", "Salutation", "State", "Status", "Website", "Zip" },
                values: new object[] { 1, null, null, null, 1, null, null, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), null, "sameer.mj@gmail.com", null, "Sameer", "CEO", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), "MJ", null, 0, "Direct", null, null, null, "1234567890", null, null, null, null, null, null, null, "Active", null, null });

            migrationBuilder.InsertData(
                table: "Activities",
                columns: new[] { "Id", "Attendees", "Category", "Color", "CompanyId", "CompletedAt", "ContactId", "CreatedAt", "EndTime", "HasReminder", "IsAllDay", "IsCompleted", "IsPrivate", "IsRecurring", "LastModifiedAt", "Location", "MeetingLink", "Notes", "OpportunityId", "Outcome", "OwnerId", "Priority", "RecurrenceCount", "RecurrenceDays", "RecurrenceEndDate", "RecurrenceInterval", "RecurrencePattern", "ReminderMinutesBefore", "ReminderSent", "Result", "SeriesId", "StartTime", "Subject", "Type" },
                values: new object[] { 1, null, null, null, null, null, 1, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new DateTime(2026, 1, 15, 10, 30, 0, 0, DateTimeKind.Unspecified), false, false, false, false, false, null, null, null, null, null, null, null, "High", null, null, null, 1, null, 15, false, null, null, new DateTime(2026, 1, 15, 10, 0, 0, 0, DateTimeKind.Unspecified), "Introductory Call", "Call" });

            migrationBuilder.InsertData(
                table: "HistoryItems",
                columns: new[] { "Id", "CompanyId", "ContactId", "Date", "Details", "DurationMinutes", "OpportunityId", "Regarding", "Result", "Type" },
                values: new object[,]
                {
                    { 1, null, 1, new DateTime(2026, 1, 2, 14, 0, 0, 0, DateTimeKind.Unspecified), null, 5, null, "Follow-up on inquiry", "Left Message", "Call" },
                    { 2, null, 1, new DateTime(2026, 1, 5, 10, 0, 0, 0, DateTimeKind.Unspecified), "Discussed needs for 100 users.", 0, null, "Client requirements gathering", "Completed", "Note" },
                    { 3, null, 1, new DateTime(2026, 1, 8, 9, 30, 0, 0, DateTimeKind.Unspecified), null, 0, null, "Proposal Document", "Sent", "EmailSent" }
                });

            migrationBuilder.InsertData(
                table: "Opportunities",
                columns: new[] { "Id", "ActualCloseDate", "Amount", "CompanyId", "CompetitivePosition", "Competitors", "ContactId", "CreatedAt", "Currency", "DaysInCurrentStage", "DealHealth", "DealScore", "Description", "ExpectedCloseDate", "ForecastCategory", "LastModifiedAt", "LastStageChangeDate", "LostDate", "LostReason", "Name", "NextAction", "NextActionDate", "NextActionOwner", "Owner", "OwnerId", "PrimaryCompetitor", "Probability", "RecurringValue", "RiskFactors", "Source", "Stage", "Tags", "TotalDaysToClose", "Type", "WeightedValue", "WinLossNotes", "WinReason", "WonDate" },
                values: new object[] { 1, null, 50000m, null, null, null, 1, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), "USD", 0, "Healthy", 75, "Full CRM suite for 100 users", new DateTime(2026, 3, 31, 0, 0, 0, 0, DateTimeKind.Unspecified), "Commit", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), null, null, null, "Enterprise CRM implementation", "Send proposal document", new DateTime(2026, 1, 20, 0, 0, 0, 0, DateTimeKind.Unspecified), null, null, null, null, 75.0, null, null, "Referral", "Proposal", null, 0, "New Business", 37500m, null, null, null });
        }
    }
}
