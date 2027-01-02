import { z } from "zod";

const courseInput = z.object({
  courseName: z.string().trim().min(1).max(100),
});

const studentInput = z.object({
  studentId: z.string().trim().regex(/^EA-\d{4}$/),
});

export const tools = [
  {
    type: "function" as const,
    name: "get_course_details",
    description:
      "Look up verified demo catalogue details for an Excel Academy course. Use when a student asks about a course, its duration, fee, or delivery method.",
    parameters: {
      type: "object",
      properties: {
        courseName: {
          type: "string",
          description:
            "Course name, such as Full Stack Web Development or Full Stack AI Engineering",
        },
      },
      required: ["courseName"],
    },
  },
  {
    type: "function" as const,
    name: "get_student_enrollment",
    description:
      "Look up a fictional demo student's enrollment using their Student ID. Use when a student asks about their enrollment status or enrolled course.",
    parameters: {
      type: "object",
      properties: {
        studentId: {
          type: "string",
          description: "Student ID in the format EA-1001",
        },
      },
      required: ["studentId"],
    },
  },
];

const courses: Record<
  string,
  { duration: string; fee: string; delivery: string }
> = {
  "full stack web development": {
    duration: "16 weeks",
    fee: "PKR 25,000",
    delivery: "Online",
  },
  "full stack ai engineering": {
    duration: "20 weeks",
    fee: "PKR 35,000",
    delivery: "Online",
  },
};

const students: Record<
  string,
  { status: string; course: string }
> = {
  "EA-1001": {
    status: "Enrolled",
    course: "Full Stack AI Engineering",
  },
  "EA-1002": {
    status: "Pending",
    course: "Full Stack Web Development",
  },
};

export async function runTool(name: string, args: unknown) {
  if (name === "get_course_details") {
    const parsed = courseInput.safeParse(args);

    if (!parsed.success) {
      return {
        error: "Please provide a valid course name.",
      };
    }

    const courseName = parsed.data.courseName.toLowerCase();
    const course = Object.prototype.hasOwnProperty.call(courses, courseName) ? courses[courseName] : undefined;

    if (!course) {
      return {
        error: "Course not found in the available demo catalogue.",
      };
    }

    return {
      courseName: parsed.data.courseName,
      ...course,
    };
  }

  if (name === "get_student_enrollment") {
    const parsed = studentInput.safeParse(args);

    if (!parsed.success) {
      return {
        error: "Please provide a valid Student ID, such as EA-1001.",
      };
    }

    const student = Object.prototype.hasOwnProperty.call(students, parsed.data.studentId) ? students[parsed.data.studentId] : undefined;

    if (!student) {
      return {
        error: "Student record not found in the demo records.",
      };
    }

    return {
      studentId: parsed.data.studentId,
      ...student,
    };
  }

  return {
    error: "Unknown tool.",
  };
}
