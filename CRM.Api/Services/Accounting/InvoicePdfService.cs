using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using CRM.Api.Models.Accounting;
using CRM.Api.Models;

namespace CRM.Api.Services.Accounting
{
    public interface IInvoicePdfService
    {
        byte[] GenerateInvoicePdf(Invoice invoice);
    }

    public class InvoicePdfService : IInvoicePdfService
    {
        public byte[] GenerateInvoicePdf(Invoice invoice)
        {
            var document = QuestPDF.Fluent.Document.Create(container =>
            {
                container.Page(page =>
                {
                    page.Size(PageSizes.A4);
                    page.Margin(2, Unit.Centimetre);
                    page.PageColor(Colors.White);
                    page.DefaultTextStyle(x => x.FontSize(11));

                    page.Header().Element(header => ComposeHeader(header, invoice));
                    page.Content().Element(content => ComposeContent(content, invoice));
                    page.Footer().Element(footer => ComposeFooter(footer));
                });
            });

            return document.GeneratePdf();
        }

        private void ComposeHeader(IContainer container, Invoice invoice)
        {
            container.Row(row =>
            {
                row.RelativeItem().Column(column =>
                {
                    column.Item().Text($"Invoice #{invoice.InvoiceNumber}").FontSize(20).SemiBold().FontColor(Colors.Blue.Medium);
                    column.Item().Text($"Date: {invoice.IssueDate:d}").FontSize(10);
                    column.Item().Text($"Due Date: {invoice.DueDate:d}").FontSize(10);
                    column.Item().Text($"Status: {invoice.Status}").FontSize(10).FontColor(invoice.Status == "Paid" ? Colors.Green.Medium : Colors.Red.Medium);
                });

                row.ConstantItem(100).Height(50).Placeholder("Logo");
            });
        }

        private void ComposeContent(IContainer container, Invoice invoice)
        {
            container.PaddingVertical(40).Column(column =>
            {
                column.Spacing(20);

                // Addresses
                column.Item().Row(row =>
                {
                    row.RelativeItem().Column(col =>
                    {
                        col.Item().Text("Bill To:").Bold();
                        if (invoice.Company != null)
                        {
                            col.Item().Text(invoice.Company.Name);
                            if (!string.IsNullOrWhiteSpace(invoice.Company.Address)) col.Item().Text(invoice.Company.Address);
                            if (!string.IsNullOrWhiteSpace(invoice.Company.City)) col.Item().Text($"{invoice.Company.City}, {invoice.Company.State} {invoice.Company.ZipCode}");
                            if (!string.IsNullOrWhiteSpace(invoice.Company.Country)) col.Item().Text(invoice.Company.Country);
                        }
                        else if (invoice.Contact != null)
                        {
                            col.Item().Text($"{invoice.Contact.FirstName} {invoice.Contact.LastName}");
                            // Add contact address if available
                        }
                        else
                        {
                            col.Item().Text("Client Name").FontColor(Colors.Grey.Lighten1).Italic();
                        }
                    });

                    row.RelativeItem().Column(col =>
                    {
                        col.Item().Text("From:").Bold();
                        col.Item().Text("Nexus CRM Demo");
                        col.Item().Text("123 Business Rd");
                        col.Item().Text("City, State, 12345");
                    });
                });

                // Line Items Table
                column.Item().Table(table =>
                {
                    table.ColumnsDefinition(columns =>
                    {
                        columns.ConstantColumn(25);
                        columns.RelativeColumn();
                        columns.RelativeColumn();
                        columns.RelativeColumn();
                    });

                    table.Header(header =>
                    {
                        header.Cell().Element(CellStyle).Text("#");
                        header.Cell().Element(CellStyle).Text("Description");
                        header.Cell().Element(CellStyle).AlignRight().Text("Unit Price");
                        header.Cell().Element(CellStyle).AlignRight().Text("Total");

                        static IContainer CellStyle(IContainer container)
                        {
                            return container.DefaultTextStyle(x => x.SemiBold()).PaddingVertical(5).BorderBottom(1).BorderColor(Colors.Grey.Lighten2);
                        }
                    });

                    // Single Item for now
                    table.Cell().Element(CellStyle).Text("1");
                    table.Cell().Element(CellStyle).Text("Professional Services");
                    table.Cell().Element(CellStyle).AlignRight().Text($"{invoice.Amount:C}");
                    table.Cell().Element(CellStyle).AlignRight().Text($"{invoice.Amount:C}");

                    static IContainer CellStyle(IContainer container)
                    {
                        return container.BorderBottom(1).BorderColor(Colors.Grey.Lighten3).PaddingVertical(5);
                    }
                });

                // Total
                column.Item().AlignRight().Text($"Total: {invoice.Amount:C}").FontSize(14).SemiBold();
            });
        }

        private void ComposeFooter(IContainer container)
        {
            container.AlignCenter().Text(x =>
            {
                x.Span("Page ");
                x.CurrentPageNumber();
            });
        }
    }
}
