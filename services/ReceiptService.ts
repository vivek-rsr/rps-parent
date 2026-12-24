// services/ReceiptService.ts
// Creates a fee receipt: an on-screen preview (HTML) and a PDF that can be
// shared, saved or printed.

import { CONTACT } from "@/constants/contact";
import { CONFIG } from "@/utils/config";
import {
  buildReceiptHtml,
  type ReceiptOrder,
  type ReceiptSchool,
} from "@/utils/receipt-html";
import * as FileSystem from "expo-file-system/legacy";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

export function getReceiptSchool(): ReceiptSchool {
  return {
    phone: CONTACT.phoneDisplay,
    email: CONTACT.email,
    logoUrl: CONFIG.RECEIPT_LOGO_URL,
    verifyUrl: CONFIG.RECEIPT_VERIFY_URL,
    qrServiceUrl: CONFIG.QR_SERVICE_URL,
  };
}

// The receipt exactly as the PDF will contain it. The preview screen shows
// this HTML, since a phone cannot show a PDF file inside the app without a
// native PDF library.
export function renderReceiptHtml(order: ReceiptOrder): string {
  return buildReceiptHtml(order, getReceiptSchool());
}

// The share sheet refuses the file that printToFileAsync creates ("Not allowed
// to read file under given URL"), and the app cannot copy it either. So the
// PDF is asked for as base64 text and written into the app's own cache folder,
// which the share sheet is always allowed to read. It also gets a proper name.
async function createPdfFile(
  order: ReceiptOrder,
  school: ReceiptSchool
): Promise<string> {
  const { base64 } = await Print.printToFileAsync({
    html: buildReceiptHtml(order, school),
    base64: true,
  });
  if (!base64) throw new Error("The PDF could not be created");

  const safeId = order.orderId.replace(/[^\w.-]/g, "_");
  const target = `${FileSystem.cacheDirectory ?? ""}Receipt_${safeId}.pdf`;

  await FileSystem.writeAsStringAsync(target, base64, {
    encoding: FileSystem.EncodingType.Base64,
  });
  return target;
}

export async function shareReceipt(order: ReceiptOrder): Promise<void> {
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error("Sharing is not available on this device");
  }

  const school = getReceiptSchool();

  try {
    let fileUri: string;
    try {
      fileUri = await createPdfFile(order, school);
    } catch (error) {
      // The logo and QR code are loaded from the internet. If they cannot
      // load, make the receipt without them instead of failing.
      if (__DEV__) {
        console.warn("Receipt with images failed, retrying without them:", error);
      }
      fileUri = await createPdfFile(order, {
        ...school,
        logoUrl: undefined,
        qrServiceUrl: "",
      });
    }

    await Sharing.shareAsync(fileUri, {
      mimeType: "application/pdf",
      dialogTitle: `Receipt ${order.orderId}`,
      UTI: "com.adobe.pdf",
    });
  } catch (error) {
    // Last resort: the system print dialog, which can also "Save as PDF".
    if (__DEV__) {
      console.warn("Sharing the receipt failed, opening the print dialog:", error);
    }
    await Print.printAsync({ html: buildReceiptHtml(order, school) });
  }
}

// The system print dialog (print, or "Save as PDF").
export async function printReceipt(order: ReceiptOrder): Promise<void> {
  await Print.printAsync({ html: renderReceiptHtml(order) });
}