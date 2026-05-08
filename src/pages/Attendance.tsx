import React, { useState, useMemo, useEffect } from 'react'
import { useAttendance, useCourses, useStudents, useSaveAttendance } from '../hooks/useData'
import { ClipboardCheck, Save, CheckCircle, XCircle, Clock, Download } from 'lucide-react'
import Papa from 'papaparse'
export default function Attendance() {
  const today = new Date().toISOString().split('T')[0]
  const [selectedCourse, setSelectedCourse] = useState('')
  const [selectedDate, setSelectedDate] = useState(today)
  const [search, setSearch] = useState('')
  const [attendance, setAttendance] = useState<Record<string,'present'|'absent'|'late'>>({})
  const { data: courses = [] } = useCourses()
  const { data: students = [] } = useStudents()
  const { data: existing = [], isLoading } = useAttendance({ courseId: selectedCourse||undefined, date: selectedDate||undefined })
  const save = useSaveAttendance()
  useEffect(() => {
    if (existing.length > 0) { const map: Record<string,any> = {}; existing.forEach((a:any)=>{map[a.student_id]=a.status}); setAttendance(map) }
    else setAttendance({})
  }, [existing])
  const filteredStudents = useMemo(() => { const t=search.toLowerCase(); return students.filter(s=>!t||`${s.first_name} ${s.last_name}`.toLowerCase().includes(t)) }, [students, search])
  const summary = useMemo(() => { const v=Object.values(attendance); return {present:v.filter(x=>x==='present').length,absent:v.filter(x=>x==='absent').length,late:v.filter(x=>x==='late').length,total:filteredStudents.length} }, [attendance, filteredStudents])
  const setAll = (status:'present'|'absent') => { const map: Record<string,any>= {}; filteredStudents.forEach(s=>{map[s.id]=status}); setAttendance(map) }
  const handleSave = async () => {
    if (!selectedCourse||!selectedDate) { alert('Please select a course and date'); return }
    await save.mutateAsync(filteredStudents.map(s=>({student_id:s.id,course_id:selectedCourse,attendance_date:selectedDate,status:attendance[s.id]??'absent'})))
    alert('Attendance saved!')
  }
  const exportCSV = () => {
    const course = courses.find(c=>c.id===selectedCourse)
    const csv = Papa.unparse(filteredStudents.map(s=>({'Date':selectedDate,'Course':course?.name??'','Enrollment No':s.enrollment_number,'Student Name':`${s.first_name} ${s.last_name}`,'Status':attendance[s.id]??'absent'})))
    Object.assign(document.createElement('a'),{href:URL.createObjectURL(new Blob([csv],{type:'text/csv'})),download:`attendance-${selectedDate}.csv`}).click()
  }
  const btn = (sid: string, status: 'present'|'absent'|'late') => {
    const cur = attendance[sid]; const base = 'px-3 py-1.5 rounded-lg text-xs font-semibold border transition'
    if(cur===status){if(status==='present') return base+' bg-green-500 text-white border-green-500';if(status==='absent') return base+' bg-red-500 text-white border-red-500';return base+' bg-yellow-500 text-white border-yellow-500'}
    return base+' bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
  }
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><ClipboardCheck className="w-6 h-6 text-blue-600"/>Attendance</h1><p className="text-gray-500 text-sm">Mark and track daily attendance</p></div>
        {selectedCourse && <div className="flex gap-2"><button onClick={exportCSV} className="flex items-center gap-1.5 px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50"><Download className="w-4 h-4"/>Export</button><button onClick={handleSave} disabled={save.isPending} className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-60"><Save className="w-4 h-4"/>{save.isPending?'Saving...':'Save Attendance'}</button></div>}
      </div>
      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Course *</label><select value={selectedCourse} onChange={e=>setSelectedCourse(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"><option value="">Select course...</option>{courses.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Date *</label><input type="date" value={selectedDate} onChange={e=>setSelectedDate(e.target.value)} max={today} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Search Student</label><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Filter students..." className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/></div>
        </div>
      </div>
      {selectedCourse && <>
        <div className="grid grid-cols-4 gap-3">
          {[['Total',summary.total,'bg-blue-50 text-blue-700 border-blue-200'],['Present',summary.present,'bg-green-50 text-green-700 border-green-200'],['Absent',summary.absent,'bg-red-50 text-red-700 border-red-200'],['Late',summary.late,'bg-yellow-50 text-yellow-700 border-yellow-200']].map(([l,v,c])=>(
            <div key={String(l)} className={`border rounded-xl p-3 text-center ${c}`}><p className="text-xl font-bold">{v}</p><p className="text-xs font-medium">{l}</p></div>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600 font-medium">Mark all:</span>
          <button onClick={()=>setAll('present')} className="flex items-center gap-1 px-3 py-1.5 bg-green-50 text-green-700 border border-green-200 rounded-lg text-sm font-medium hover:bg-green-100"><CheckCircle className="w-3.5 h-3.5"/>Present</button>
          <button onClick={()=>setAll('absent')} className="flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-700 border border-red-200 rounded-lg text-sm font-medium hover:bg-red-100"><XCircle className="w-3.5 h-3.5"/>Absent</button>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          {isLoading?<div className="flex justify-center py-10"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"/></div>:filteredStudents.length===0?<div className="flex flex-col items-center py-10 text-gray-400"><ClipboardCheck className="w-10 h-10 mb-2 text-gray-200"/><p>No students found</p></div>:(
            <table className="w-full"><thead className="bg-gray-50 border-b border-gray-200"><tr>{['#','Student','Enrollment No','Status'].map(h=><th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-gray-100">
              {filteredStudents.map((s,i)=>(
                <tr key={s.id} className={attendance[s.id]==='absent'?'bg-red-50':attendance[s.id]==='late'?'bg-yellow-50':attendance[s.id]==='present'?'bg-green-50':'hover:bg-gray-50'}>
                  <td className="px-5 py-3 text-sm text-gray-400">{i+1}</td>
                  <td className="px-5 py-3"><div className="flex items-center gap-2.5"><div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-xs font-bold">{s.first_name[0]}{s.last_name[0]}</div><span className="font-medium text-gray-900 text-sm">{s.first_name} {s.last_name}</span></div></td>
                  <td className="px-5 py-3 font-mono text-sm text-gray-600">{s.enrollment_number}</td>
                  <td className="px-5 py-3"><div className="flex items-center gap-2">
                    <button onClick={()=>setAttendance(p=>({...p,[s.id]:'present'}))} className={btn(s.id,'present')}><CheckCircle className="w-3 h-3 inline mr-1"/>Present</button>
                    <button onClick={()=>setAttendance(p=>({...p,[s.id]:'absent'}))} className={btn(s.id,'absent')}><XCircle className="w-3 h-3 inline mr-1"/>Absent</button>
                    <button onClick={()=>setAttendance(p=>({...p,[s.id]:'late'}))} className={btn(s.id,'late')}><Clock className="w-3 h-3 inline mr-1"/>Late</button>
                  </div></td>
                </tr>
              ))}
            </tbody></table>
          )}
        </div>
      </>}
      {!selectedCourse && <div className="flex flex-col items-center py-20 text-gray-400"><ClipboardCheck className="w-14 h-14 mb-3 text-gray-200"/><p className="font-medium text-gray-500">Select a course to mark attendance</p></div>}
    </div>
  )
}
