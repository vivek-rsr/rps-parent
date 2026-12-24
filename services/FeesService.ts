import ApiService from "@/services/ApiService";
import type { FeeOverview } from "@/types/fees";
import { hasNoFeeData, normalizeFees } from "@/utils/fees";

// "No fee structure found for this student" comes back as a 404.
function isNotFound(error: unknown): boolean {
  return (error as { status?: number } | null)?.status === 404;
}

// null means the school has not set up fees for this student yet.
export async function getFees(): Promise<FeeOverview | null> {
  try {
    const [base, monthly] = await Promise.all([
      ApiService.getRpsBaseFees(),
      ApiService.getRpsMonthlyFees(),
    ]);
    if (!base.status || !monthly.status) return null;

    const overview = normalizeFees(base.data, monthly.data);
    return hasNoFeeData(overview) ? null : overview;
  } catch (error) {
    if (isNotFound(error)) return null;
    throw error;
  }
}