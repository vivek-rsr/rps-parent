
import { createDummyHomeworkRows } from "@/data/dummy-homework";
import type { Homework } from "@/types/homework";
import { CONFIG } from "@/utils/config";
import { normalizeHomework } from "@/utils/homework-mapper";
import ApiService from "@/services/ApiService";

export const HOMEWORK_IS_SAMPLE: boolean = CONFIG.USE_DUMMY_HOMEWORK;

const wait = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

export async function getHomework(): Promise<Homework[]> {
  // Dummy data
  // if (CONFIG.USE_DUMMY_HOMEWORK) {
  //   await wait(400);

  //   return createDummyHomeworkRows(new Date())
  //     .map(normalizeHomework)
  //     .filter((item): item is Homework => item !== null);
  // }

  // Real API
  const response = await ApiService.makeRequest<any>(
    "/homework/student",
    "GET",
    null,
    true
  );

  if (!response.status) {
    throw new Error(response.message || "Failed to fetch homework.");
  }

  // Backend response: { academic, homework: [...] }
  const homeworkRows = response.data?.homework;

  if (!Array.isArray(homeworkRows)) {
    throw new Error("Invalid homework response from server.");
  }

  return homeworkRows
    .map(normalizeHomework)
    .filter((item): item is Homework => item !== null);
}

export async function getHomeworkById(
  id: number
): Promise<Homework | null> {
  if (CONFIG.USE_DUMMY_HOMEWORK) {
    const all = await getHomework();
    return all.find((item) => item.id === id) ?? null;
  }

  const response = await ApiService.makeRequest<any>(
    `/homework/student/${id}`,
    "GET",
    null,
    true
  );

  if (!response.status) {
    throw new Error(response.message || "Failed to fetch homework details.");
  }

  const homeworkRow = response.data;

  if (!homeworkRow) {
    return null;
  }

  return normalizeHomework(homeworkRow);
}
