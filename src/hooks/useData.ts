import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { calcGPA, calcGrade } from '../utils/grades'

// ── Students ──────────────────────────────────────────────────────────
export const useStudents = (search = '', status = 'all') =>
  useQuery({
    queryKey: ['students', search, status],
    queryFn: async () => {
      let q = supabase.from('students').select('*').order('first_name')
      if (status !== 'all') q = q.eq('status', status)
      const { data, error } = await q
      if (error) throw error
      if (!search) return data ?? []
      const t = search.toLowerCase()
      return (data ?? []).filter(s =>
        s.first_name.toLowerCase().includes(t) ||
        s.last_name.toLowerCase().includes(t) ||
        s.enrollment_number.toLowerCase().includes(t) ||
        s.email.toLowerCase().includes(t)
      )
    }
  })

export const useStudent = (id: string | null) =>
  useQuery({
    queryKey: ['student', id], enabled: !!id,
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
    queryFn: async () => {
      const { data, error } = await supabase.from('students').select('*').eq('id', id!).single()
      if (error) throw error; return data
    }
  })

export const useCreateStudent = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (s: any) => {
      const { data, error } = await supabase.from('students').insert([s]).select().single()
      if (error) throw error; return data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['students'] })
  })
}

export const useUpdateStudent = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      const { data, error } = await supabase.from('students').update(updates).eq('id', id).select().single()
      if (error) throw error; return data
    },
    onSuccess: (_d, { id }) => {
      qc.invalidateQueries({ queryKey: ['students'] })
      qc.invalidateQueries({ queryKey: ['student', id] })
    }
  })
}

export const useDeleteStudent = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('students').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['students'] })
  })
}

// ── Courses ───────────────────────────────────────────────────────────
export const useCourses = () =>
  useQuery({
    queryKey: ['courses'],
    queryFn: async () => {
      const { data, error } = await supabase.from('courses').select('*, teacher:profiles(*)').order('code')
      if (error) throw error; return data ?? []
    }
  })

export const useCreateCourse = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (c: any) => {
      const { data, error } = await supabase.from('courses').insert([c]).select().single()
      if (error) throw error; return data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['courses'] })
  })
}

export const useDeleteCourse = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('courses').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['courses'] })
  })
}

// ── Results ───────────────────────────────────────────────────────────
export const useResults = (filters: { studentId?: string; courseId?: string; published?: boolean } = {}) =>
  useQuery({
    queryKey: ['results', filters],
    queryFn: async () => {
      let q = supabase.from('results').select('*, student:students(*), course:courses(*)')
      if (filters.studentId) q = q.eq('student_id', filters.studentId)
      if (filters.courseId) q = q.eq('course_id', filters.courseId)
      if (filters.published !== undefined) q = q.eq('published', filters.published)
      const { data, error } = await q.order('created_at', { ascending: false })
      if (error) throw error; return data ?? []
    }
  })

export const useStudentResults = (studentId: string | null) =>
  useQuery({
    queryKey: ['student-results', studentId], enabled: !!studentId,
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('results').select('*, course:courses(*)')
        .eq('student_id', studentId!).order('created_at', { ascending: false })
      if (error) throw error; return data ?? []
    }
  })

export const useCreateResult = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (r: any) => {
      const pct = r.marks_obtained && r.max_marks ? (r.marks_obtained / r.max_marks) * 100 : 0
      const payload = { ...r, percentage: +pct.toFixed(2), grade: calcGrade(pct), gpa: calcGPA(pct) }
      const { data, error } = await supabase.from('results').insert([payload]).select().single()
      if (error) throw error; return data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['results'] })
      qc.invalidateQueries({ queryKey: ['student-results'] })
      qc.invalidateQueries({ queryKey: ['dashboard-stats'] })
    }
  })
}

export const useUpdateResult = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      if (updates.marks_obtained !== undefined && updates.max_marks) {
        const pct = (updates.marks_obtained / updates.max_marks) * 100
        updates = { ...updates, percentage: +pct.toFixed(2), grade: calcGrade(pct), gpa: calcGPA(pct) }
      }
      const { data, error } = await supabase.from('results').update(updates).eq('id', id).select().single()
      if (error) throw error; return data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['results'] })
      qc.invalidateQueries({ queryKey: ['student-results'] })
    }
  })
}

export const useDeleteResult = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('results').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['results'] })
      qc.invalidateQueries({ queryKey: ['student-results'] })
    }
  })
}

export const usePublishResults = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (courseId: string) => {
      const { error } = await supabase.from('results').update({ published: true }).eq('course_id', courseId)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['results'] })
  })
}

// ── Attendance ────────────────────────────────────────────────────────
export const useAttendance = (filters: { courseId?: string; studentId?: string; date?: string } = {}) =>
  useQuery({
    queryKey: ['attendance', filters],
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
    queryFn: async () => {
      let q = supabase.from('attendance').select('*, student:students(*), course:courses(*)')
      if (filters.courseId) q = q.eq('course_id', filters.courseId)
      if (filters.studentId) q = q.eq('student_id', filters.studentId)
      if (filters.date) q = q.eq('attendance_date', filters.date)
      const { data, error } = await q.order('attendance_date', { ascending: false })
      if (error) throw error; return data ?? []
    }
  })

export const useSaveAttendance = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (records: any[]) => {
      const { error } = await supabase.from('attendance')
        .upsert(records, { onConflict: 'student_id,course_id,attendance_date' })
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['attendance'] })
  })
}

// ── Enrollments ───────────────────────────────────────────────────────
export const useEnrollments = (studentId?: string) =>
  useQuery({
    queryKey: ['enrollments', studentId],
    queryFn: async () => {
      let q = supabase.from('enrollments').select('*, student:students(*), course:courses(*)')
      if (studentId) q = q.eq('student_id', studentId)
      const { data, error } = await q
      if (error) throw error; return data ?? []
    }
  })

// ── Dashboard stats ───────────────────────────────────────────────────
export const useDashboardStats = () =>
  useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const [{ count: totalStudents }, { count: totalCourses }, { count: totalResults }, { data: results }] =
        await Promise.all([
          supabase.from('students').select('*', { count: 'exact', head: true }),
          supabase.from('courses').select('*', { count: 'exact', head: true }),
          supabase.from('results').select('*', { count: 'exact', head: true }).eq('published', true),
          supabase.from('results').select('gpa, percentage, grade').eq('published', true)
        ])
      const gpas = (results ?? []).filter(r => r.gpa !== null).map(r => r.gpa as number)
      const avgGPA = gpas.length ? gpas.reduce((a, b) => a + b, 0) / gpas.length : 0
      const passing = (results ?? []).filter(r => (r.percentage ?? 0) >= 50).length
      const gradeDistribution = ['A','A-','B+','B','B-','C+','C','C-','D','F'].map(g => ({
        grade: g, count: (results ?? []).filter(r => r.grade === g).length
      })).filter(g => g.count > 0)
      return { totalStudents: totalStudents ?? 0, totalCourses: totalCourses ?? 0, totalResults: totalResults ?? 0, avgGPA, passing, total: results?.length ?? 0, gradeDistribution }
    }
  })
