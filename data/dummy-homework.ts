// data/dummy-homework.ts
// Sample homework shown until the homework API exists. Each row has the same
// columns as the server's `homework` table, so it goes through the exact same
// mapper as real data will. Dates are relative to today.

import type { HomeworkRow } from "@/types/homework";
import { addDays, toDateKey } from "@/utils/calendar";

// Public sample files, so the viewer and sharing can be tried end to end.
// (Real rows store only a file name; a full address is also accepted.)
const SAMPLE_PDF =
  "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf";
const SAMPLE_IMAGE = "https://picsum.photos/seed/homework/800/600";

export function createDummyHomeworkRows(today: Date = new Date()): HomeworkRow[] {
  const day = (offset: number) => toDateKey(addDays(today, offset));

  return [
    {
      id: 1,
      title: "Fractions practice worksheet",
      description:
        "Solve questions 1 to 20 from the worksheet. Show every step and write each final answer in its simplest form.",
      attachments: [
        { file_name: SAMPLE_PDF, original_name: "Maths_Fractions_Worksheet.pdf", mime_type: "application/pdf", kind: "pdf", size: 184320 },
      ],
      subject_name: "Mathematics",
      subject_type: "Theory",
      teacher_name: "Mrs. Sunita Verma",
      section_id: null,
      lecture_no: 2,
      assigned_date: day(-3),
      time_from: "10:00:00",
      time_to: "10:45:00",
      is_engagement: 0,
      due_date: day(0),
      is_active: 1,
    },
    {
      id: 2,
      title: "Write a letter to your friend",
      description:
        "Write an informal letter of about 120 words to a friend describing your last holiday. Use the correct format and neat handwriting.",
      attachments: [],
      subject_name: "English",
      subject_type: "Theory",
      teacher_name: "Mr. Rakesh Gupta",
      lecture_no: 4,
      assigned_date: day(-1),
      time_from: "11:30:00",
      time_to: "12:15:00",
      is_engagement: 0,
      due_date: day(2),
      is_active: 1,
    },
    {
      id: 3,
      title: "Parts of a plant: diagram and labels",
      description:
        "Draw a neat diagram of a flowering plant and label the root, stem, leaf, flower and fruit. Write one line about the function of each part.",
      attachments: [
        { file_name: SAMPLE_PDF, original_name: "Science_Plant_Parts.pdf", mime_type: "application/pdf", kind: "pdf", size: 266240 },
        { file_name: SAMPLE_IMAGE, original_name: "plant_diagram_example.jpg", mime_type: "image/jpeg", kind: "image", size: 412672 },
      ],
      subject_name: "Science",
      subject_type: "Theory",
      teacher_name: "Ms. Neha Singh",
      lecture_no: 3,
      assigned_date: day(-2),
      time_from: "10:45:00",
      time_to: "11:30:00",
      is_engagement: 0,
      due_date: day(4),
      is_active: 1,
    },
    {
      id: 4,
      title: "Noun and pronoun exercise",
      description:
        "Complete the grammar exercise on nouns and pronouns given in the attached sheet. Write the answers in your Hindi notebook.",
      attachments: [
        { file_name: SAMPLE_PDF, original_name: "Hindi_Vyakaran_Abhyas.pdf", mime_type: "application/pdf", kind: "pdf", size: 153600 },
      ],
      subject_name: "Hindi",
      subject_type: "Theory",
      teacher_name: "Mrs. Kavita Sharma",
      lecture_no: 5,
      assigned_date: day(-6),
      due_date: day(-2),
      is_active: 1,
    },
    {
      id: 5,
      title: "Map work: rivers of India",
      description:
        "Mark and label the Ganga, Yamuna, Brahmaputra, Godavari and Krishna on the outline map. Use different colours for each river.",
      attachments: [
        { file_name: SAMPLE_PDF, original_name: "SST_Rivers_Map.pdf", mime_type: "application/pdf", kind: "pdf", size: 327680 },
      ],
      subject_name: "Social Science",
      subject_type: "Practical",
      teacher_name: "Mr. Anil Tiwari",
      section_id: "Group B",
      lecture_no: 6,
      assigned_date: day(-8),
      due_date: day(-5),
      is_active: 1,
    },
    {
      id: 6,
      title: "Typing practice: 10 minutes daily",
      description:
        "Practise typing for 10 minutes every day using the home row keys. Note your speed in the practice diary at the end of the week.",
      attachments: [],
      subject_name: "Computer",
      subject_type: "Practical",
      teacher_name: "Ms. Pooja Mishra",
      lecture_no: 7,
      assigned_date: day(-1),
      is_engagement: 1,
      due_date: null,
      is_active: 1,
    },
    {
      id: 7,
      title: "Multiplication tables 12 to 15",
      description: "Learn and write the tables of 12, 13, 14 and 15 up to 10 times.",
      attachments: null,
      subject_name: "Mathematics",
      subject_type: "Theory",
      teacher_name: "Mrs. Sunita Verma",
      lecture_no: 1,
      assigned_date: day(-9),
      due_date: day(-6),
      is_active: 1,
    },
    {
      id: 8,
      title: "Removed by the teacher",
      description: "This one is switched off, so it must not appear.",
      subject_name: "English",
      teacher_name: "Mr. Rakesh Gupta",
      assigned_date: day(-4),
      due_date: day(1),
      is_active: 0,
    },
    {
      id: 9,
      title: "Reading comprehension: Unit 3",
      description: null,
      // The JSON column may come back as text; it must still work.
      attachments: JSON.stringify([
        { file_name: SAMPLE_PDF, original_name: "English_Unit3_Passage.pdf", mime_type: "application/pdf", kind: "pdf", size: 143360 },
      ]),
      subject_name: "English",
      subject_type: "Theory",
      teacher_name: "Mr. Rakesh Gupta",
      lecture_no: 4,
      assigned_date: day(0),
      due_date: day(9),
      is_active: 1,
    },
  ];
}