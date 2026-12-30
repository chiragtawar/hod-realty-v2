package com.hodrealty.owner.service;

import com.hodrealty.owner.entity.Payment;
import org.springframework.stereotype.Service;

import java.text.DecimalFormat;
import java.time.LocalDate;
import java.util.Map;

@Service
public class ReceiptGeneratorService {

    private static final DecimalFormat CURRENCY_FORMAT = new DecimalFormat("#,##,##0.00");

    private static final Map<String, String> THEME_COLORS = Map.of(
            "classic", "#165b33",
            "emerald", "#059669",
            "royal-blue", "#1d4ed8",
            "ocean-teal", "#0f766e",
            "indigo", "#4338ca",
            "purple", "#7e22ce",
            "sunset-orange", "#c2410c",
            "rose", "#be123c",
            "slate", "#334155"
    );

    public String generateHtmlReceipt(Payment payment) {
        String receiptNo = safe(payment.getReceiptNumber(), "HOD-RECEIPT");
        String dateStr = safe(payment.getPaymentDate(), LocalDate.now().toString());
        String tenantName = safe(payment.getTenantName(), "Valued Tenant");
        String room = safe(payment.getRoomNumber(), "-");
        String floor = safe(payment.getFloor(), "Ground Floor");
        String property = safe(payment.getPropertyName(), "HOD Property");
        String propertyAddress = safe(payment.getPropertyAddress(), "");
        String ownerContact = safe(payment.getOwnerContact(), "");
        String rentalPeriod = safe(payment.getRentalPeriod(), dateStr.length() >= 7 ? dateStr.substring(0, 7) : "");
        String paymentMode = safe(payment.getPaymentMode(), "UPI");
        String refNumber = safe(payment.getReferenceNumber(), "N/A");

        String themeColor = THEME_COLORS.getOrDefault(
                payment.getPropertyThemeKey() != null ? payment.getPropertyThemeKey() : "classic",
                "#165b33"
        );

        double amount = payment.getAmount();
        String formattedAmount = CURRENCY_FORMAT.format(amount);
        String amountInWords = convertToIndianWords((long) amount) + " Rupees Only";
        double remainingDue = payment.getRemainingBalance();
        String paymentStatus = remainingDue > 0 ? "PARTIAL PAYMENT" : "PAID";

        String logoHtml = (payment.getPropertyLogoData() != null && !payment.getPropertyLogoData().isBlank())
                ? "<img src=\"" + payment.getPropertyLogoData() + "\" alt=\"Logo\" style=\"width:48px;height:48px;border-radius:8px;object-fit:cover;border:1px solid #e5ece8;margin-right:12px;\"/>"
                : "";

        // Build actual persisted breakup rows (omitting zero/empty components)
        StringBuilder rowsHtml = new StringBuilder();
        boolean addedSpecific = false;
        if (payment.getRentAmount() > 0) {
            rowsHtml.append(row("Base Room Rent", payment.getRentAmount()));
            addedSpecific = true;
        }
        if (payment.getCleaningAmount() > 0) {
            rowsHtml.append(row("Sweeper / Cleaning Charges", payment.getCleaningAmount()));
            addedSpecific = true;
        }
        if (payment.getWaterAmount() > 0) {
            rowsHtml.append(row("Water Charges", payment.getWaterAmount()));
            addedSpecific = true;
        }
        if (payment.getElectricityAmount() > 0) {
            String elecLabel = "Electricity Charges";
            if (payment.getElectricityUnits() > 0 && payment.getElectricityUnitPrice() > 0) {
                elecLabel += String.format(" (%.2f units @ ₹%.2f/unit)", payment.getElectricityUnits(), payment.getElectricityUnitPrice());
            }
            rowsHtml.append(row(elecLabel, payment.getElectricityAmount()));
            addedSpecific = true;
        }
        if (!addedSpecific && payment.getAllocations() != null && !payment.getAllocations().isEmpty()) {
            for (Payment.AllocationItem item : payment.getAllocations()) {
                if (item.getAllocatedAmount() > 0) {
                    rowsHtml.append(row(safe(item.getChargeType(), "Charge"), item.getAllocatedAmount()));
                    addedSpecific = true;
                }
            }
        }
        if (!addedSpecific) {
            rowsHtml.append(row("Rent &amp; Utility Collection", amount));
        }

        // Electricity Paid-Through section (only if electricity included)
        StringBuilder elecSection = new StringBuilder();
        if (payment.getElectricityAmount() > 0 || payment.getElectricityUnits() > 0) {
            elecSection.append("<div class=\"elec-box\">");
            elecSection.append("<div class=\"section-label\" style=\"margin-bottom:8px;\">Electricity Paid-Through Details (Settled via Payment)</div>");
            elecSection.append("<div class=\"elec-grid\">");
            elecSection.append("<div><span>Meter Number</span><strong>").append(safe(payment.getMeterNumber(), "Active Meter")).append("</strong></div>");
            elecSection.append("<div><span>Prev Paid-Through</span><strong>").append(CURRENCY_FORMAT.format(payment.getPreviousPaidThroughReading())).append(" units</strong></div>");
            elecSection.append("<div><span>Units Paid</span><strong>").append(CURRENCY_FORMAT.format(payment.getElectricityUnits())).append(" units (@ ₹").append(CURRENCY_FORMAT.format(payment.getElectricityUnitPrice())).append(")</strong></div>");
            elecSection.append("<div><span>Updated Paid-Through</span><strong>").append(CURRENCY_FORMAT.format(payment.getUpdatedPaidThroughReading())).append(" units</strong></div>");
            elecSection.append("</div></div>");
        }

        StringBuilder sb = new StringBuilder();
        sb.append("<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"UTF-8\">");
        sb.append("<meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">");
        sb.append("<title>Payment Receipt - ").append(receiptNo).append("</title>");
        sb.append("<style>");
        sb.append("@page { size: A4; margin: 16mm; }");
        sb.append("body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; background: #f7faf8; color: #1c2b25; margin: 0; padding: 20px; }");
        sb.append(".receipt { max-width: 720px; margin: 0 auto; background: #fff; border: 1px solid #d9e2dd; border-radius: 12px; padding: 32px; box-shadow: 0 4px 18px rgba(0,0,0,0.06); }");
        sb.append(".header { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; border-bottom: 3px solid ").append(themeColor).append("; padding-bottom: 16px; margin-bottom: 20px; }");
        sb.append(".brand-row { display: flex; align-items: center; }");
        sb.append(".brand { font-size: 22px; font-weight: 800; color: ").append(themeColor).append("; }");
        sb.append(".sub { font-size: 12px; color: #5c7167; margin-top: 2px; }");
        sb.append(".title-box { text-align: right; }");
        sb.append(".title { font-size: 16px; font-weight: 800; letter-spacing: 0.5px; text-transform: uppercase; }");
        sb.append(".rno { font-size: 14px; font-weight: 700; color: ").append(themeColor).append("; margin-top: 4px; }");
        sb.append(".grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; padding: 14px 16px; background: #f7faf8; border-radius: 8px; border: 1px solid #e5ece8; margin-bottom: 20px; }");
        sb.append(".section-label { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.6px; color: #5c7167; margin-bottom: 4px; }");
        sb.append(".val { font-size: 14px; font-weight: 700; margin-bottom: 2px; }");
        sb.append("table { width: 100%; border-collapse: collapse; margin-bottom: 18px; }");
        sb.append("th { background: ").append(themeColor).append("; color: #fff; font-size: 12px; text-align: left; padding: 10px 14px; }");
        sb.append("td { padding: 10px 14px; font-size: 13px; border-bottom: 1px solid #e5ece8; }");
        sb.append(".text-right { text-align: right; }");
        sb.append(".total-row td { font-size: 15px; font-weight: 800; color: ").append(themeColor).append("; border-top: 2px solid ").append(themeColor).append("; border-bottom: none; padding-top: 12px; }");
        sb.append(".elec-box { padding: 12px 14px; background: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; margin-bottom: 18px; }");
        sb.append(".elec-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; font-size: 12px; }");
        sb.append(".elec-grid span { display: block; font-size: 10px; color: #92400e; }");
        sb.append(".words { font-size: 12px; padding: 10px 14px; border: 1px dashed #cbd5d0; border-radius: 8px; margin-bottom: 18px; }");
        sb.append(".status-row { display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; background: #f7faf8; border-radius: 8px; font-size: 12px; margin-bottom: 22px; }");
        sb.append(".badge { padding: 4px 10px; border-radius: 999px; font-weight: 700; font-size: 11px; color: #fff; background: ").append(remainingDue > 0 ? "#b45309" : themeColor).append("; }");
        sb.append(".footer { display: flex; justify-content: space-between; align-items: flex-end; border-top: 1px solid #e5ece8; padding-top: 16px; font-size: 11px; color: #5c7167; }");
        sb.append("@media print { body { background: #fff; padding: 0; } .receipt { box-shadow: none; border: none; padding: 0; } }");
        sb.append("</style></head><body><div class=\"receipt\">");

        sb.append("<div class=\"header\"><div class=\"brand-row\">").append(logoHtml).append("<div>");
        sb.append("<div class=\"brand\">").append(property).append("</div>");
        if (!propertyAddress.isEmpty()) sb.append("<div class=\"sub\">").append(propertyAddress).append("</div>");
        if (!ownerContact.isEmpty()) sb.append("<div class=\"sub\">Contact: ").append(ownerContact).append("</div>");
        sb.append("</div></div><div class=\"title-box\"><div class=\"title\">Payment Receipt</div>");
        sb.append("<div class=\"rno\">#").append(receiptNo).append("</div>");
        sb.append("<div class=\"sub\">Date: ").append(dateStr).append("</div></div></div>");

        sb.append("<div class=\"grid\"><div><div class=\"section-label\">Tenant &amp; Room Details</div>");
        sb.append("<div class=\"val\">").append(tenantName).append("</div>");
        sb.append("<div class=\"sub\">Room ").append(room).append(" (").append(floor).append(") • ").append(property).append("</div>");
        sb.append("<div class=\"sub\">Rental Period: ").append(rentalPeriod).append("</div></div>");
        sb.append("<div><div class=\"section-label\">Payment Details</div>");
        sb.append("<div class=\"val\">Method: ").append(paymentMode).append("</div>");
        sb.append("<div class=\"sub\">Reference / UTR: ").append(refNumber).append("</div>");
        sb.append("<div class=\"sub\">Payment Date: ").append(dateStr).append("</div></div></div>");

        sb.append("<table><thead><tr><th>Description</th><th class=\"text-right\">Amount (INR)</th></tr></thead><tbody>");
        sb.append(rowsHtml);
        sb.append("<tr class=\"total-row\"><td>Total Amount Received</td><td class=\"text-right\">&#8377; ").append(formattedAmount).append("</td></tr>");
        sb.append("</tbody></table>");

        sb.append(elecSection);
        sb.append("<div class=\"words\"><strong>Amount in Words:</strong> ").append(amountInWords).append("</div>");
        sb.append("<div class=\"status-row\"><div><strong>Remaining Outstanding Balance:</strong> &#8377; ").append(CURRENCY_FORMAT.format(remainingDue)).append("</div><span class=\"badge\">").append(paymentStatus).append("</span></div>");

        sb.append("<div class=\"footer\"><div>System-generated receipt • ").append(property).append("</div>");
        sb.append("<div><strong>Authorized Signatory</strong></div></div>");
        sb.append("</div></body></html>");
        return sb.toString();
    }

    private String row(String label, double amount) {
        return "<tr><td>" + label + "</td><td class=\"text-right\">&#8377; " + CURRENCY_FORMAT.format(amount) + "</td></tr>";
    }

    private String safe(String val, String fallback) {
        return (val != null && !val.isBlank()) ? val : fallback;
    }

    private String convertToIndianWords(long number) {
        if (number == 0) return "Zero";
        String[] units = { "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
                "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen" };
        String[] tens = { "", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety" };

        StringBuilder words = new StringBuilder();
        if (number / 10000000 > 0) { words.append(convertToIndianWords(number / 10000000)).append(" Crore "); number %= 10000000; }
        if (number / 100000 > 0) { words.append(convertToIndianWords(number / 100000)).append(" Lakh "); number %= 100000; }
        if (number / 1000 > 0) { words.append(convertToIndianWords(number / 1000)).append(" Thousand "); number %= 1000; }
        if (number / 100 > 0) { words.append(convertToIndianWords(number / 100)).append(" Hundred "); number %= 100; }
        if (number > 0) {
            if (number < 20) words.append(units[(int) number]);
            else {
                words.append(tens[(int) (number / 10)]);
                if (number % 10 > 0) words.append(" ").append(units[(int) (number % 10)]);
            }
        }
        return words.toString().trim();
    }
}
