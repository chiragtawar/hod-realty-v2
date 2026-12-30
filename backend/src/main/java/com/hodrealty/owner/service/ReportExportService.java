package com.hodrealty.owner.service;

import com.lowagie.text.*;
import com.lowagie.text.Font;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.util.List;
import java.util.Map;

@Service
public class ReportExportService {

    public byte[] exportPdf(ReportGenerationService.ReportResult report, String orgName) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document doc = new Document(PageSize.A4.rotate(), 24, 24, 24, 24);
            PdfWriter.getInstance(doc, out);
            doc.open();

            Font titleFont = new Font(Font.HELVETICA, 16, Font.BOLD, new Color(22, 163, 74));
            Font subFont = new Font(Font.HELVETICA, 10, Font.NORMAL, new Color(100, 116, 139));
            Font headerFont = new Font(Font.HELVETICA, 9, Font.BOLD, Color.WHITE);
            Font cellFont = new Font(Font.HELVETICA, 8.5f, Font.NORMAL, new Color(15, 23, 42));

            doc.add(new Paragraph((orgName != null ? orgName : "HOD Realty") + " — " + report.getTitle(), titleFont));
            doc.add(new Paragraph("Period: " + report.getPeriodFrom() + " to " + report.getPeriodTo(), subFont));
            doc.add(Chunk.NEWLINE);

            // Summary strip
            if (!report.getSummary().isEmpty()) {
                StringBuilder sb = new StringBuilder();
                for (Map.Entry<String, Double> e : report.getSummary().entrySet()) {
                    if (sb.length() > 0) sb.append("   |   ");
                    sb.append(e.getKey()).append(": ").append(String.format("%,.0f", e.getValue()));
                }
                doc.add(new Paragraph(sb.toString(), new Font(Font.HELVETICA, 9.5f, Font.BOLD, new Color(15, 23, 42))));
                doc.add(Chunk.NEWLINE);
            }

            if (!report.getColumns().isEmpty()) {
                PdfPTable table = new PdfPTable(report.getColumns().size());
                table.setWidthPercentage(100);
                for (String col : report.getColumns()) {
                    PdfPCell cell = new PdfPCell(new Phrase(col, headerFont));
                    cell.setBackgroundColor(new Color(22, 163, 74));
                    cell.setPadding(6);
                    table.addCell(cell);
                }
                for (List<String> row : report.getRows()) {
                    for (String val : row) {
                        PdfPCell cell = new PdfPCell(new Phrase(val != null ? val : "-", cellFont));
                        cell.setPadding(5);
                        table.addCell(cell);
                    }
                }
                doc.add(table);
            }

            doc.close();
            return out.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Failed to export PDF report: " + e.getMessage(), e);
        }
    }

    public byte[] exportExcel(ReportGenerationService.ReportResult report, String orgName) {
        try (XSSFWorkbook wb = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = wb.createSheet("Report");

            CellStyle headerStyle = wb.createCellStyle();
            org.apache.poi.ss.usermodel.Font hf = wb.createFont();
            hf.setBold(true);
            headerStyle.setFont(hf);

            int rIdx = 0;
            Row titleRow = sheet.createRow(rIdx++);
            titleRow.createCell(0).setCellValue((orgName != null ? orgName : "HOD Realty") + " - " + report.getTitle());

            Row periodRow = sheet.createRow(rIdx++);
            periodRow.createCell(0).setCellValue("Period: " + report.getPeriodFrom() + " to " + report.getPeriodTo());
            rIdx++;

            Row head = sheet.createRow(rIdx++);
            for (int c = 0; c < report.getColumns().size(); c++) {
                org.apache.poi.ss.usermodel.Cell cell = head.createCell(c);
                cell.setCellValue(report.getColumns().get(c));
                cell.setCellStyle(headerStyle);
            }

            for (List<String> dataRow : report.getRows()) {
                Row row = sheet.createRow(rIdx++);
                for (int c = 0; c < dataRow.size(); c++) {
                    row.createCell(c).setCellValue(dataRow.get(c) != null ? dataRow.get(c) : "-");
                }
            }

            wb.write(out);
            return out.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Failed to export Excel report: " + e.getMessage(), e);
        }
    }
}
