// types/auth.ts

export interface AuthTokens {
    access_token: string;
    refresh_token: string;
}

// One child, as returned by the backend when a mobile number is linked to
// more than one student.
export interface StudentSummary {
    id: number | string;
    name: string;
    profile?: string | null; // photo file name
    rollNumber?: string | number | null;
    course?: string | null;
    year?: string | number | null;
    esslid?: string | null;
    mobile?: string | null;
    role?: string | null;
    cor_name?: string | null;
    // Class details, if the server includes them in the list of children.
    branch_sub_name?: string | null; // section, for example "A"
    class_name?: string | null;
    className?: string | null;
    class?: string | null;
    section?: string | null;
     
}


export interface VerifyOtpData extends Partial<AuthTokens> {
    tempToken?: string;
    needsRegistration?: boolean;
    needsStudentSelection?: boolean;
    students?: StudentSummary[];
    isAdmin?: boolean;
    requiresStudentSelection?: boolean;
    student?: StudentSummary; // the signed-in child, for a one-child number
}


// GET /auth/get-students-current-mobile: every child linked to this mobile
// number, plus a short-lived token for choosing one of them.
export interface LinkedChildren {
    students?: StudentSummary[];
    tempToken?: string;
}