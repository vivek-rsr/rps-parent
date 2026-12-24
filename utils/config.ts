// utils/config.ts
// Central place for URLs and tunables. Nothing else in the app should
// hard-code a URL or a timeout.

export const CONFIG = {
  DEV_API_URL: "http://54.226.68.141:8080/api/student",
  API_BASE_URL: "https://myrungta.com:8080/api/student",
  MAINTENANCE_MODE: "https://myrungta.com/maintenance_mode.php",
  TERMS_AND_CONDITIONS: "https://myrungta.com/terms_n_services.html",
  STUDENT_PHOTO_BASE_URL: "https://myrungta.com/erp/StudentPanel/stud_photos/",
  DEV_ALWAYS_SHOW_WELCOME: false, // If true, the welcome walkthrough is always shown in dev builds.,
  PRIVACY_POLICY_URL: "",
  USE_DUMMY_HOMEWORK: true,
  HOMEWORK_CARD_PREVIEWS: true,
  RECEIPT_LOGO_URL: "https://myrungta.com/erp/StudentPanel/img/1.jpg",
  RECEIPT_VERIFY_URL:
    "https://myrungta.com/erp/StudentPanel/payment_atom/reciept.php?ORDERID=",
  QR_SERVICE_URL: "https://quickchart.io/qr?text=",
  FEES_SAMPLE_WHEN_EMPTY: true,
  MCQ_MAX_SWITCHES: 2,
  HOMEWORK_FILES_BASE_URL: "",


  REQUEST_TIMEOUT_MS: 20000,
} as const;