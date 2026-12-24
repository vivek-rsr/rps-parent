// types/profile.ts
// Fields of GET /student/profile that the parent app uses. Every field can
// be missing, so screens must handle empty values.

export interface StudentProfileData {
  stud_name?: string | null;
  stud_mobile?: string | null;
  stud_dob?: string | null;
  stud_gender?: string | number | null;
  admission_date?: string | null;
  stud_roll_no?: string | number | null;
  stud_enroll_no?: string | number | null;
  short_name?: string | null; // school
  cor_name?: string | null; // class
  branch_sub_name?: string | null; // stream / section
  stud_profile_pic?: string | null; // file name only

  stud_fathername?: string | null;
  stud_father_mobno?: string | null;
  stud_mothername?: string | null;
  stud_mother_mobno?: string | null;

  stud_full_permanent_address?: string | null;
  perma_city?: string | null;
  perma_state?: string | null;
  perma_pincode?: string | number | null;
}