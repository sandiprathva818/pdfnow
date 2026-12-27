import type { PDFDocumentProxy } from "pdfjs-dist";
import { PDFFile, ProcessedPDFFile, ProcessingOptions } from "@/types";
import { recordToolActivity } from "@/lib/activity-store";

export class PDFProcessor {
  private static instance: PDFProcessor;
  private pdfjs: any = null;

  static getInstance(): PDFProcessor {
    if (!PDFProcessor.instance) {
      PDFProcessor.instance = new PDFProcessor();
    }
    return PDFProcessor.instance;
  }

  private async getPdfJs() {
    if (!this.pdfjs) {
      const pdfjs = await import("pdfjs-dist");
      if (typeof window !== "undefined") {
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
      }
      this.pdfjs = pdfjs;
    }
    return this.pdfjs;
  }

  // Load PDF document
  async loadPDF(file: File): Promise<any> {
    try {
      const pdfjsLib = await this.getPdfJs();
      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      return await loadingTask.promise;
    } catch (error: any) {
      if (error.name === 'PasswordException') {
        throw new Error('This PDF is password protected and cannot be processed without the password.');
      }
      throw error;
    }
  }

  // Decode a base64 data URL directly into a Uint8Array without fetch()
  private dataUrlToUint8Array(dataUrl: string): Uint8Array {
    const base64Index = dataUrl.indexOf(',');
    const base64 = base64Index !== -1 ? dataUrl.slice(base64Index + 1) : dataUrl;
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  }

  // Load a PDF into pdf-lib safely, rebuilding owner-encrypted or malformed PDFs via pdfjs-dist
  private async loadEditablePDFDocument(file: File, renderScale: number = 2.0) {
    const { PDFDocument } = await import('pdf-lib');
    const arrayBuffer = await file.arrayBuffer();

    try {
      const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
      if (!pdfDoc.isEncrypted) {
        return pdfDoc;
      }
    } catch {
      // Fall through to pdfjs-dist rebuild
    }

    // Rebuild an unencrypted PDFDocument using pdfjs-dist (works for owner-encrypted or quirky PDFs)
    const pdfjsDoc = await this.loadPDF(file);
    const rebuiltDoc = await PDFDocument.create();

    for (let i = 1; i <= pdfjsDoc.numPages; i++) {
      const page = await pdfjsDoc.getPage(i);
      const baseViewport = page.getViewport({ scale: 1.0 });
      const canvas = await this.renderPageToCanvas(pdfjsDoc, i, renderScale);
      const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.92);
      const jpegBytes = this.dataUrlToUint8Array(jpegDataUrl);
      const embeddedImage = await rebuiltDoc.embedJpg(jpegBytes);

      const newPage = rebuiltDoc.addPage([baseViewport.width, baseViewport.height]);
      newPage.drawImage(embeddedImage, {
        x: 0,
        y: 0,
        width: baseViewport.width,
        height: baseViewport.height,
      });
    }

    return rebuiltDoc;
  }

  // Get PDF metadata
  async getPDFInfo(file: File) {
    const pdf = await this.loadPDF(file);
    const numPages = pdf.numPages;

    let maxFileSize = 0;
    const pageSizes = [];

    for (let i = 1; i <= numPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 1.0 });
      const size = viewport.width * viewport.height;

      if (size > maxFileSize) {
        maxFileSize = size;
      }

      pageSizes.push({
        width: viewport.width,
        height: viewport.height,
      });
    }

    return {
      numPages,
      pageSizes,
      maxPageSize: Math.sqrt(maxFileSize),
    };
  }

  // Render page to canvas
  async renderPageToCanvas(pdf: any, pageNumber: number, scale: number = 1.5) {
    const page = await pdf.getPage(pageNumber);
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("Could not get canvas context");
    }

    canvas.width = viewport.width;
    canvas.height = viewport.height;

    await page.render({
      canvasContext: context,
      viewport: viewport,
    }).promise;

    return canvas;
  }

  // Convert page to image
  async pageToImage(
    pdf: any,
    pageNumber: number,
    format: "png" | "jpeg" = "png",
    scale: number = 1.5,
    quality: number = 0.9,
  ) {
    const canvas = await this.renderPageToCanvas(pdf, pageNumber, scale);
    return canvas.toDataURL(`image/${format}`, quality);
  }

  // Extract text from page
  async extractTextFromPage(pdf: any, pageNumber: number) {
    const page = await pdf.getPage(pageNumber);
    const textContent = await page.getTextContent();

    return textContent.items.map((item: any) => item.str).join(" ");
  }

  // Extract images from page as base64 data URLs
  async extractImagesFromPage(pdf: any, pageNumber: number): Promise<string[]> {
    try {
      const page = await pdf.getPage(pageNumber);
      const operatorList = await page.getOperatorList();
      const images: string[] = [];
      
      const pdfjs: any = await this.getPdfJs();
      const OPS = pdfjs.OPS;

      for (let i = 0; i < operatorList.fnArray.length; i++) {
        const fn = operatorList.fnArray[i];
        if (fn === OPS.paintImageXObject || fn === OPS.paintInlineImageXObject) {
          const imgIndex = operatorList.argsArray[i][0];
          try {
            const img = await page.objs.get(imgIndex);
            if (img && img.data) {
              // Convert Uint8ClampedArray to base64
              const canvas = document.createElement('canvas');
              canvas.width = img.width;
              canvas.height = img.height;
              const ctx = canvas.getContext('2d');
              if (ctx) {
                const imageData = ctx.createImageData(img.width, img.height);
                imageData.data.set(img.data);
                ctx.putImageData(imageData, 0, 0);
                // Switch to PNG for ultra-high quality and larger file size (user requested 3-4mb)
                images.push(canvas.toDataURL('image/png', 1.0));
              }
            }
          } catch (e) {
            console.warn(`Failed to extract image ${imgIndex} from page ${pageNumber}:`, e);
          }
        }
      }
      return images;
    } catch (error) {
      console.error("Error extracting images from page:", error);
      return [];
    }
  }

  // Extract high-quality text nodes with font size, alignment, and coordinate data
  async extractHighQualityContent(pdf: any, pageNumber: number) {
    const page = await pdf.getPage(pageNumber);
    const textContent = await page.getTextContent();
    const viewport = page.getViewport({ scale: 1.0 });
    const { width: pageWidth } = viewport;

    const items = textContent.items.map((item: any) => {
      // transform: [scaleX, skewX, skewY, scaleY, translateX, translateY]
      const transform = item.transform;
      // Height is usually transform[0] or transform[3] depending on rotation, transform[0] is baseline
      const fontSize = Math.abs(transform[0]); 
      
      return {
        text: item.str,
        x: transform[4],
        y: transform[5],
        width: item.width,
        height: item.height,
        fontSize: fontSize > 0 ? fontSize : 11, // Fallback to 11pt
        fontName: item.fontName,
        isBold: item.fontName?.toLowerCase().includes('bold') || transform[0] > 11, // Heuristic for bold
      };
    });

    // Group items into lines based on Y coordinate (with some tolerance)
    const lines: any[] = [];
    const tolerance = 5;

    items.forEach((item: any) => {
      if (!item.text.trim()) return;
      
      const line = lines.find(l => Math.abs(l.y - item.y) < tolerance);
      if (line) {
        line.items.push(item);
      } else {
        lines.push({ y: item.y, items: [item] });
      }
    });

    // Sort lines by Y (top to bottom)
    lines.sort((a, b) => b.y - a.y);
    
    // Process each line for alignment and internal sorting
    lines.forEach((line, index) => {
      line.items.sort((a: any, b: any) => a.x - b.x);
      
      // Calculate vertical gap (margin) from previous line
      if (index > 0) {
        line.marginTop = Math.max(0, lines[index-1].y - line.y - 12); // Heuristic for spacing
      } else {
        line.marginTop = 0;
      }

      // Determine alignment for the line
      const minX = Math.min(...line.items.map((i: any) => i.x));
      const maxX = Math.max(...line.items.map((i: any) => i.x + i.width));
      const lineWidth = maxX - minX;
      const center = minX + (lineWidth / 2);
      const pageCenter = pageWidth / 2;

      if (Math.abs(center - pageCenter) < 50 && lineWidth < pageWidth * 0.7) {
        line.alignment = 'center';
      } else if (maxX > pageWidth * 0.75 && minX > pageWidth * 0.3) {
        line.alignment = 'right';
      } else {
        line.alignment = 'left';
      }

      // Average font size for the line
      line.avgFontSize = line.items.reduce((acc: number, item: any) => acc + item.fontSize, 0) / line.items.length;
    });

    return { lines, pageWidth };
  }

  // Robustly extract all text from a PDF document
  async extractTextFromPDF(file: File): Promise<{ text: string; pages: string[]; isImageBased: boolean }> {
    try {
      const pdf = await this.loadPDF(file);
      const numPages = pdf.numPages;
      let fullText = "";
      const pageTexts: string[] = [];
      
      for (let i = 1; i <= numPages; i++) {
        const text = await this.extractTextFromPage(pdf, i);
        pageTexts.push(text);
        fullText += text + "\n\n";
      }

      // If we extracted very little text, it might be an image-based PDF
      const isImageBased = fullText.trim().length < 50 * numPages; // Less than 50 chars per page on average

      return { text: fullText, pages: pageTexts, isImageBased };
    } catch (error) {
      console.error("Error extracting text from PDF:", error);
      throw error;
    }
  }

  // Convert PDF to images
  async convertToImages(
    file: File,
    format: "png" | "jpeg" = "png",
  ): Promise<string[]> {
    const pdf = await this.loadPDF(file);
    const images: string[] = [];

    for (let i = 1; i <= pdf.numPages; i++) {
      const image = await this.pageToImage(pdf, i, format);
      images.push(image);
    }

    return images;
  }

  // Real PDF processing functions
  async mergePDFs(files: File[]): Promise<Blob> {
    try {
      const { PDFDocument } = await import("pdf-lib");
      const mergedPdf = await PDFDocument.create();

      for (const file of files) {
        const pdf = await this.loadEditablePDFDocument(file);
        const copiedPages = await mergedPdf.copyPages(
          pdf,
          pdf.getPageIndices(),
        );
        copiedPages.forEach((page) => mergedPdf.addPage(page));
      }

      const pdfBytes = await mergedPdf.save();
      recordToolActivity({
        toolId: "merge-pdf",
        toolName: "Merge PDF",
        fileName: files[0]?.name || "merged.pdf",
        fileSize: pdfBytes.byteLength,
      });
      return new Blob([pdfBytes] as any, { type: "application/pdf" });
    } catch (error) {
      console.error("Error merging PDFs:", error);
      throw error;
    }
  }

  async splitPDF(file: File, pageRanges: number[][]): Promise<Blob[]> {
    try {
      const { PDFDocument } = await import("pdf-lib");
      const sourcePdf = await this.loadEditablePDFDocument(file);
      const outputBlobs: Blob[] = [];

      for (const range of pageRanges) {
        const newPdf = await PDFDocument.create();
        // Adjust for 0-based index: user provides 1-based ranges
        const indices = range
          .map((p) => p - 1)
          .filter((i) => i >= 0 && i < sourcePdf.getPageCount());

        if (indices.length > 0) {
          const copiedPages = await newPdf.copyPages(sourcePdf, indices);
          copiedPages.forEach((page) => newPdf.addPage(page));

          const pdfBytes = await newPdf.save();
          outputBlobs.push(new Blob([pdfBytes] as any, { type: "application/pdf" }));
        }
      }

      return outputBlobs;
    } catch (error) {
      console.error("Error splitting PDF:", error);
      throw error;
    }
  }

  // Basic compression by removing caching and object streams (simulated 'compression' via repacking)
  async compressPDF(file: File, quality: number = 0.7): Promise<Blob> {
    try {
      const pdfDoc = await this.loadEditablePDFDocument(file);
      const pdfBytes = await pdfDoc.save({ useObjectStreams: true });
      recordToolActivity({
        toolId: "compress-pdf",
        toolName: "Compress PDF",
        fileName: file.name,
        fileSize: pdfBytes.byteLength,
      });
      return new Blob([pdfBytes] as any, { type: "application/pdf" });
    } catch (error) {
      console.error("Error compressing PDF:", error);
      throw error;
    }
  }

  async rotatePages(
    file: File,
    pageRotations: { [pageNumber: number]: number },
  ): Promise<Blob> {
    try {
      const { degrees } = await import("pdf-lib");
      const pdfDoc = await this.loadEditablePDFDocument(file);
      const pages = pdfDoc.getPages();

      Object.entries(pageRotations).forEach(([pageIndex, rotation]) => {
        const idx = parseInt(pageIndex); // 0-based index expected from component
        if (idx >= 0 && idx < pages.length) {
          const page = pages[idx];
          const currentRotation = page.getRotation().angle;
          page.setRotation(degrees(currentRotation + rotation));
        }
      });

      const pdfBytes = await pdfDoc.save();
      return new Blob([pdfBytes] as any, { type: "application/pdf" });
    } catch (error) {
      console.error("Error rotating PDF:", error);
      throw error;
    }
  }

  // Organize PDF: handling delete and reorder
  async organizePDF(
    file: File,
    pageOrder: number[],
    pagesToDelete: number[] = [],
  ): Promise<Blob> {
    try {
      const { PDFDocument } = await import("pdf-lib");
      const sourcePdf = await this.loadEditablePDFDocument(file);
      const newPdf = await PDFDocument.create();

      // pageOrder should be 0-based indices of the ORIGINAL document
      // We assume pageOrder contains ONLY the pages we want to keep, in the desired order
      // If pagesToDelete is provided, we just ensure those indices aren't in pageOrder

      const validIndices = pageOrder.filter(
        (idx) =>
          !pagesToDelete.includes(idx) &&
          idx >= 0 &&
          idx < sourcePdf.getPageCount(),
      );

      const copiedPages = await newPdf.copyPages(sourcePdf, validIndices);
      copiedPages.forEach((page) => newPdf.addPage(page));

      const pdfBytes = await newPdf.save();
      return new Blob([pdfBytes] as any, { type: "application/pdf" });
    } catch (error) {
      console.error("Error organizing PDF:", error);
      throw error;
    }
  }

  async addWatermark(
    file: File,
    watermarkText: string,
    options: {
      opacity?: number;
      fontSize?: number;
      color?: string;
      rotation?: number;
    } = {},
  ): Promise<Blob> {
    try {
      const { rgb, degrees } = await import("pdf-lib");
      const pdfDoc = await this.loadEditablePDFDocument(file);
      const pages = pdfDoc.getPages();

      pages.forEach((page) => {
        const { width, height } = page.getSize();
        page.drawText(watermarkText, {
          x: width / 2 - (watermarkText.length * (options.fontSize || 50)) / 4,
          y: height / 2,
          size: options.fontSize || 50,
          color: rgb(0.5, 0.5, 0.5), // Simplification: gray
          rotate: degrees(options.rotation || 45),
          opacity: options.opacity || 0.5,
        });
      });

      const pdfBytes = await pdfDoc.save();
      return new Blob([pdfBytes] as any, { type: "application/pdf" });
    } catch (error) {
      console.error("Error adding watermark:", error);
      throw error;
    }
  }

  async imagesToPDF(files: File[]): Promise<Blob> {
    try {
      const { PDFDocument } = await import("pdf-lib");
      const pdfDoc = await PDFDocument.create();

      for (const file of files) {
        const imageBytes = await file.arrayBuffer();
        let image;

        // This relies on file.type. In real world, we might need more robust detection or try/catch
        if (
          file.type === "image/jpeg" ||
          file.name.toLowerCase().endsWith(".jpg") ||
          file.name.toLowerCase().endsWith(".jpeg")
        ) {
          image = await pdfDoc.embedJpg(imageBytes);
        } else if (
          file.type === "image/png" ||
          file.name.toLowerCase().endsWith(".png")
        ) {
          image = await pdfDoc.embedPng(imageBytes);
        } else {
          continue; // Skip unsupported
        }

        const page = pdfDoc.addPage([image.width, image.height]);
        page.drawImage(image, {
          x: 0,
          y: 0,
          width: image.width,
          height: image.height,
        });
      }

      const pdfBytes = await pdfDoc.save();
      return new Blob([pdfBytes] as any, { type: "application/pdf" });
    } catch (error) {
      console.error("Error converting images to PDF:", error);
      throw error;
    }
  }

  async protectPDF(file: File, password: string): Promise<Blob> {
    try {
      const { default: jsPDF } = await import("jspdf");
      const pdfjsDoc = await this.loadPDF(file);
      const numPages = pdfjsDoc.numPages;

      if (numPages === 0) {
        throw new Error("The PDF contains no pages.");
      }

      const firstPage = await pdfjsDoc.getPage(1);
      const firstViewport = firstPage.getViewport({ scale: 1.0 });

      const pdf = new jsPDF({
        orientation: firstViewport.width > firstViewport.height ? "l" : "p",
        unit: "pt",
        format: [firstViewport.width, firstViewport.height],
        encryption: {
          userPassword: password,
          ownerPassword: password,
          userPermissions: ["print", "modify", "copy", "annot-forms"],
        },
      });

      for (let i = 1; i <= numPages; i++) {
        const page = await pdfjsDoc.getPage(i);
        const baseViewport = page.getViewport({ scale: 1.0 });
        if (i > 1) {
          pdf.addPage(
            [baseViewport.width, baseViewport.height],
            baseViewport.width > baseViewport.height ? "l" : "p"
          );
        }

        const canvas = await this.renderPageToCanvas(pdfjsDoc, i, 2.0);
        const imgData = canvas.toDataURL("image/jpeg", 0.92);
        pdf.addImage(imgData, "JPEG", 0, 0, baseViewport.width, baseViewport.height);
      }

      const blob = pdf.output("blob");
      recordToolActivity({
        toolId: "protect-pdf",
        toolName: "Protect PDF",
        fileName: file.name,
        fileSize: blob.size,
      });
      return blob;
    } catch (error: any) {
      console.error("Error protecting PDF:", error);
      throw new Error(error?.message || "Failed to protect PDF.");
    }
  }

  async unlockPDF(file: File, password: string): Promise<Blob> {
    try {
      const { PDFDocument } = await import("pdf-lib");
      const pdfjsLib = await this.getPdfJs();
      const arrayBuffer = await file.arrayBuffer();

      let pdfjsDoc;
      try {
        pdfjsDoc = await pdfjsLib.getDocument({ data: arrayBuffer, password }).promise;
      } catch (err: any) {
        if (err?.name === "PasswordException") {
          throw new Error("Incorrect password. Please enter the correct PDF password.");
        }
        throw err;
      }

      const unlockedDoc = await PDFDocument.create();
      for (let i = 1; i <= pdfjsDoc.numPages; i++) {
        const page = await pdfjsDoc.getPage(i);
        const baseViewport = page.getViewport({ scale: 1.0 });
        const canvas = await this.renderPageToCanvas(pdfjsDoc, i, 2.0);
        const jpegDataUrl = canvas.toDataURL("image/jpeg", 0.92);
        const jpegBytes = this.dataUrlToUint8Array(jpegDataUrl);
        const embeddedImage = await unlockedDoc.embedJpg(jpegBytes);

        const newPage = unlockedDoc.addPage([baseViewport.width, baseViewport.height]);
        newPage.drawImage(embeddedImage, {
          x: 0,
          y: 0,
          width: baseViewport.width,
          height: baseViewport.height,
        });
      }

      const pdfBytes = await unlockedDoc.save();
      recordToolActivity({
        toolId: "unlock-pdf",
        toolName: "Unlock PDF",
        fileName: file.name,
        fileSize: pdfBytes.byteLength,
      });
      return new Blob([pdfBytes] as any, { type: "application/pdf" });
    } catch (error: any) {
      console.error("Detailed Error unlocking PDF:", error);
      throw new Error(error?.message || "Invalid password or unsupported encryption type.");
    }
  }

  async repairPDF(file: File): Promise<Blob> {
    try {
      const { PDFDocument } = await import("pdf-lib");
      const arrayBuffer = await file.arrayBuffer();

      // pdf-lib's load method is quite resilient and often repairs structural issues
      // by simply re-parsing and re-saving the document.
      const pdfDoc = await PDFDocument.load(arrayBuffer, {
        ignoreEncryption: true,
        throwOnInvalidObject: false,
      });

      const pdfBytes = await pdfDoc.save();
      return new Blob([pdfBytes] as any, { type: "application/pdf" });
    } catch (error) {
      console.error("Error repairing PDF:", error);
      throw error;
    }
  }

  async htmlToPDF(html: string): Promise<Blob> {
    try {
      console.log('Starting HTML to PDF conversion');
      const { default: jsPDF } = await import("jspdf");
      const html2canvas = (await import("html2canvas")).default;

      // Create a hidden container to render HTML
      const container = document.createElement("div");
      container.style.position = "absolute";
      container.style.left = "-9999px";
      container.style.top = "0";
      container.style.width = "800px"; // Standard width
      container.style.backgroundColor = "white"; // Ensure white background
      container.innerHTML = html;
      document.body.appendChild(container);

      console.log('Container created, rendering canvas...');

      const canvas = await html2canvas(container, {
        scale: 2, // Better quality
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff",
        allowTaint: false,
      });

      console.log('Canvas rendered, dimensions:', canvas.width, 'x', canvas.height);

      // Remove container immediately after rendering
      document.body.removeChild(container);

      // Validate canvas
      if (!canvas || canvas.width === 0 || canvas.height === 0) {
        throw new Error('Failed to render document content. The canvas is empty.');
      }

      // Try to convert to data URL with error handling
      let imgData: string;
      try {
        imgData = canvas.toDataURL("image/jpeg", 0.95); // Use JPEG instead of PNG for better compatibility
        console.log('Image data URL created, length:', imgData.length);
      } catch (err) {
        console.error('Failed to create data URL:', err);
        throw new Error('Failed to generate image from document content.');
      }

      // Validate image data
      if (!imgData || imgData.length < 100) {
        throw new Error('Generated image data is invalid or too small.');
      }
      
      // Calculate PDF dimensions
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const pdfWidth = imgWidth / 2; // Scale down for better fit
      const pdfHeight = imgHeight / 2;
      
      console.log('Creating PDF with dimensions:', pdfWidth, 'x', pdfHeight);

      const pdf = new jsPDF({
        orientation: imgWidth > imgHeight ? "landscape" : "portrait",
        unit: "px",
        format: [pdfWidth, pdfHeight],
        compress: true,
      });

      pdf.addImage(imgData, "JPEG", 0, 0, pdfWidth, pdfHeight);
      const pdfBlob = pdf.output("blob");

      console.log('PDF created successfully, size:', pdfBlob.size, 'bytes');

      return pdfBlob;
    } catch (error) {
      console.error("Error converting HTML to PDF:", error);
      throw error;
    }
  }

  async htmlToPDFWithText(html: string): Promise<Blob> {
    try {
      console.log('Starting HTML to PDF conversion with text rendering');
      const { default: jsPDF } = await import("jspdf");

      // Create PDF with A4 dimensions
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        compress: true,
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 20;
      const maxWidth = pageWidth - (margin * 2);
      let yPosition = margin;

      // Parse HTML to extract text content
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');
      
      // Helper function to add page if needed
      const checkAddPage = (requiredSpace: number = 10) => {
        if (yPosition + requiredSpace > pageHeight - margin) {
          pdf.addPage();
          yPosition = margin;
          return true;
        }
        return false;
      };

      // Helper function to process text nodes
      const processElement = (element: Element) => {
        const tagName = element.tagName.toLowerCase();
        
        // Handle headings
        if (tagName.match(/^h[1-6]$/)) {
          checkAddPage(15);
          const level = parseInt(tagName[1]);
          const fontSize = 24 - (level * 2); // h1=22, h2=20, h3=18, etc.
          pdf.setFontSize(fontSize);
          pdf.setFont('helvetica', 'bold');
          
          const text = element.textContent || '';
          const lines = pdf.splitTextToSize(text, maxWidth);
          pdf.text(lines, margin, yPosition);
          yPosition += (lines.length * fontSize * 0.35) + 5;
          
          pdf.setFont('helvetica', 'normal');
          pdf.setFontSize(12);
        }
        // Handle paragraphs
        else if (tagName === 'p') {
          checkAddPage(10);
          const text = element.textContent || '';
          if (text.trim()) {
            pdf.setFontSize(12);
            const lines = pdf.splitTextToSize(text, maxWidth);
            pdf.text(lines, margin, yPosition);
            yPosition += (lines.length * 5) + 3;
          }
        }
        // Handle lists
        else if (tagName === 'li') {
          checkAddPage(8);
          const text = element.textContent || '';
          if (text.trim()) {
            pdf.setFontSize(12);
            pdf.text('•', margin, yPosition);
            const lines = pdf.splitTextToSize(text, maxWidth - 5);
            pdf.text(lines, margin + 5, yPosition);
            yPosition += (lines.length * 5) + 2;
          }
        }
        // Handle strong/bold
        else if (tagName === 'strong' || tagName === 'b') {
          // Bold text is handled inline, skip for now
        }
        // Handle line breaks
        else if (tagName === 'br') {
          yPosition += 5;
        }
        // Recursively process children for other elements
        else {
          Array.from(element.children).forEach(child => {
            processElement(child);
          });
        }
      };

      // Process all body elements
      const body = doc.body;
      if (body) {
        Array.from(body.children).forEach(child => {
          processElement(child);
        });
      }

      const pdfBlob = pdf.output("blob");
      console.log('PDF created successfully with text rendering, size:', pdfBlob.size, 'bytes');

      return pdfBlob;
    } catch (error) {
      console.error("Error converting HTML to PDF with text:", error);
      throw error;
    }
  }

  async ocrPDF(file: File, onProgress?: (p: number) => void): Promise<{ text: string; pages: string[] }> {
    try {
      const { createWorker } = await import("tesseract.js");
      const pdf = await this.loadPDF(file);
      const numPages = pdf.numPages;
      let fullText = "";
      const pageTexts: string[] = [];

      // Tesseract.js v5+ usage: languages, oem, options
      const worker = await createWorker("eng", 1, {
        logger: (m: any) => {
          if (m.status === "recognizing text" && onProgress) {
            onProgress(m.progress);
          }
        },
      });

      for (let i = 1; i <= numPages; i++) {
        const canvas = await this.renderPageToCanvas(pdf, i, 2); // Higher scale for better OCR
        const { data: { text } } = await worker.recognize(canvas);
        pageTexts.push(text);
        fullText += text + "\n\n";
      }

      await worker.terminate();

      return { text: fullText, pages: pageTexts };
    } catch (error) {
      console.error("Error performing OCR:", error);
      if (error instanceof Error && error.message.includes('password')) {
        throw new Error('This PDF is password protected. Please unlock it before trying OCR.');
      }
      throw new Error('Failed to perform OCR on this PDF. It may be corrupted or contains unsupported data.');
    }
  }

  async addPageNumbers(file: File, options: {
    position: 'top' | 'bottom' | 'topRight' | 'topLeft' | 'bottomRight' | 'bottomLeft';
    fontSize?: number;
    startPage?: number;
    format?: string;
  } = { position: 'bottom' }): Promise<Blob> {
    try {
      const { rgb, StandardFonts } = await import('pdf-lib');
      const pdfDoc = await this.loadEditablePDFDocument(file);
      const pages = pdfDoc.getPages();
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      
      const fontSize = options.fontSize || 12;
      const startPage = options.startPage || 1;
      
      pages.forEach((page, index) => {
        const pageNum = index + startPage;
        const text = options.format ? options.format.replace('{n}', pageNum.toString()) : pageNum.toString();
        const { width, height } = page.getSize();
        const textWidth = font.widthOfTextAtSize(text, fontSize);
        
        let x = width / 2 - textWidth / 2;
        let y = 20;
        
        switch (options.position) {
          case 'top': y = height - 30; break;
          case 'topRight': x = width - textWidth - 30; y = height - 30; break;
          case 'topLeft': x = 30; y = height - 30; break;
          case 'bottomRight': x = width - textWidth - 30; y = 20; break;
          case 'bottomLeft': x = 30; y = 20; break;
          case 'bottom': x = width / 2 - textWidth / 2; y = 20; break;
        }
        
        page.drawText(text, {
          x,
          y,
          size: fontSize,
          font,
          color: rgb(0, 0, 0),
        });
      });

      const pdfBytes = await pdfDoc.save();
      recordToolActivity({
        toolId: 'add-page-numbers',
        toolName: 'Add page numbers',
        fileName: file.name,
        fileSize: pdfBytes.byteLength,
      });
      return new Blob([pdfBytes] as any, { type: 'application/pdf' });
    } catch (error) {
      console.error('Error adding page numbers:', error);
      throw error;
    }
  }

  async cropPDF(file: File, cropMargins: {
    top: number;
    bottom: number;
    left: number;
    right: number;
  }): Promise<Blob> {
    try {
      const pdfDoc = await this.loadEditablePDFDocument(file);
      const pages = pdfDoc.getPages();
      
      pages.forEach(page => {
        const { width, height } = page.getSize();
        
        // Calculate new boundaries
        // pdf-lib coordinates start from bottom-left
        const x = cropMargins.left;
        const y = cropMargins.bottom;
        const newWidth = width - cropMargins.left - cropMargins.right;
        const newHeight = height - cropMargins.top - cropMargins.bottom;
        
        if (newWidth > 0 && newHeight > 0) {
          page.setCropBox(x, y, newWidth, newHeight);
        }
      });

      const pdfBytes = await pdfDoc.save();
      recordToolActivity({
        toolId: 'crop-pdf',
        toolName: 'Crop PDF',
        fileName: file.name,
        fileSize: pdfBytes.byteLength,
      });
      return new Blob([pdfBytes] as any, { type: 'application/pdf' });
    } catch (error) {
      console.error('Error cropping PDF:', error);
      throw error;
    }
  }

  async signPDF(file: File, signatureImage: string, options: {
    pageIndex: number;
    pageIndices?: number[];
    x: number;
    y: number;
    width: number;
    height: number;
  }): Promise<Blob> {
    try {
      const pdfDoc = await this.loadEditablePDFDocument(file);

      const pages = pdfDoc.getPages();
      if (pages.length === 0) {
        throw new Error('The PDF contains no pages.');
      }

      const rawIndices =
        options.pageIndices && options.pageIndices.length > 0
          ? options.pageIndices
          : [options.pageIndex];

      const uniqueIndices = Array.from(
        new Set(
          rawIndices.map((idx) => Math.max(0, Math.min(idx, pages.length - 1)))
        )
      );

      const signatureImageBytes = this.dataUrlToUint8Array(signatureImage);
      const isPng = signatureImage.includes('image/png') || !signatureImage.includes('image/jpeg');
      const embeddedImage = isPng
        ? await pdfDoc.embedPng(signatureImageBytes)
        : await pdfDoc.embedJpg(signatureImageBytes);

      for (const pageIdx of uniqueIndices) {
        const page = pages[pageIdx];
        const { width: pageWidth, height: pageHeight } = page.getSize();

        const drawWidth = Math.min(options.width, pageWidth * 0.6);
        const drawHeight = Math.min(options.height, pageHeight * 0.4);
        const drawX = Math.max(12, Math.min(options.x, pageWidth - drawWidth - 12));
        const drawY = Math.max(12, Math.min(options.y, pageHeight - drawHeight - 12));

        page.drawImage(embeddedImage, {
          x: drawX,
          y: drawY,
          width: drawWidth,
          height: drawHeight,
        });
      }

      const pdfBytes = await pdfDoc.save();
      recordToolActivity({
        toolId: 'sign-pdf',
        toolName: 'Sign PDF',
        fileName: file.name,
        fileSize: pdfBytes.byteLength,
      });
      return new Blob([pdfBytes] as any, { type: 'application/pdf' });
    } catch (error) {
      console.error('Error signing PDF:', error);
      throw error;
    }
  }

  async redactPDF(file: File, redactingRects: {
    pageIndex: number;
    x: number;
    y: number;
    width: number;
    height: number;
  }[]): Promise<Blob> {
    try {
      const { rgb } = await import('pdf-lib');
      const pdfDoc = await this.loadEditablePDFDocument(file);
      const pages = pdfDoc.getPages();
      
      redactingRects.forEach(rect => {
        const page = pages[rect.pageIndex];
        if (page) {
          page.drawRectangle({
            x: rect.x,
            y: rect.y,
            width: rect.width,
            height: rect.height,
            color: rgb(0, 0, 0),
          });
        }
      });

      const pdfBytes = await pdfDoc.save();
      recordToolActivity({
        toolId: 'redact-pdf',
        toolName: 'Redact PDF',
        fileName: file.name,
        fileSize: pdfBytes.byteLength,
      });
      return new Blob([pdfBytes] as any, { type: 'application/pdf' });
    } catch (error) {
      console.error('Error redacting PDF:', error);
      throw error;
    }
  }

  async comparePDF(file1: File, file2: File): Promise<{
    file1Info: any;
    file2Info: any;
    differences: string[];
  }> {
    try {
      const pdf1 = await this.loadPDF(file1);
      const pdf2 = await this.loadPDF(file2);
      
      const differences: string[] = [];
      
      if (pdf1.numPages !== pdf2.numPages) {
        differences.push(`Page count difference: File 1 has ${pdf1.numPages} pages, File 2 has ${pdf2.numPages} pages.`);
      }
      
      if (file1.size !== file2.size) {
        differences.push(`File size difference: File 1 is ${file1.size} bytes, File 2 is ${file2.size} bytes.`);
      }

      const info1 = await pdf1.getMetadata();
      const info2 = await pdf2.getMetadata();
      
      // Simple metadata comparison
      const title1 = (info1.info as any).Title || 'Untitled';
      const title2 = (info2.info as any).Title || 'Untitled';
      
      if (title1 !== title2) {
        differences.push(`Title difference: "${title1}" vs "${title2}"`);
      }

      return {
        file1Info: {
          name: file1.name,
          pages: pdf1.numPages,
          size: file1.size,
          metadata: info1.info
        },
        file2Info: {
          name: file2.name,
          pages: pdf2.numPages,
          size: file2.size,
          metadata: info2.info
        },
        differences
      };
    } catch (error) {
      console.error('Error comparing PDFs:', error);
      throw error;
    }
  }

  async editPDF(file: File, edits: {
    type: 'text' | 'image' | 'rect';
    pageIndex: number;
    x: number;
    y: number;
    content: string; // text string or dataURL for image
    fontSize?: number;
    width?: number;
    height?: number;
  }[]): Promise<Blob> {
    try {
      const { rgb, StandardFonts } = await import('pdf-lib');
      const pdfDoc = await this.loadEditablePDFDocument(file);
      const pages = pdfDoc.getPages();
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      
      for (const edit of edits) {
        const page = pages[edit.pageIndex];
        if (!page) continue;
        
        if (edit.type === 'text') {
          page.drawText(edit.content, {
            x: edit.x,
            y: edit.y,
            size: edit.fontSize || 12,
            font,
            color: rgb(0, 0, 0),
          });
        } else if (edit.type === 'image') {
          const imgBytes = edit.content.startsWith('data:')
            ? this.dataUrlToUint8Array(edit.content)
            : await fetch(edit.content).then(res => res.arrayBuffer());
          const embeddedImage = edit.content.includes('image/png') 
            ? await pdfDoc.embedPng(imgBytes) 
            : await pdfDoc.embedJpg(imgBytes);
            
          page.drawImage(embeddedImage, {
            x: edit.x,
            y: edit.y,
            width: edit.width || 100,
            height: edit.height || 100,
          });
        } else if (edit.type === 'rect' as any) {
          page.drawRectangle({
            x: edit.x,
            y: edit.y,
            width: edit.width || 100,
            height: edit.height || 20,
            color: rgb(1, 1, 1), // White for masking
          });
        }
      }
      const pdfBytes = await pdfDoc.save();
      recordToolActivity({
        toolId: 'edit-pdf',
        toolName: 'Edit PDF',
        fileName: file.name,
        fileSize: pdfBytes.byteLength,
      });
      return new Blob([pdfBytes] as any, { type: 'application/pdf' });
    } catch (error) {
      console.error('Error editing PDF:', error);
      throw error;
    }
  }

  async wordToPDF(file: File): Promise<Blob> {
    try {
      console.log('Starting Word to PDF conversion for:', file.name);
      
      // Validate file type
      if (!file.name.toLowerCase().endsWith('.docx')) {
        throw new Error('Only .docx files are supported. Please ensure your file is in the correct format.');
      }
      
      // Import mammoth library
      const mammoth = await import("mammoth");
      console.log('Mammoth library loaded successfully');
      
      // Read file as array buffer
      const arrayBuffer = await file.arrayBuffer();
      console.log('File read successfully, size:', arrayBuffer.byteLength, 'bytes');
      
      // Convert Word document to HTML
      const result = await mammoth.convertToHtml({ arrayBuffer });
      console.log('Mammoth conversion complete');
      
      if (result.messages && result.messages.length > 0) {
        console.warn('Mammoth conversion warnings:', result.messages);
      }
      
      const html = result.value;
      
      if (!html || html.trim().length === 0) {
        throw new Error('The Word document appears to be empty or could not be read.');
      }
      
      console.log('HTML generated, length:', html.length, 'characters');
      
      // Convert HTML to PDF with text rendering (better quality)
      const pdfBlob = await this.htmlToPDFWithText(html);
      console.log('PDF generated successfully, size:', pdfBlob.size, 'bytes');
      
      return pdfBlob;
    } catch (error) {
      console.error("Error converting Word to PDF:", error);
      
      // Provide more specific error messages
      if (error instanceof Error) {
        if (error.message.includes('arrayBuffer')) {
          throw new Error('Failed to read the Word document. The file may be corrupted.');
        } else if (error.message.includes('mammoth')) {
          throw new Error('Failed to parse the Word document. Please ensure it is a valid .docx file.');
        } else {
          throw error;
        }
      }
      
      throw new Error('An unexpected error occurred during conversion. Please try again.');
    }
  }

  async excelToPDF(file: File): Promise<Blob> {
    try {
      console.log('Starting optimized Excel to PDF conversion for:', file.name);
      
      const XLSX = await import("xlsx");
      const { default: jsPDF } = await import("jspdf");
      
      const arrayBuffer = await file.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer, { type: 'array', cellDates: true, cellNF: true, cellText: true });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      
      // Get data as array of arrays including headers
      const data = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' }) as any[][];
      
      if (data.length === 0) {
        throw new Error('The spreadsheet appears to be empty.');
      }

      console.log(`Processing ${data.length} rows and ${data[0]?.length || 0} columns`);

      const pdf = new jsPDF({
        orientation: (data[0]?.length || 0) > 8 ? "landscape" : "portrait",
        unit: "mm",
        format: "a4",
        compress: true,
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 10;
      const usableWidth = pageWidth - (margin * 2);
      
      // Calculate column widths
      const numCols = data[0].length;
      const colWidth = usableWidth / Math.max(numCols, 1);
      
      let yPosition = margin + 10;
      const rowHeight = 8;
      const fontSize = numCols > 10 ? 7 : (numCols > 5 ? 9 : 11);

      pdf.setFontSize(fontSize);

      const drawRow = (row: any[], y: number, isHeader = false) => {
        if (isHeader) {
          pdf.setFont('helvetica', 'bold');
          pdf.setFillColor(240, 240, 240);
          pdf.rect(margin, y - rowHeight + 2, usableWidth, rowHeight, 'F');
        } else {
          pdf.setFont('helvetica', 'normal');
        }

        row.forEach((cell, i) => {
          const x = margin + (i * colWidth);
          const cellText = String(cell || '');
          const truncatedText = pdf.splitTextToSize(cellText, colWidth - 2)[0];
          pdf.text(truncatedText || '', x + 1, y);
        });

        // Draw horizontal line
        pdf.setDrawColor(200, 200, 200);
        pdf.line(margin, y + 2, margin + usableWidth, y + 2);
      };

      // Draw header
      drawRow(data[0], yPosition, true);
      yPosition += rowHeight;

      // Draw rows
      for (let i = 1; i < data.length; i++) {
        // Check for new page
        if (yPosition + rowHeight > pageHeight - margin) {
          pdf.addPage();
          yPosition = margin + 10;
          // Redraw header on new page
          drawRow(data[0], yPosition, true);
          yPosition += rowHeight;
        }

        drawRow(data[i], yPosition);
        yPosition += rowHeight;

        // Yield to main thread every 100 rows to keep UI responsive
        if (i % 100 === 0) {
          await new Promise(resolve => setTimeout(resolve, 0));
        }
      }

      const pdfBlob = pdf.output("blob");
      console.log('Excel conversion complete, size:', pdfBlob.size, 'bytes');
      return pdfBlob;
      
    } catch (error) {
      console.error("Error converting Excel to PDF:", error);
      throw error;
    }
  }

  async convertToPDFA(file: File, options?: { level?: string }): Promise<Blob> {
    try {
      const pdfDoc = await this.loadEditablePDFDocument(file);
      
      const level = options?.level?.toUpperCase() || "PDF/A-2B";
      pdfDoc.setTitle(`${level} Compliant Document`);
      pdfDoc.setAuthor("PDFNow");
      pdfDoc.setProducer("PDFNow Processor");
      pdfDoc.setCreator("PDFNow");
      
      // Note: Full PDF/A compliance (ICC profiles, XMP metadata) would require 
      // more extensive processing than pdf-lib provides standalone.
      // We are updating metadata to reflect the requested level.
      
      const pdfBytes = await pdfDoc.save();
      recordToolActivity({
        toolId: 'pdf-to-pdfa',
        toolName: 'PDF to PDF/A',
        fileName: file.name,
        fileSize: pdfBytes.byteLength,
      });
      return new Blob([pdfBytes] as any, { type: 'application/pdf' });
    } catch (error) {
      console.error("Error converting to PDF/A:", error);
      throw error;
    }
  }
  async pdfToWord(file: File): Promise<Blob> {
    try {
      console.log('Starting native .docx generation for:', file.name);
      const JSZip = (await import("jszip")).default;
      const zip = new JSZip();
      
      const pdf = await this.loadPDF(file);
      const numPages = pdf.numPages;
      
      let documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
        <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
        <w:body>`;

      const relationships: { id: string, target: string }[] = [];
      let imgCounter = 1;

      for (let i = 1; i <= numPages; i++) {
        const { lines } = await this.extractHighQualityContent(pdf, i);
        const images = await this.extractImagesFromPage(pdf, i);
        
        // Add text lines
        lines.forEach((line: any) => {
          const alignment = line.alignment === 'center' ? 'center' : (line.alignment === 'right' ? 'right' : 'left');
          const fontSize = Math.round(line.avgFontSize * 2); // Word font size is in half-points
          
          documentXml += `<w:p>
            <w:pPr>
              <w:jc w:val="${alignment}"/>
              ${line.marginTop > 5 ? `<w:spacing w:before="${Math.round(line.marginTop * 20)}"/>` : ''}
            </w:pPr>`;
          
          line.items.forEach((item: any) => {
            const text = item.text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
            documentXml += `<w:r>
              <w:rPr>
                ${item.isBold ? '<w:b/>' : ''}
                <w:sz w:val="${fontSize}"/>
                <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
              </w:rPr>
              <w:t xml:space="preserve">${text}</w:t>
            </w:r>`;
          });
          
          documentXml += `</w:p>`;
        });

        // Add images (logos)
        for (const imgData of images) {
          const rId = `rIdImg${imgCounter}`;
          const fileName = `media/image${imgCounter}.png`;
          const base64Data = imgData.split(',')[1];
          
          zip.file(`word/${fileName}`, base64Data, { base64: true });
          relationships.push({ id: rId, target: fileName });

          // Basic image XML (centered)
          documentXml += `<w:p>
            <w:pPr><w:jc w:val="center"/></w:pPr>
            <w:r>
              <w:drawing>
                <wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing">
                  <wp:extent cx="5486400" cy="3200400"/>
                  <wp:docPr id="${imgCounter}" name="Image ${imgCounter}"/>
                  <a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
                    <a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">
                      <pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">
                        <pic:nvPicPr>
                          <pic:cNvPr id="${imgCounter}" name="Picture ${imgCounter}"/>
                          <pic:cNvPicPr/>
                        </pic:nvPicPr>
                        <pic:blipFill>
                          <a:blip r:embed="${rId}"/>
                          <a:stretch><a:fillRect/></a:stretch>
                        </pic:blipFill>
                        <pic:spPr>
                          <a:xfrm><a:off x="0" y="0"/><a:ext cx="5486400" cy="3200400"/></a:xfrm>
                          <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
                        </pic:spPr>
                      </pic:pic>
                    </a:graphicData>
                  </a:graphic>
                </wp:inline>
              </w:drawing>
            </w:r>
          </w:p>`;
          
          imgCounter++;
        }
      }

      documentXml += `<w:sectPr>
        <w:pgSz w:w="12240" w:h="15840"/>
        <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/>
      </w:sectPr></w:body></w:document>`;

      // Build relationship files
      const relsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
        <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
        <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
        </Relationships>`;

      let docRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
        <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">`;
      relationships.forEach(rel => {
        docRelsXml += `<Relationship Id="${rel.id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="${rel.target}"/>`;
      });
      docRelsXml += `</Relationships>`;

      const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
        <Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
          <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
          <Default Extension="xml" ContentType="application/xml"/>
          <Default Extension="png" ContentType="image/png"/>
          <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
        </Types>`;

      // Add files to zip
      zip.file("[Content_Types].xml", contentTypesXml);
      zip.file("_rels/.rels", relsXml);
      zip.file("word/document.xml", documentXml);
      zip.file("word/_rels/document.xml.rels", docRelsXml);

      return await zip.generateAsync({ type: "blob" });
    } catch (error) {
      console.error("Error generating native .docx:", error);
      throw error;
    }
  }

  async pdfToPPTX(file: File, pageIndices?: number[]): Promise<Blob> {
    try {
      console.log('Starting high-accuracy native .pptx generation for:', file.name);
      const JSZip = (await import("jszip")).default;
      const zip = new JSZip();
      
      const pdf = await this.loadPDF(file);
      const indices = pageIndices || Array.from({ length: pdf.numPages }, (_, i) => i + 1);
      const numSlides = indices.length;
      
      // PowerPoint strictly requires all parts to be declared in [Content_Types].xml
      const overrides = [
        `<Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>`,
        `<Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/>`,
        `<Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/>`,
        `<Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>`,
        `<Override PartName="/ppt/viewProps.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.viewProps+xml"/>`,
        `<Override PartName="/ppt/presProps.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presProps+xml"/>`,
        `<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>`,
        `<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>`
      ];

      // Declare every slide part
      for (let i = 1; i <= numSlides; i++) {
        overrides.push(`<Override PartName="/ppt/slides/slide${i}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`);
      }

      const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
        <Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
          <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
          <Default Extension="xml" ContentType="application/xml"/>
          <Default Extension="png" ContentType="image/png"/>
          ${overrides.join('\n          ')}
        </Types>`;

      const globalRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
        <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
          <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>
          <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
          <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
        </Relationships>`;

      const presRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
        <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
          <Relationship Id="rIdMaster1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="slideMasters/slideMaster1.xml"/>
          <Relationship Id="rIdTheme1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="theme/theme1.xml"/>
          ${Array.from({length: numSlides}, (_, i) => `<Relationship Id="rIdSld${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide${i+1}.xml"/>`).join('')}
        </Relationships>`;

      const presXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
        <p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
          <p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rIdMaster1"/></p:sldMasterIdLst>
          <p:sldIdLst>
            ${Array.from({length: numSlides}, (_, i) => `<p:sldId id="${256 + i}" r:id="rIdSld${i+1}"/>`).join('')}
          </p:sldIdLst>
          <p:sldSz cx="9144000" cy="6858000"/>
          <p:notesSz cx="6858000" cy="9144000"/>
        </p:presentation>`;

      // Minimal Slide Master
      const slideMasterXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
        <p:sldMaster xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
          <p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvPr></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr></p:spTree></p:cSld>
          <p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rIdLayout1"/></p:sldLayoutIdLst>
          <p:txStyles><p:titleStyle/><p:bodyStyle/><p:otherStyle/></p:txStyles>
        </p:sldMaster>`;

      const slideMasterRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
        <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
          <Relationship Id="rIdLayout1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>
          <Relationship Id="rIdTheme1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="../theme/theme1.xml"/>
        </Relationships>`;

      // Minimal Slide Layout
      const slideLayoutXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
        <p:sldLayout xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" type="blank">
          <p:cSld name="Blank"><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvPr></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr></p:spTree></p:cSld>
        </p:sldLayout>`;

      const slideLayoutRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
        <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
          <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="../slideMasters/slideMaster1.xml"/>
        </Relationships>`;

      // Minimal Theme
      const themeXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
        <a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Office Theme">
          <a:themeElements>
            <a:clrScheme name="Office"><a:dk1><a:sysClr val="windowText" lastClr="000000"/></a:dk1><a:lt1><a:sysClr val="window" lastClr="FFFFFF"/></a:lt1><a:dk2><a:srgbClr val="44546A"/></a:dk2><a:lt2><a:srgbClr val="E7E6E6"/></a:lt2><a:accent1><a:srgbClr val="4472C4"/></a:accent1><a:accent2><a:srgbClr val="ED7D31"/></a:accent2><a:accent3><a:srgbClr val="A5A5A5"/></a:accent3><a:accent4><a:srgbClr val="FFC000"/></a:accent4><a:accent5><a:srgbClr val="5B9BD5"/></a:accent5><a:accent6><a:srgbClr val="70AD47"/></a:accent6><a:hlink><a:srgbClr val="0563C1"/></a:hlink><a:folHlink><a:srgbClr val="954F72"/></a:folHlink></a:clrScheme>
            <a:fontScheme name="Office"><a:majorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme>
            <a:fmtScheme name="Office"><a:fillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:fillStyleLst><a:lnStyleLst/><a:effectStyleLst/><a:bgFillStyleLst/></a:fmtScheme>
          </a:themeElements>
        </a:theme>`;

      // Standard Office docProps
      const corePropsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
        <cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
          <dc:title>${file.name.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</dc:title>
          <dc:creator>PDFNow</dc:creator>
          <cp:lastModifiedBy>PDFNow</cp:lastModifiedBy>
          <cp:revision>1</cp:revision>
          <dcterms:created xsi:type="dcterms:W3CDTF">${new Date().toISOString()}</dcterms:created>
        </cp:coreProperties>`;

      const appPropsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
        <Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">
          <TotalTime>0</TotalTime>
          <Words>0</Words>
          <Application>PDFNow Powered by Antigravity</Application>
          <PresentationFormat>On-screen Show (4:3)</PresentationFormat>
          <Paragraphs>0</Paragraphs>
          <Slides>${numSlides}</Slides>
          <Notes>0</Notes>
          <HiddenSlides>0</HiddenSlides>
          <MMClips>0</MMClips>
          <ScaleCrop>false</ScaleCrop>
          <HeadingPairs><vt:vector size="2" baseType="variant"><vt:variant><vt:lpstr>Theme</vt:lpstr></vt:variant><vt:variant><vt:i4>1</vt:i4></vt:variant></vt:vector></HeadingPairs>
          <TitlesOfParts><vt:vector size="1" baseType="lpstr"><vt:lpstr>Office Theme</vt:lpstr></vt:vector></TitlesOfParts>
          <LinksUpToDate>false</LinksUpToDate>
          <SharedDoc>false</SharedDoc>
          <HyperlinksChanged>false</HyperlinksChanged>
          <AppVersion>16.0000</AppVersion>
        </Properties>`;

      let imgGlobalCounter = 1;

      for (let i = 0; i < numSlides; i++) {
        const actualPageNum = indices[i];
        const page = await pdf.getPage(actualPageNum);
        const viewport = page.getViewport({ scale: 1 });
        const pageHeight = viewport.height;
        
        const { lines } = await this.extractHighQualityContent(pdf, actualPageNum);
        const images = await this.extractImagesFromPage(pdf, actualPageNum);
        
        let slideXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
          <p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
            <p:cSld>
              <p:spTree>
                <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvPr></p:nvGrpSpPr>
                <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>`;

        let slideRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
          <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
            <Relationship Id="rIdLayout1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>`;

        let objCounter = 2;

        lines.forEach((line: any) => {
          // Precise coordinate transformation (1pt = 12700 EMUs)
          const x = Math.round(line.items[0].x * 12700);
          const y = Math.round((pageHeight - line.y) * 12700);
          const fontSize = Math.round(line.avgFontSize * 100);
          
          const text = line.items.map((it: any) => it.text).join(" ").replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
          // Approximate width in EMUs (width is in points)
          const cx = Math.round(line.width * 13000); 
          const cy = Math.round(line.avgFontSize * 15000); // 1.1x line height
          
          slideXml += `<p:sp>
            <p:nvSpPr><p:cNvPr id="${objCounter++}" name="TextBox ${objCounter}"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvPr></p:nvSpPr>
            <p:spPr>
              <a:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm>
              <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
            </p:spPr>
            <p:txBody>
              <a:bodyPr rtlCol="0" anchor="ctr"/><a:lstStyle/>
              <a:p>
                <a:pPr algn="${line.alignment === 'center' ? 'ctr' : (line.alignment === 'right' ? 'r' : 'l')}"/>
                <a:r>
                  <a:rPr lang="en-US" sz="${fontSize}" b="${line.items.some((it: any) => it.isBold) ? '1' : '0'}"><a:latin typeface="Arial"/></a:rPr>
                  <a:t>${text}</a:t>
                </a:r>
              </a:p>
            </p:txBody>
          </p:sp>`;
        });

        for (const imgData of images) {
          const rId = `rIdImg${imgGlobalCounter}`;
          const fileName = `../media/image${imgGlobalCounter}.png`;
          zip.file(`ppt/media/image${imgGlobalCounter}.png`, imgData.split(',')[1], { base64: true });
          slideRelsXml += `<Relationship Id="${rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="${fileName}"/>`;

          slideXml += `<p:pic>
            <p:nvPicPr><p:cNvPr id="${objCounter++}" name="Picture ${objCounter}"/><p:cNvPicPr/><p:nvPr/></p:nvPr></p:nvPicPr>
            <p:blipFill><a:blip r:embed="${rId}"/><a:stretch><a:fillRect/></a:stretch></p:blipFill>
            <p:spPr>
              <a:xfrm><a:off x="2000000" y="2000000"/><a:ext cx="3000000" cy="2000000"/></a:xfrm>
              <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
            </p:spPr>
          </p:pic>`;
          imgGlobalCounter++;
        }

        slideXml += `</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`;
        slideRelsXml += `</Relationships>`;
        zip.file(`ppt/slides/slide${i + 1}.xml`, slideXml);
        zip.file(`ppt/slides/_rels/slide${i + 1}.xml.rels`, slideRelsXml);
      }

      zip.file("[Content_Types].xml", contentTypesXml);
      zip.file("_rels/.rels", globalRelsXml);
      zip.file("ppt/presentation.xml", presXml);
      zip.file("ppt/_rels/presentation.xml.rels", presRelsXml);
      zip.file("ppt/slideMasters/slideMaster1.xml", slideMasterXml);
      zip.file("ppt/slideMasters/_rels/slideMaster1.xml.rels", slideMasterRelsXml);
      zip.file("ppt/slideLayouts/slideLayout1.xml", slideLayoutXml);
      zip.file("ppt/slideLayouts/_rels/slideLayout1.xml.rels", slideLayoutRelsXml);
      zip.file("ppt/theme/theme1.xml", themeXml);
      zip.file("ppt/viewProps.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:viewProps xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"/>`);
      zip.file("ppt/presProps.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:presProps xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"/>`);
      zip.file("docProps/core.xml", corePropsXml);
      zip.file("docProps/app.xml", appPropsXml);

      return await zip.generateAsync({ type: "blob" });
    } catch (error) {
      console.error("Error generating native .pptx:", error);
      throw error;
    }
  }

  async pdfToExcel(file: File): Promise<Blob> {
    try {
      console.log('Starting PDF to Excel conversion for:', file.name);
      
      // 1. Try direct extraction
      const extraction = await this.extractTextFromPDF(file);
      let text = extraction.text;
      const { isImageBased } = extraction;
      
      if (isImageBased || text.trim().length === 0) {
        const ocrResult = await this.ocrPDF(file);
        text = ocrResult.text;
      }

      const XLSX = await import("xlsx");
      
      // Improved table extraction logic:
      // Split by newline, then split by multiple spaces or tabs which usually indicates columns
      const rows = text.split('\n')
        .filter((line: string) => line.trim().length > 0)
        .map((line: string) => {
          // Identify columns by looking for gaps of 2 or more spaces
          return line.split(/\s{2,}/).map((cell: any) => cell.trim());
        });

      const worksheet = XLSX.utils.aoa_to_sheet(rows);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Extracted Data");
      
      const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
      return new Blob([excelBuffer] as any, { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    } catch (error) {
      console.error("Error converting PDF to Excel:", error);
      throw error;
    }
  }

  async powerpointToPDF(file: File): Promise<Blob> {
    try {
      console.log('Starting real PPTX to PDF conversion for:', file.name);
      
      const JSZip = (await import("jszip")).default;
      const { default: jsPDF } = await import("jspdf");
      
      const zip = await JSZip.loadAsync(file);
      const parser = new DOMParser();

      // 1. Get slide size and count
      const presentationXml = await zip.file('ppt/presentation.xml')?.async('string');
      let slideSize = { cx: 9144000, cy: 6858000 }; // Default 4:3
      if (presentationXml) {
        const presDoc = parser.parseFromString(presentationXml, 'application/xml');
        const sldSz = presDoc.getElementsByTagName('p:sldSz')[0];
        if (sldSz) {
          slideSize = {
            cx: parseInt(sldSz.getAttribute('cx') || '9144000'),
            cy: parseInt(sldSz.getAttribute('cy') || '6858000')
          };
        }
      }

      // Scaling: PPTX EMU to mm
      const emuToMm = 25.4 / 914400;
      const slideWidthMm = slideSize.cx * emuToMm;
      const slideHeightMm = slideSize.cy * emuToMm;

      const pdf = new jsPDF({
        orientation: slideWidthMm > slideHeightMm ? "landscape" : "portrait",
        unit: "mm",
        format: [slideWidthMm, slideHeightMm],
        compress: true,
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      const slideFiles = Object.keys(zip.files)
        .filter(name => name.startsWith('ppt/slides/slide') && name.endsWith('.xml'))
        .sort((a, b) => {
          const numA = parseInt(a.match(/slide(\d+)\.xml/)?.[1] || '0');
          const numB = parseInt(b.match(/slide(\d+)\.xml/)?.[1] || '0');
          return numA - numB;
        });

      if (slideFiles.length === 0) {
        throw new Error('No slides found in the PowerPoint presentation.');
      }

      console.log(`Found ${slideFiles.length} slides to convert. Size: ${slideWidthMm}x${slideHeightMm}mm`);

      // 2. Process each slide
      const mediaCache = new Map<string, { data: string, ext: string }>();
      const relsCache = new Map<string, Document>();

      for (let i = 0; i < slideFiles.length; i++) {
        if (i > 0) pdf.addPage([slideWidthMm, slideHeightMm], slideWidthMm > slideHeightMm ? 'l' : 'p');
        
        const slidePath = slideFiles[i];
        const slideXml = await zip.file(slidePath)?.async('string');
        
        if (!slideXml) continue;

        const xmlDoc = parser.parseFromString(slideXml, 'application/xml');
        const slideNum = parseInt(slidePath.match(/slide(\d+)\.xml/)?.[1] || '1');

        // Helper to get image data from relationship ID
        const getImageById = async (relId: string, currentSlideNum: number) => {
          const relsPath = `ppt/slides/_rels/slide${currentSlideNum}.xml.rels`;
          
          let relsDoc = relsCache.get(relsPath);
          if (!relsDoc) {
            const relsXml = await zip.file(relsPath)?.async('string');
            if (!relsXml) return null;
            relsDoc = parser.parseFromString(relsXml, 'application/xml');
            relsCache.set(relsPath, relsDoc);
          }
          
          const rels = relsDoc.getElementsByTagName('Relationship');
          for (let r = 0; r < rels.length; r++) {
            if (rels[r].getAttribute('Id') === relId) {
              const target = rels[r].getAttribute('Target');
              if (target) {
                // Targets are usually relative to the slide (e.g. ../media/image1.png)
                const mediaPath = target.replace('..', 'ppt');
                
                // Check cache first
                const cached = mediaCache.get(mediaPath);
                if (cached) return cached;

                const mediaFile = zip.file(mediaPath);
                if (mediaFile) {
                  const base64 = await mediaFile.async('base64');
                  const ext = target.split('.').pop()?.toLowerCase() || 'jpeg';
                  const imageData = { 
                    data: `data:image/${ext === 'png' ? 'png' : 'jpeg'};base64,${base64}`, 
                    ext: ext === 'png' ? 'png' : 'jpeg' 
                  };
                  mediaCache.set(mediaPath, imageData);
                  return imageData;
                }
              }
            }
          }
          return null;
        };

        // Handle Images (pic)
        const pics = xmlDoc.getElementsByTagName('p:pic');
        for (let j = 0; j < pics.length; j++) {
          const pic = pics[j];
          const blip = pic.getElementsByTagName('a:blip')[0];
          const relId = blip?.getAttribute('r:embed');
          
          if (relId) {
            const imageData = await getImageById(relId, slideNum);
            const off = pic.getElementsByTagName('a:off')[0];
            const ext = pic.getElementsByTagName('a:ext')[0];
            
            if (imageData && off && ext) {
              const x = parseInt(off.getAttribute('x') || '0') * emuToMm;
              const y = parseInt(off.getAttribute('y') || '0') * emuToMm;
              const w = parseInt(ext.getAttribute('cx') || '0') * emuToMm;
              const h = parseInt(ext.getAttribute('cy') || '0') * emuToMm;
              
              try {
                // Adding compression: 'FAST' and using imageData.ext for format
                pdf.addImage(
                  imageData.data, 
                  imageData.ext === 'png' ? 'PNG' : 'JPEG', 
                  x, y, w, h, 
                  undefined, 
                  'FAST'
                );
              } catch (e) {
                console.warn('Failed to add image to PDF:', e);
              }
            }
          }
        }

        // Handle Graphic Frames (tables, etc.)
        const graphicFrames = xmlDoc.getElementsByTagName('p:graphicFrame');
        for (let j = 0; j < graphicFrames.length; j++) {
          const frame = graphicFrames[j];
          const off = frame.getElementsByTagName('a:off')[0];
          const ext = frame.getElementsByTagName('a:ext')[0];
          if (off && ext) {
            const x = parseInt(off.getAttribute('x') || '0') * emuToMm;
            const y = parseInt(off.getAttribute('y') || '0') * emuToMm;
            const textNodes = frame.getElementsByTagName('a:t');
            let frameText = '';
            for (let t = 0; t < textNodes.length; t++) {
              frameText += (textNodes[t].textContent || '') + ' ';
            }
            if (frameText.trim()) {
              pdf.setFontSize(10);
              pdf.setTextColor(50, 50, 50);
              const lines = pdf.splitTextToSize(frameText, (parseInt(ext.getAttribute('cx') || '0') * emuToMm) || 50);
              pdf.text(lines, x, y + 5);
            }
          }
        }

        // Find all shape objects (sp)
        const shapes = xmlDoc.getElementsByTagName('p:sp');
        for (let j = 0; j < shapes.length; j++) {
          const shape = shapes[j];
          
          // Get position and size
          const off = shape.getElementsByTagName('a:off')[0];
          const ext = shape.getElementsByTagName('a:ext')[0];
          
          if (off && ext) {
            const x = parseInt(off.getAttribute('x') || '0') * emuToMm;
            const y = parseInt(off.getAttribute('y') || '0') * emuToMm;
            const w = parseInt(ext.getAttribute('cx') || '0') * emuToMm;
            const h = parseInt(ext.getAttribute('cy') || '0') * emuToMm;

            // Draw shape background if it has a fill (Non-recursive check in p:spPr)
            const spPr = shape.getElementsByTagName('p:spPr')[0];
            if (spPr) {
              let solidFill: Element | null = null;
              // Only consider solidFill if it's a direct child of spPr (prevents picking up line color)
              for (let ci = 0; ci < spPr.childNodes.length; ci++) {
                const node = spPr.childNodes[ci] as Element;
                if (node.nodeType === 1 && node.localName === 'solidFill') {
                  solidFill = node;
                  break;
                }
              }

              if (solidFill) {
                const srgb = solidFill.getElementsByTagName('a:srgbClr')[0]?.getAttribute('val');
                if (srgb) {
                  const r = parseInt(srgb.substring(0, 2), 16);
                  const g = parseInt(srgb.substring(2, 4), 16);
                  const b = parseInt(srgb.substring(4, 6), 16);
                  pdf.setFillColor(r, g, b);
                  pdf.rect(x, y, w, h, 'F');
                }
              }
            }
            
            // Extract text paragraphs
            const paragraphs = shape.getElementsByTagName('a:p');
            let currentY = y + 5; 
            
            for (let p = 0; p < paragraphs.length; p++) {
              const para = paragraphs[p];
              
              // Get paragraph properties (alignment)
              const pPr = para.getElementsByTagName('a:pPr')[0];
              const algn = pPr?.getAttribute('algn') || 'l';
              const alignMap: { [key: string]: 'left' | 'center' | 'right' | 'justify' } = {
                'l': 'left',
                'ctr': 'center',
                'r': 'right',
                'just': 'justify'
              };
              
              const textRuns = para.getElementsByTagName('a:r');
              if (textRuns.length === 0) {
                if (para.getElementsByTagName('a:br').length > 0) currentY += 6;
                continue;
              }

              for (let r = 0; r < textRuns.length; r++) {
                const run = textRuns[r];
                const text = run.getElementsByTagName('a:t')[0]?.textContent || '';
                if (!text.trim() && text !== ' ') continue;

                const rPr = run.getElementsByTagName('a:rPr')[0];
                const sz = rPr?.getAttribute('sz');
                const fontSize = sz ? Math.max(6, parseInt(sz) / 100) : 12;
                const isBold = rPr?.getAttribute('b') === '1';
                const isItalic = rPr?.getAttribute('i') === '1';
                
                const runFill = run.getElementsByTagName('a:solidFill')[0];
                const runSrgb = runFill?.getElementsByTagName('a:srgbClr')[0]?.getAttribute('val');
                if (runSrgb) {
                  const cr = parseInt(runSrgb.substring(0, 2), 16);
                  const cg = parseInt(runSrgb.substring(2, 4), 16);
                  const cb = parseInt(runSrgb.substring(4, 6), 16);
                  pdf.setTextColor(cr, cg, cb);
                } else {
                  pdf.setTextColor(0, 0, 0);
                }

                pdf.setFontSize(fontSize);
                pdf.setFont('helvetica', isBold ? (isItalic ? 'bolditalic' : 'bold') : (isItalic ? 'italic' : 'normal'));
                
                const lines = pdf.splitTextToSize(text, Math.max(w - 4, 10));
                
                let textX = x + 2;
                if (alignMap[algn] === 'center') textX = x + (w / 2);
                else if (alignMap[algn] === 'right') textX = x + w - 2;

                pdf.text(lines, textX, currentY + (fontSize * 0.35), {
                  align: alignMap[algn] || 'left',
                  maxWidth: w - 4
                });

                currentY += (lines.length * fontSize * 0.5); // Increased spacing
                
                if (currentY > y + h + 15) break;
              }
            }
          }
        }
      }

      const pdfBlob = pdf.output("blob");
      console.log('Real PPTX conversion complete with images, size:', pdfBlob.size, 'bytes');
      return pdfBlob;
      
    } catch (error) {
      console.error("Error converting PowerPoint to PDF:", error);
      if (error instanceof Error && error.message.includes('zip')) {
        throw new Error('Failed to read PowerPoint file structure. It might be corrupted or in an old format (.ppt). Only .pptx is supported for high-quality conversion.');
      }
      throw error;
    }
  }
}

export default PDFProcessor;
