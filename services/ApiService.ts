import type {
  AttendanceData,
  SubjectsData,
  TimetableDayData,
} from "@/types/academics";
// import type { AuthTokens, LinkedChildren, VerifyOtpData } from "@/types/auth";
import type { NotificationsPage } from "@/types/notification";
import type { ApiResponse, HttpMethod } from "@/types/api";
import { CONFIG } from "@/utils/config";
import {
  ApiError,
  isSessionExpired,
  NetworkError,
  SessionExpiredError,
} from "@/utils/errors";
import { STORAGE_KEYS, storage } from "@/utils/storage";
import type { DashboardData } from "@/types/dashboard";
import type { StudentProfileData } from "@/types/profile";
import type {
  NotesData,
  QuestionBankData,
  SubjectQuestionsData,
} from "@/types/study";
import type { RpsBaseResponse, RpsMonthlyResponse } from "@/types/fees";
import type { LinkedChildren, VerifyOtpData } from "@/types/auth";
import type { SessionTokens } from "@/utils/auth-tokens";
import type {
  Leave,
  LeaveBalance,
  LeaveStatus,
  LocalResponse,
} from "@/types/leave";

// const BASE_URL = CONFIG.API_BASE_URL;
const BASE_URL = CONFIG.DEV_API_URL;



function log(...args: unknown[]) {
  if (__DEV__) console.log(...args);
}

// Copy of a body for logging with token / OTP fields masked.
function redact(value: any): any {
  if (Array.isArray(value)) return value.map(redact);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) =>
        /token|otp/i.test(k) && v != null ? [k, "[hidden]"] : [k, redact(v)]
      )
    );
  }
  return value;
}


// One-line JSON for the logs (secrets masked), long bodies cut short.
function preview(value: unknown): string {
  try {
    const text = JSON.stringify(redact(value));
    return text.length > 3000 ? `${text.slice(0, 3000)}…(truncated)` : text;
  } catch {
    return "[unserializable]";
  }
}


type SessionExpiredHandler = () => void;

interface RawResult {
  response: Response;
  data: any;
}

class ApiService {
  private static refreshPromise: Promise<string> | null = null;
  private static sessionExpiredHandler: SessionExpiredHandler | null = null;

  // ── Session-expired hook ────────────────────────────────────────────────
  // The root layout registers a handler that sends the parent back to the
  // login screen. The service itself never touches navigation.

  static onSessionExpired(handler: SessionExpiredHandler): () => void {
    this.sessionExpiredHandler = handler;
    return () => {
      if (this.sessionExpiredHandler === handler) {
        this.sessionExpiredHandler = null;
      }
    };
  }

  // ── Token management ────────────────────────────────────────────────────

  static async getAccessToken() {
    return storage.get(STORAGE_KEYS.accessToken);
  }

  static async getRefreshToken() {
    return storage.get(STORAGE_KEYS.refreshToken);
  }

  static async setAccessToken(accessToken: string) {
    await storage.set(STORAGE_KEYS.accessToken, accessToken);
  }

  static async setAuthTokens(accessToken: string, refreshToken: string) {
    // Never hand undefined to storage: say what is actually wrong instead.
    if (!accessToken || !refreshToken) {
      throw new Error("The server did not return a login token. Please try again.");
    }
    await storage.setMany([
      [STORAGE_KEYS.accessToken, accessToken],
      [STORAGE_KEYS.refreshToken, refreshToken],
    ]);
  }

  // Saves whatever tokens a login response contained. Without a refresh token
  // the session simply cannot be renewed, so only the access token is kept.
  static async setSessionTokens({ accessToken, refreshToken }: SessionTokens) {
    if (refreshToken) {
      await this.setAuthTokens(accessToken, refreshToken);
    } else {
      await storage.set(STORAGE_KEYS.accessToken, accessToken);
      await storage.remove(STORAGE_KEYS.refreshToken);
    }
  }

  static async clearAuthTokens() {
    await storage.removeMany([
      STORAGE_KEYS.accessToken,
      STORAGE_KEYS.refreshToken,
      STORAGE_KEYS.user,
      STORAGE_KEYS.selectedStudentId,
      STORAGE_KEYS.mcqDrafts,
    ]);
  }

  static async isAuthenticated(): Promise<boolean> {
    return (await this.getAccessToken()) !== null;
  }

  // Clears local auth and tells the app to go back to login.
  static async endSession() {
    await this.clearAuthTokens();
    this.sessionExpiredHandler?.();
  }

  // ── Refresh ─────────────────────────────────────────────────────────────
  // Many requests can hit a 401 at the same moment; they all share one
  // refresh call instead of each starting their own.

  static getNewAccessToken(): Promise<string> {
    if (!this.refreshPromise) {
      this.refreshPromise = this.refreshAccessToken().finally(() => {
        this.refreshPromise = null;
      });
    }
    return this.refreshPromise;
  }

  private static async refreshAccessToken(): Promise<string> {
    const refreshToken = await this.getRefreshToken();
    if (!refreshToken) throw new SessionExpiredError("No refresh token");

    const { response, data } = await this.fetchJson(`${BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });

    // Only 401/403 mean the refresh token itself was rejected.
    if (response.status === 401 || response.status === 403) {
      throw new SessionExpiredError(data?.message || "Refresh failed");
    }

    if (!response.ok || !data?.data?.access_token) {
      throw new ApiError(data?.message || "Refresh failed", response.status);
    }

    await this.setAccessToken(data.data.access_token);
    if (data.data.refresh_token) {
      await storage.set(STORAGE_KEYS.refreshToken, data.data.refresh_token);
    }
    return data.data.access_token;
  }

  // ── Low-level fetch ─────────────────────────────────────────────────────
  // Adds a timeout, converts connection failures into NetworkError, and
  // tolerates non-JSON bodies (e.g. a proxy error page).

  private static async fetchJson(url: string, init: RequestInit): Promise<RawResult> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), CONFIG.REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(url, { ...init, signal: controller.signal });
      const data = await response.json().catch(() => null);
      return { response, data };
    } catch (error: any) {
      if (error?.name === "AbortError") {
        throw new NetworkError("The request timed out. Please try again.");
      }
      throw new NetworkError();
    } finally {
      clearTimeout(timer);
    }
  }

  private static async send(
    endpoint: string,
    method: HttpMethod,
    body: Record<string, any> | null,
    requiresAuth: boolean,
    tokenOverride?: string
  ): Promise<RawResult> {
    const headers: Record<string, string> = {};
    const hasBody = body != null && (method === "POST" || method === "PUT");

    if (hasBody) headers["Content-Type"] = "application/json";

    if (requiresAuth) {
      const token = tokenOverride ?? (await this.getAccessToken());
      if (token) headers["Authorization"] = `Bearer ${token}`;
    }

    log(`→ ${method} ${endpoint}`, body ? preview(body) : "");

    const result = await this.fetchJson(`${BASE_URL}${endpoint}`, {
      method,
      headers,
      body: hasBody ? JSON.stringify(body) : undefined,
    });

    log(`← ${result.response.status} ${endpoint}`, preview(result.data));
    return result;
  }

  private static unwrap<T>({ response, data }: RawResult): ApiResponse<T> {
    if (!response.ok) {
      throw new ApiError(
        data?.message || `Request failed (${response.status})`,
        response.status
      );
    }
    return data ?? { status: "success", data: null as T };
  }

  // ── Core request ────────────────────────────────────────────────────────

  static async makeRequest<T = any>(
    endpoint: string,
    method: HttpMethod = "GET",
    body: Record<string, any> | null = null,
    requiresAuth = false
  ): Promise<ApiResponse<T>> {
    const first = await this.send(endpoint, method, body, requiresAuth);

    if (first.response.status !== 401 || !requiresAuth) {
      return this.unwrap<T>(first);
    }

    // 401 on an authenticated call: refresh the token once and retry.
    let newToken: string;
    try {
      newToken = await this.getNewAccessToken();
    } catch (refreshError) {
      // Log out only if the session itself was rejected. A network drop,
      // 429 or 5xx during refresh leaves the tokens alone.
      if (isSessionExpired(refreshError)) {
        await this.endSession();
      }
      throw refreshError;
    }

    const retry = await this.send(endpoint, method, body, true, newToken);

    // Still unauthorized with a brand-new token: the session is gone.
    if (retry.response.status === 401) {
      await this.endSession();
      throw new SessionExpiredError();
    }

    return this.unwrap<T>(retry);
  }


  // A request made with an explicit token (the temp token during child
  // selection). No refresh or retry: the token is short-lived by design.
  static async requestWithToken<T = any>(
    endpoint: string,
    method: HttpMethod,
    body: Record<string, any> | null,
    token: string
  ): Promise<ApiResponse<T>> {
    const result = await this.send(endpoint, method, body, true, token);
    return this.unwrap<T>(result);
  }

  // The backend can answer 200 with status: false, so treat that as a failure.
  private static requireSuccess<T>(
    response: ApiResponse<T>,
    fallbackMessage: string
  ): ApiResponse<T> {
    if (!response.status) {
      throw new ApiError(response.message || fallbackMessage);
    }
    return response;
  }

  // ── Auth ────────────────────────────────────────────────────────────────

  static async sendOTP(mobile: string): Promise<void> {
    const response = await this.makeRequest("/auth/send-otp", "POST", {
      mobile_no: mobile,
    });
    this.requireSuccess(response, "Could not send OTP. Please try again.");
  }

  static async verifyOTP(mobile: string, otp: string): Promise<VerifyOtpData> {
    const response = await this.makeRequest<VerifyOtpData>(
      "/auth/verify-otp",
      "POST",
      { mobile_no: mobile, otp }
    );
    return this.requireSuccess(response, "Verification failed").data;
  }

  // Returns the raw response data: the screen pulls the tokens out of it with
  // extractTokens(), because the server's field names vary.
  static async selectStudent(
    studentId: string | number,
    tempToken: string
  ): Promise<unknown> {
    const response = await this.requestWithToken<unknown>(
      "/auth/select-student",
      "POST",
      { student_id: studentId },
      tempToken
    );
    return this.requireSuccess(response, "Could not select this child").data;
  }

  // Revokes the refresh token on the server, then clears local auth whether
  // or not that call succeeded. The caller handles navigation.
  static async logout(): Promise<void> {
    try {
      const refreshToken = await this.getRefreshToken();
      await this.makeRequest(
        "/auth/logout",
        "POST",
        refreshToken ? { refresh_token: refreshToken } : null,
        true
      );
    } catch {
      // ignore: we still log out locally
    } finally {
      await this.clearAuthTokens();
    }
  }


  // ── Welcome walkthrough ─────────────────────────────────────────────────
  // The server remembers, per mobile number, whether the parent has already
  // seen the walkthrough. Neither call may ever block or break login.

  static async shouldShowWelcome(mobile: string): Promise<boolean> {
    try {
      const response = await this.makeRequest<{ shouldShowWelcome?: boolean }>(
        "/auth/should-show-welcome",
        "POST",
        { mobile }
      );
      return response.status ? response.data?.shouldShowWelcome === true : false;
    } catch {
      return false;
    }
  }

  static async markWelcomeSeen(mobile: string): Promise<void> {
    try {
      await this.makeRequest("/auth/mark-welcome-seen", "POST", { mobile });
    } catch {
      // ignore: the parent will just see the walkthrough once more
    }
  }


  // ── Session check (used at app start) ───────────────────────────────────
  //  "valid"   - the stored session is good: go Home
  //  "invalid" - the server rejected it (tokens are cleared): go to Login
  //  "unknown" - could not tell (offline, server error): keep the session
  //              so a parent with a bad connection is not logged out.

  static async checkSession(): Promise<"valid" | "invalid" | "unknown"> {
    if (!(await this.getAccessToken())) return "invalid";

    try {
      const response = await this.makeRequest(
        "/auth/validate-token",
        "POST",
        null,
        true
      );

      // The old backend sent { valid: true } at the top level; accept it
      // there or inside data. A 2xx without an explicit "false" is valid.
      const body = response as ApiResponse & { valid?: boolean };
      const valid =
        body.valid ?? (body.data as { valid?: boolean } | null)?.valid;

      if (valid === false) {
        await this.clearAuthTokens();
        return "invalid";
      }
      return "valid";
    } catch (error) {
      return isSessionExpired(error) ? "invalid" : "unknown";
    }
  }


  // ── Dashboard ───────────────────────────────────────────────────────────

  static getDashboard() {
    return this.makeRequest<DashboardData>("/dashboard", "GET", null, true);
  }

  static getUnreadCount() {
    return this.makeRequest<{ unread_count: number }>(
      "/notification/unread-count",
      "GET",
      null,
      true
    );
  }



  // ── Profile ─────────────────────────────────────────────────────────────

  static getStudentProfile() {
    return this.makeRequest<StudentProfileData>(
      "/student/profile",
      "GET",
      null,
      true
    );
  }


  // ── Notifications ───────────────────────────────────────────────────────

  static getNotifications(
    params: { limit?: number; lastId?: number | null } = {}
  ) {
    const parts: string[] = [];
    if (params.limit) parts.push(`limit=${params.limit}`);
    if (params.lastId) parts.push(`lastId=${params.lastId}`);
    const query = parts.length > 0 ? `?${parts.join("&")}` : "";

    return this.makeRequest<NotificationsPage>(
      `/notification${query}`,
      "GET",
      null,
      true
    );
  }

  static markNotificationRead(id: number) {
    return this.makeRequest(
      `/notification/mark-notification-read/${id}`,
      "PUT",
      null,
      true
    );
  }

  static markAllNotificationsRead() {
    return this.makeRequest(
      "/notification/mark-all-notification-read",
      "POST",
      null,
      true
    );
  }

  // ── Children linked to this mobile number ───────────────────────────────

  static getLinkedChildren() {
    return this.makeRequest<LinkedChildren>(
      "/auth/get-students-current-mobile",
      "GET",
      null,
      true
    );
  }

  // ── Academics ───────────────────────────────────────────────────────────

  static getSubjects() {
    return this.makeRequest<SubjectsData>("/dashboard/subjects", "GET", null, true);
  }

  static getAttendanceData() {
    return this.makeRequest<AttendanceData>("/attendance/data", "GET", null, true);
  }

  // `date` is "YYYY-MM-DD".
  static getTimetableByDate(date: string) {
    return this.makeRequest<TimetableDayData>(
      `/timetable/date/${date}`,
      "GET",
      null,
      true
    );
  }


  // ── Study material ──────────────────────────────────────────────────────

  static getNotes() {
    return this.makeRequest<NotesData>("/notes", "GET", null, true);
  }

  static getQuestionBank() {
    return this.makeRequest<QuestionBankData>("/question-bank", "GET", null, true);
  }

  static getQuestionsBySubject(subjectId: string | number) {
    return this.makeRequest<SubjectQuestionsData>(
      `/question-bank/subject/${subjectId}`,
      "GET",
      null,
      true
    );
  }

  // ── Fees (school) ───────────────────────────────────────────────────────

  static getRpsBaseFees() {
    return this.makeRequest<RpsBaseResponse>("/fees/rps/base", "GET", null, true);
  }

  static getRpsMonthlyFees() {
    return this.makeRequest<RpsMonthlyResponse>("/fees/rps/monthly", "GET", null, true);
  }


  // ── MCQ Examination ───────────────────────────────────────────────

  // Get today's and upcoming MCQ tests for the logged-in student.
  static async getMcqTests() {
    return this.makeRequest(
      '/question-bank/mcq-tests',
      'GET',
      null,
      true
    );
  }

  // Start an MCQ test and fetch its shuffled questions.
  // The backend returns questions without correct answers.
  static async getMcqTest(testId: string | number) {
    return this.makeRequest(
      `/question-bank/mcq-tests/${encodeURIComponent(String(testId))}`,
      'GET',
      null,
      true
    );
  }

  // Submit answers for an MCQ test.
  // Answer must be an option number from 1 to 4.
  static async submitMcqTest(
    testId: string | number,
    answers: {
      question_id: number;
      answer: number;
    }[]
  ) {
    return this.makeRequest(
      `/question-bank/mcq-tests/${encodeURIComponent(String(testId))}/submit`,
      'POST',
      { answers },
      true
    );
  }

  // Get the submitted test result.
  static async getMcqTestResult(testId: string | number) {
    return this.makeRequest(
      `/question-bank/mcq-tests/${encodeURIComponent(String(testId))}/result`,
      'GET',
      null,
      true
    );
  }


  // Short-lived signed URL that logs the student into the events portal.
  static async getEventHandoffUrl(): Promise<ApiResponse<{ url: string; expires_in: number }>> {
    return this.makeRequest("/event/handoff-url", "GET", null, true);
  }



  // ==========================================
  // FEEDBACK
  // ==========================================

  // FEEDBACK
  static getFeedbacks() {
    return this.makeRequest<any>("/feedbacks", "GET", null, true);
  }

  static createFeedback(
    category: string,
    description: string,
    subcategory?: string
  ) {
    return this.makeRequest<any>(
      "/feedbacks",
      "POST",
      {
        category,
        description: description.trim(),
        subcategory: subcategory || null,
      },
      true
    );
  }

  static deleteFeedback(id: number) {
    return this.makeRequest<any>(
      `/feedbacks/${id}`,
      "DELETE",
      null,
      true
    );
  }




  // ===============================
  // LEAVE MANAGEMENT
  // ===============================

  // Apply for leave
  static applyLeave(
    startDate: string,
    endDate: string,
    reason: string
  ) {
    return this.makeRequest<LocalResponse<{ leave: Leave }>>(
      "/leave",
      "POST",
      {
        startDate,
        endDate,
        reason: reason.trim(),
      },
      true
    );
  }

  // Get all leave applications
  static getLeaves(status?: LeaveStatus) {
    const endpoint = status
      ? `/leave?status=${encodeURIComponent(status)}`
      : "/leave";

    return this.makeRequest<LocalResponse<{ leaves: Leave[] }>>(
      endpoint,
      "GET",
      null,
      true
    );
  }

  // Get leave balance
  static getLeaveBalance(year?: number) {
    const endpoint = year
      ? `/leave/balance?year=${year}`
      : "/leave/balance";

    return this.makeRequest<LocalResponse<LeaveBalance>>(
      endpoint,
      "GET",
      null,
      true
    );
  }

  // Get leave details by ID
  static getLeaveById(id: number) {
    return this.makeRequest<LocalResponse<{ leave: Leave }>>(
      `/leave/${id}`,
      "GET",
      null,
      true
    );
  }

  // Cancel pending leave application
  static cancelLeave(id: number) {
    return this.makeRequest<LocalResponse<{ leave: Leave }>>(
      `/leave/${id}/cancel`,
      "PATCH",
      {},
      true
    );
  }


}



export default ApiService;