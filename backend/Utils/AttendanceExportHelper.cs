using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using ClosedXML.Excel;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using WebApplication1.Models;
namespace WebApplication1.Utils
{
public static class AttendanceExportHelper
{
    // PDF EXPORT
    public static byte[] GeneratePdf(List<EventAttendance> records)
    {
        var model = records.Select(r => new
        {
            User = r.User.FullName,
            Email = r.User.Email,
            Timestamp = r.ScanTimestamp.ToString("yyyy-MM-dd HH:mm:ss"),
            Valid = r.IsValidLocation ? "Yes" : "No",
            Lat = r.Latitude,
            Lng = r.Longitude
        }).ToList();

        var document = Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Margin(30);
                page.Size(PageSizes.A4);

                page.Header().Text("Attendance Report").FontSize(20).Bold();

                page.Content().Table(table =>
                {
                    table.ColumnsDefinition(columns =>
                    {
                        columns.RelativeColumn(2);
                        columns.RelativeColumn(2);
                        columns.RelativeColumn(2);
                        columns.RelativeColumn(1);
                        columns.RelativeColumn(1);
                        columns.RelativeColumn(1);
                    });

                    // Header row
                    table.Header(header =>
                    {
                        header.Cell().Text("User").Bold();
                        header.Cell().Text("Email").Bold();
                        header.Cell().Text("Timestamp").Bold();
                        header.Cell().Text("Valid").Bold();
                        header.Cell().Text("Lat").Bold();
                        header.Cell().Text("Lng").Bold();
                    });

                    // Data rows
                    foreach (var r in model)
                    {
                        table.Cell().Text(r.User);
                        table.Cell().Text(r.Email);
                        table.Cell().Text(r.Timestamp);
                        table.Cell().Text(r.Valid);
                        table.Cell().Text(r.Lat.ToString());
                        table.Cell().Text(r.Lng.ToString());
                    }
                });
            });
        });

        return document.GeneratePdf();
    }

    // EXCEL EXPORT
    public static byte[] GenerateExcel(List<EventAttendance> records)
    {
        using var workbook = new XLWorkbook();
        var sheet = workbook.Worksheets.Add("Attendance");

        // Header
        sheet.Cell(1, 1).Value = "User";
        sheet.Cell(1, 2).Value = "Email";
        sheet.Cell(1, 3).Value = "Timestamp";
        sheet.Cell(1, 4).Value = "Valid Location";
        sheet.Cell(1, 5).Value = "Latitude";
        sheet.Cell(1, 6).Value = "Longitude";

        // Data
        int row = 2;
        foreach (var r in records)
        {
            sheet.Cell(row, 1).Value = r.User.FullName;
            sheet.Cell(row, 2).Value = r.User.Email;
            sheet.Cell(row, 3).Value = r.ScanTimestamp.ToString("yyyy-MM-dd HH:mm:ss");
            sheet.Cell(row, 4).Value = r.IsValidLocation ? "Yes" : "No";
            sheet.Cell(row, 5).Value = r.Latitude;
            sheet.Cell(row, 6).Value = r.Longitude;
            row++;
        }

        // Auto-fit columns
        sheet.Columns().AdjustToContents();

        using var stream = new MemoryStream();
        workbook.SaveAs(stream);
        return stream.ToArray();
    }
}
}