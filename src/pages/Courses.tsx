import React, { useState } from 'react'
import { useCourses, useCreateCourse, useDeleteCourse } from '../hooks/useData'
import { useAuth } from '../hooks/useAuth'
import { Modal } from './Students'
import { BookOpen, Search, Plus, X, Trash2, Hash, Clock, GraduationCap } from 'lucide-react'
export default function Courses() {
  const { role } = useAuth()
  const [search, setSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const { data: courses = [], isLoading } = useCourses()
  const create = useCreateCourse()
  const del = useDeleteCourse()
  const filtered = courses.filter(c => { const t=search.toLowerCase(); return !t||c.name.toLowerCase().includes(t)||c.code.toLowerCase().includes(t) })
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><BookOpen className="w-6 h-6 text-blue-600"/>Courses</h1><p className="text-gray-500 text-sm">{filtered.length} courses</p></div>
        {role==='admin' && <button onClick={()=>setShowAdd(true)} className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"><Plus className="w-4 h-4"/>Add Course</button>}
      </div>
      <div className="relative max-w-sm"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search courses..." className="w-full pl-9 pr-9 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>{search&&<button onClick={()=>setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2"><X className="w-4 h-4 text-gray-400"/></button>}</div>
      {isLoading?<div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"/></div>:filtered.length===0?<div className="flex flex-col items-center py-20 text-gray-400"><BookOpen className="w-12 h-12 mb-3 text-gray-200"/><p>No courses found</p></div>:(
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(c=>(
            <div key={c.id} className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition group">
              <div className="flex items-start justify-between mb-3">
                <div><div className="flex items-center gap-2 mb-1.5"><span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs font-mono font-semibold">{c.code}</span><span className="px-2 py-0.5 bg-purple-50 text-purple-700 rounded text-xs font-semibold">{c.credit_hours} cr</span></div><h3 className="font-semibold text-gray-900 text-sm leading-snug group-hover:text-blue-600 transition">{c.name}</h3></div>
                <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0"><GraduationCap className="w-4 h-4 text-blue-600"/></div>
              </div>
              {c.description && <p className="text-xs text-gray-500 mb-3 line-clamp-2">{c.description}</p>}
              <div className="flex flex-wrap gap-3 text-xs text-gray-400 border-t border-gray-100 pt-3">
                {c.semester&&<span className="flex items-center gap-1"><Hash className="w-3 h-3"/>Sem {c.semester}</span>}
                {c.academic_year&&<span className="flex items-center gap-1"><Clock className="w-3 h-3"/>{c.academic_year}</span>}
                <span className="flex items-center gap-1"><BookOpen className="w-3 h-3"/>Max: {c.max_marks}</span>
              </div>
              {(c as any).teacher && <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100"><div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center text-green-700 text-xs font-bold">{(c as any).teacher.full_name?.[0]??'T'}</div><span className="text-xs text-gray-500">{(c as any).teacher.full_name??(c as any).teacher.email}</span></div>}
              {role==='admin' && <button onClick={()=>{if(confirm('Delete this course?'))del.mutateAsync(c.id)}} className="mt-3 flex items-center gap-1 text-xs text-red-400 hover:text-red-600"><Trash2 className="w-3 h-3"/>Delete</button>}
            </div>
          ))}
        </div>
      )}
      {showAdd && <Modal title="Add New Course" onClose={()=>setShowAdd(false)}>
        <CourseForm onClose={()=>setShowAdd(false)} onSubmit={async(data)=>{await create.mutateAsync(data);setShowAdd(false)}} isLoading={create.isPending}/>
      </Modal>}
    </div>
  )
}
function CourseForm({onClose,onSubmit,isLoading}: any) {
  const [f,setF]=useState({code:'',name:'',description:'',credit_hours:'3',semester:'',academic_year:'',max_marks:'100'})
  const set=(k: string,v: string)=>setF(p=>({...p,[k]:v}))
  return (
    <form onSubmit={e=>{e.preventDefault();onSubmit({...f,credit_hours:parseInt(f.credit_hours),semester:f.semester?parseInt(f.semester):null,max_marks:parseInt(f.max_marks)})}} className="space-y-4">
      <div className="grid grid-cols-2 gap-4"><div><label className="block text-sm font-medium text-gray-700 mb-1">Course Code *</label><input value={f.code} onChange={e=>set('code',e.target.value)} required placeholder="CS-101" className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/></div><div><label className="block text-sm font-medium text-gray-700 mb-1">Credit Hours</label><input type="number" min="1" max="6" value={f.credit_hours} onChange={e=>set('credit_hours',e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/></div></div>
      <div><label className="block text-sm font-medium text-gray-700 mb-1">Course Name *</label><input value={f.name} onChange={e=>set('name',e.target.value)} required placeholder="Introduction to Programming" className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/></div>
      <div><label className="block text-sm font-medium text-gray-700 mb-1">Description</label><textarea value={f.description} onChange={e=>set('description',e.target.value)} rows={3} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" placeholder="Brief description..."/></div>
      <div className="grid grid-cols-2 gap-4"><div><label className="block text-sm font-medium text-gray-700 mb-1">Semester</label><input type="number" min="1" max="8" value={f.semester} onChange={e=>set('semester',e.target.value)} placeholder="1" className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/></div><div><label className="block text-sm font-medium text-gray-700 mb-1">Academic Year</label><input value={f.academic_year} onChange={e=>set('academic_year',e.target.value)} placeholder="2024-25" className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/></div></div>
      <div><label className="block text-sm font-medium text-gray-700 mb-1">Max Marks</label><input type="number" min="1" value={f.max_marks} onChange={e=>set('max_marks',e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/></div>
      <div className="flex justify-end gap-2 pt-2"><button type="button" onClick={onClose} className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50">Cancel</button><button type="submit" disabled={isLoading} className="px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-60">{isLoading?'Saving...':'Create Course'}</button></div>
    </form>
  )
}
