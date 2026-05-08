export const gradeColor = (grade: string | null) => {
  const map: Record<string, string> = {
    'A':'bg-green-100 text-green-700','A-':'bg-green-100 text-green-600',
    'B+':'bg-blue-100 text-blue-700','B':'bg-blue-100 text-blue-600',
    'B-':'bg-cyan-100 text-cyan-700','C+':'bg-yellow-100 text-yellow-700',
    'C':'bg-yellow-100 text-yellow-600','C-':'bg-orange-100 text-orange-700',
    'D':'bg-red-100 text-red-600','F':'bg-red-200 text-red-800'
  }
  return map[grade ?? ''] ?? 'bg-gray-100 text-gray-500'
}
export const calcGPA = (pct: number) => {
  if (pct >= 90) return 4.0; if (pct >= 85) return 3.7
  if (pct >= 80) return 3.3; if (pct >= 75) return 3.0
  if (pct >= 70) return 2.7; if (pct >= 65) return 2.3
  if (pct >= 60) return 2.0; if (pct >= 55) return 1.7
  if (pct >= 50) return 1.0; return 0.0
}
export const calcGrade = (pct: number): string => {
  if (pct >= 90) return 'A'; if (pct >= 85) return 'A-'
  if (pct >= 80) return 'B+'; if (pct >= 75) return 'B'
  if (pct >= 70) return 'B-'; if (pct >= 65) return 'C+'
  if (pct >= 60) return 'C'; if (pct >= 55) return 'C-'
  if (pct >= 50) return 'D'; return 'F'
}
export const barColor = (pct: number) =>
  pct >= 75 ? 'bg-green-500' : pct >= 50 ? 'bg-yellow-500' : 'bg-red-500'
