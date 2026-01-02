import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { IcdCodeResults } from "./types";

interface DiagnosisQuery {
    patientId: string;
    medicalSystem: string;
    diagnosis: string;
}

export const generateDiagnosisPDF = (results: IcdCodeResults, query: DiagnosisQuery) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;

    // --- Header ---
    doc.setFontSize(22);
    doc.setTextColor(41, 128, 185); // Professional Blue
    doc.text("MediLexicon Assistant", pageWidth / 2, 20, { align: "center" });

    doc.setFontSize(14);
    doc.setTextColor(100);
    doc.text("Diagnosis Report", pageWidth / 2, 30, { align: "center" });

    doc.setLineWidth(0.5);
    doc.setDrawColor(200);
    doc.line(10, 35, pageWidth - 10, 35);

    // --- Patient & Query Info ---
    doc.setTextColor(0);
    doc.setFontSize(10);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 14, 45);
    doc.text(`Patient ID: ${query.patientId}`, 14, 52);
    doc.text(`Medical System: ${query.medicalSystem}`, 14, 59);
    doc.text(`Original Diagnosis: ${results.originalDiagnosis}`, 14, 66);

    // --- ICD Codes Table ---
    doc.setFontSize(14);
    doc.setTextColor(41, 128, 185);
    doc.text("Suggest ICD Codes", 14, 80);

    autoTable(doc, {
        startY: 85,
        head: [["Category", "Code", "Description"]],
        body: [
            ["ICD-11 MMS (Modern)", results.mmsCode, results.mmsDescription],
            ["ICD-11 TM2 (Traditional)", results.tm2Code, results.tm2Description],
        ],
        theme: "striped",
        headStyles: { fillColor: [41, 128, 185] },
        styles: { fontSize: 10, cellPadding: 3 },
    });

    // Get final Y position after table
    const finalY = (doc as any).lastAutoTable.finalY + 15;

    // --- Descriptions Helper ---
    let cursorY = finalY;

    const addSection = (title: string, content: string) => {
        // Check for page break
        if (cursorY > 250) {
            doc.addPage();
            cursorY = 20;
        }

        doc.setFontSize(12);
        doc.setTextColor(41, 128, 185);
        doc.setFont("helvetica", "bold");
        doc.text(title, 14, cursorY);
        cursorY += 7;

        doc.setFontSize(10);
        doc.setTextColor(0);
        doc.setFont("helvetica", "normal");

        // Split text to fit page width
        const splitText = doc.splitTextToSize(content, pageWidth - 28);
        doc.text(splitText, 14, cursorY);

        // Update cursor based on lines added
        cursorY += splitText.length * 5 + 10;
    };

    // --- Condition Descriptions ---
    addSection("Early Stage Condition", results.conditionDescriptionEarlyStage);
    addSection("Intermediate Stage Condition", results.conditionDescriptionIntermediateStage);
    addSection("Advanced Stage Condition", results.conditionDescriptionAdvancedStage);

    // --- Recommendations ---
    addSection("Lifestyle Recommendations", results.lifestyleRecommendations);
    addSection("Dietary Recommendations", results.dietaryRecommendations);
    addSection("Therapeutic Recommendations", results.therapeuticRecommendations);

    // --- Footer ---
    const pageCount = (doc as any).internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(
            `Page ${i} of ${pageCount}`,
            pageWidth / 2,
            doc.internal.pageSize.height - 10,
            { align: "center" }
        );
    }

    // Save the PDF
    const filename = `MediLexicon_Report_${query.patientId}_${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(filename);
};
