import React, { useState, useMemo } from 'react'
import { useResults, useStudents, useCourses, useCreateResult, useUpdateResult, usePublishResults } from '../hooks/useData'
import { useAuth } from '../hooks/useAuth'
import { gradeColor, calcGPA, calcGrade, barColor } from '../utils/grades'
import { Modal } from './Students'
import Papa from 'papaparse'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { FileText, Search, Plus, X, CheckCircle, AlertCircle, Download, Upload, Send } from 'lucide-react'
import type { Result } from '../types'

export default function Results() {
  const { role, profile } = useAuth()
  const [search, setSearch] = useState('')
  const [courseF, setCourseF] = useState('all')
  const [gradeF, setGradeF] = useState('all')
  const [showAdd, setShowAdd] = useState(false)
  const [editingResult, setEditingResult] = useState<Result|null>(null)
  const [showCSV, setShowCSV] = useState(false)
  const { data: results = [], isLoading } = useResults()
  const { data: students = [] } = useStudents()
  const { data: courses = [] } = useCourses()
  const createResult = useCreateResult()
  const updateResult = useUpdateResult()
  const publishResults = usePublishResults()

  const filtered = useMemo(() => results.filter(r => {
    const s = r.student; const c = r.course
    const name = s ? `${s.first_name} ${s.last_name}`.toLowerCase() : ''
    const t = search.toLowerCase()
    return (!search || name.includes(t) || (c?.name??'').toLowerCase().includes(t)) &&
      (courseF==='all' || r.course_id===courseF) && (gradeF==='all' || r.grade===gradeF)
  }), [results, search, courseF, gradeF])

  const stats = useMemo(() => {
    const pcts = filtered.map(r=>r.percentage??0)
    return { avg: pcts.length?(pcts.reduce((a,b)=>a+b,0)/pcts.length).toFixed(1):'0', highest: pcts.length?Math.max(...pcts).toFixed(1):'0', passing: filtered.filter(r=>(r.percentage??0)>=50).length, total: filtered.length }
  }, [filtered])

  const exportPDF = () => {
    const doc = new jsPDF()
    doc.setFontSize(18); doc.text('Student Results Report',14,22)
    doc.setFontSize(10); doc.text(`Generated: ${new Date().toLocaleDateString()}`,14,30)
    autoTable(doc, { startY:38, head:[['Student','Enrollment','Course','Marks','%','Grade','GPA','Status']],
      body: filtered.map(r=>[r.student?`${r.student.first_name} ${r.student.last_name}`:'—',r.student?.enrollment_number??'—',r.course?.name??'—',`${r.marks_obtained??'—'}/${r.max_marks}`,`${r.percentage?.toFixed(1)??'—'}%`,r.grade??'—',r.gpa?.toFixed(2)??'—',r.published?'Published':'Draft']),
      styles:{fontSize:8}, headStyles:{fillColor:[59,130,246]} })
    doc.save('results-report.pdf')
  }

  const exportCSV = () => {
    const csv = Papa.unparse(filtered.map(r=>({'Student':r.student?`${r.student.first_name} ${r.student.last_name}`:'','Enrollment No':r.student?.enrollment_number??'','Course':r.course?.name??'','Course Code':r.course?.code??'','Marks Obtained':r.marks_obtained??'','Max Marks':r.max_marks,'Percentage':r.percentage?.toFixed(2)??'','Grade':r.grade??'','GPA':r.gpa?.toFixed(2)??'','Published':r.published?'Yes':'No','Exam Date':r.exam_date??''})))
    const a = Object.assign(document.createElement('a'),{href:URL.createObjectURL(new Blob([csv],{type:'text/csv'})),download:'results.csv'}); a.click()
  }

  const handleCSVImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if(!file) return
    Papa.parse(file,{header:true,skipEmptyLines:true,complete:async(res)=>{
      let ok=0
      for(const row of res.data as any[]){
        try{
          const student=students.find(s=>s.enrollment_number===row['Enrollment No'])
          const course=courses.find(c=>c.code===row['Course Code'])
          if(!student||!course) continue
          await createResult.mutateAsync({student_id:student.id,course_id:course.id,marks_obtained:parseFloat(row['Marks Obtained']),max_marks:parseInt(row['Max Marks']??'100'),exam_date:row['Exam Date']||null,published:row['Published']==='Yes',created_by:profile?.id})
          ok++
        }catch{}
      }
      alert(`Imported ${ok} results!`)
    }})
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><FileText className="w-6 h-6 text-blue-600"/>Results</h1><p className="text-gray-500 text-sm">{filtered.length} records</p></div>
        {role!=='student' && (
          <div className="flex flex-wrap gap-2">
            <button onClick={exportCSV} className="flex items-center gap-1.5 px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50"><Download className="w-4 h-4"/>CSV</button>
            <button onClick={exportPDF} className="flex items-center gap-1.5 px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50"><Download className="w-4 h-4"/>PDF</button>
            <button onClick={()=>setShowCSV(true)} className="flex items-center gap-1.5 px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50"><Upload className="w-4 h-4"/>Import</button>
            <button onClick={()=>setShowAdd(true)} className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"><Plus className="w-4 h-4"/>Add Result</button>
          </div>
        )}
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[{l:'Total',v:stats.total,c:'bg-blue-500'},{l:'Avg Score',v:`${stats.avg}%`,c:'bg-purple-500'},{l:'Highest',v:`${stats.highest}%`,c:'bg-green-500'},{l:'Pass Rate',v:stats.total?`${((stats.passing/stats.total)*100).toFixed(0)}%`:'—',c:'bg-orange-500'}].map(({l,v,c})=>(
          <div key={l} className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-3"><div className={`${c} w-10 h-10 rounded-lg flex items-center justify-center`}><FileText className="w-5 h-5 text-white"/></div><div><p className="text-xs text-gray-500">{l}</p><p className="text-lg font-bold text-gray-900">{v}</p></div></div>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"/>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search student or course..." className="w-full pl-9 pr-9 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
          {search && <button onClick={()=>setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2"><X className="w-4 h-4 text-gray-400"/></button>}
        </div>
        <select value={courseF} onChange={e=>setCourseF(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="all">All Courses</option>{courses.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={gradeF} onChange={e=>setGradeF(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="all">All Grades</option>{['A','A-','B+','B','B-','C+','C','C-','D','F'].map(g=><option key={g}>{g}</option>)}
        </select>
        {role!=='student' && courseF!=='all' && <button onClick={()=>publishResults.mutateAsync(courseF)} className="flex items-center gap-1.5 px-3 py-2.5 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700"><Send className="w-4 h-4"/>Publish Course</button>}
      </div>
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        {isLoading ? <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"/></div>
        : filtered.length===0 ? <div className="flex flex-col items-center py-16 text-gray-400"><FileText className="w-10 h-10 mb-2 text-gray-200"/><p>No results found</p></div>
        : <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200"><tr>{['Student','Course','Marks','Progress','Grade','GPA','Status',''].map(h=><th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(r=>(
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3"><div className="flex items-center gap-2"><div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-xs font-bold flex-shrink-0">{r.student?r.student.first_name[0]+r.student.last_name[0]:'?'}</div><span className="text-sm font-medium text-gray-900">{r.student?`${r.student.first_name} ${r.student.last_name}`:'—'}</span></div></td>
                  <td className="px-5 py-3 text-sm text-gray-600">{r.course?.name??'—'}</td>
                  <td className="px-5 py-3 text-sm"><span className="font-semibold">{r.marks_obtained??'—'}</span><span className="text-gray-400">/{r.max_marks}</span></td>
                  <td className="px-5 py-3"><div className="w-24 bg-gray-100 rounded-full h-2"><div className={`h-2 rounded-full ${barColor(r.percentage??0)}`} style={{width:`${Math.min(r.percentage??0,100)}%`}}/></div><p className="text-xs text-gray-500 mt-0.5">{r.percentage?.toFixed(1)}%</p></td>
                  <td className="px-5 py-3"><span className={`px-2.5 py-1 rounded-full text-sm font-bold ${gradeColor(r.grade)}`}>{r.grade??'—'}</span></td>
                  <td className="px-5 py-3 font-mono text-sm text-gray-700">{r.gpa?.toFixed(2)??'—'}</td>
                  <td className="px-5 py-3">{r.published?<span className="flex items-center gap-1 text-green-600 text-xs font-medium"><CheckCircle className="w-3.5 h-3.5"/>Published</span>:<span className="flex items-center gap-1 text-gray-400 text-xs"><AlertCircle className="w-3.5 h-3.5"/>Draft</span>}</td>
                  <td className="px-5 py-3">{role!=='student' && <button onClick={()=>setEditingResult(r)} className="text-xs text-blue-600 hover:underline">Edit</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>}
      </div>
      {showCSV && <Modal title="Bulk Import Results" onClose={()=>setShowCSV(false)}>
        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800"><p className="font-semibold mb-1">Required CSV columns:</p><p className="font-mono text-xs">Enrollment No, Course Code, Marks Obtained, Max Marks, Exam Date, Published</p></div>
          <label className="flex flex-col items-center border-2 border-dashed border-gray-300 rounded-xl p-8 cursor-pointer hover:border-blue-400 hover:bg-blue-50"><Upload className="w-8 h-8 text-gray-400 mb-2"/><span className="text-sm text-gray-600">Click to upload CSV</span><input type="file" accept=".csv" className="hidden" onChange={handleCSVImport}/></label>
        </div>
      </Modal>}
      {(showAdd||editingResult) && <ResultForm result={editingResult} students={students} courses={courses} profile={profile} onClose={()=>{setShowAdd(false);setEditingResult(null)}} onSubmit={async(data)=>{if(editingResult)await updateResult.mutateAsync({id:editingResult.id,updates:data});else await createResult.mutateAsync(data);setShowAdd(false);setEditingResult(null)}} isLoading={createResult.isPending||updateResult.isPending}/>}
    </div>
  )
}

function ResultForm({result,students,courses,profile,onClose,onSubmit,isLoading}: any) {
  const [f,setF]=useState({student_id:result?.student_id??'',course_id:result?.course_id??'',marks_obtained:result?.marks_obtained?.toString()??'',max_marks:result?.max_marks?.toString()??'100',exam_date:result?.exam_date??new Date().toISOString().split('T')[0],remarks:result?.remarks??'',published:result?.published??false})
  const set=(k: string,v: any)=>setF(p=>({...p,[k]:v}))
  const pct=f.marks_obtained&&f.max_marks?(parseFloat(f.marks_obtained)/parseFloat(f.max_marks))*100:null
  return (
    <Modal title={result?'Edit Result':'Add Result'} onClose={onClose}>
      <form onSubmit={e=>{e.preventDefault();onSubmit({...f,marks_obtained:parseFloat(f.marks_obtained),max_marks:parseInt(f.max_marks),created_by:profile?.id})}} className="space-y-4">
        <div><label className="block text-sm font-medium text-gray-700 mb-1">Student *</label><select value={f.student_id} onChange={e=>set('student_id',e.target.value)} required className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"><option value="">Select student...</option>{students.map((s:any)=><option key={s.id} value={s.id}>{s.first_name} {s.last_name} ({s.enrollment_number})</option>)}</select></div>
        <div><label className="block text-sm font-medium text-gray-700 mb-1">Course *</label><select value={f.course_id} onChange={e=>set('course_id',e.target.value)} required className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"><option value="">Select course...</option>{courses.map((c:any)=><option key={c.id} value={c.id}>{c.name} ({c.code})</option>)}</select></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Marks *</label><input type="number" min="0" value={f.marks_obtained} onChange={e=>set('marks_obtained',e.target.value)} required className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Max Marks</label><input type="number" min="1" value={f.max_marks} onChange={e=>set('max_marks',e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/></div>
        </div>
        {pct!==null && <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 flex items-center justify-between"><div><p className="text-xs text-blue-600 font-medium">Preview</p><p className="font-semibold text-blue-900">{pct.toFixed(1)}% — GPA: {calcGPA(pct).toFixed(2)}</p></div><span className={`px-3 py-1 rounded-full text-base font-bold ${gradeColor(calcGrade(pct))}`}>{calcGrade(pct)}</span></div>}
        <div><label className="block text-sm font-medium text-gray-700 mb-1">Exam Date</label><input type="date" value={f.exam_date} onChange={e=>set('exam_date',e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/></div>
        <div><label className="block text-sm font-medium text-gray-700 mb-1">Remarks</label><textarea value={f.remarks} onChange={e=>set('remarks',e.target.value)} rows={2} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"/></div>
        <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-700"><input type="checkbox" checked={f.published} onChange={e=>set('published',e.target.checked)} className="rounded border-gray-300 text-blue-600"/>Publish immediately</label>
        <div className="flex justify-end gap-2 pt-2"><button type="button" onClick={onClose} className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50">Cancel</button><button type="submit" disabled={isLoading} className="px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-60">{isLoading?'Saving...':'Save Result'}</button></div>
      </form>
    </Modal>
  )
}
