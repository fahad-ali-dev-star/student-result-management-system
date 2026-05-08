export type UserRole = 'admin' | 'teacher' | 'student'
export type GradeLetter = 'A' | 'A-' | 'B+' | 'B' | 'B-' | 'C+' | 'C' | 'C-' | 'D' | 'F'

export interface Profile {
  id: string; email: string; full_name: string | null
  role: UserRole; avatar_url: string | null; phone: string | null
  created_at: string; updated_at: string
}
export interface Student {
  id: string; user_id: string | null; enrollment_number: string
  first_name: string; last_name: string; email: string; phone: string | null
  date_of_birth: string | null; address: string | null; city: string | null
  state: string | null; postal_code: string | null; country: string | null
  guardian_name: string | null; guardian_phone: string | null
  admission_date: string; status: string; created_at: string; updated_at: string
}
export interface Course {
  id: string; code: string; name: string; description: string | null
  credit_hours: number; teacher_id: string | null; semester: number | null
  academic_year: string | null; max_marks: number
  teacher?: Profile; created_at: string; updated_at: string
}
export interface Result {
  id: string; student_id: string; course_id: string
  marks_obtained: number | null; max_marks: number
  percentage: number | null; grade: GradeLetter | null; gpa: number | null
  remarks: string | null; exam_date: string | null; published: boolean
  created_by: string | null; created_at: string; updated_at: string
  student?: Student; course?: Course
}
export interface Enrollment {
  id: string; student_id: string; course_id: string
  enrollment_date: string; status: string; created_at: string
  student?: Student; course?: Course
}
export interface Attendance {
  id: string; student_id: string; course_id: string
  attendance_date: string; status: 'present' | 'absent' | 'late'
  remarks: string | null; marked_by: string | null; created_at: string
  student?: Student; course?: Course
}
