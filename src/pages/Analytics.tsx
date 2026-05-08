import React, { useMemo } from 'react'
import { useResults, useStudents, useCourses, useAttendance, useDashboardStats } from '../hooks/useData'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { BarChart3, TrendingUp, Users, BookOpen } from 'lucide-react'
const COLORS = ['#22c55e','#86efac','#60a5fa','#3b82f6','#67e8f9','#facc15','#fb923c','#f87171','#ef4444','#dc2626']
export default function Analytics() {
  const { data: results = [] } = useResults()
  const { data: students = [] } = useStudents()
  const { data: courses = [] } = useCourses()
  const { data: stats } = useDashboardStats()
  const { data: attendance = [] } = useAttendance()
  const gradeData = useMemo(() => ['A','A-','B+','B','B-','C+','C','C-','D','F'].map(g=>({grade:g,count:results.filter(r=>r.grade===g).length})).filter(g=>g.count>0), [results])
  const coursePerf = useMemo(() => courses.map(c=>{const cr=results.filter(r=>r.course_id===c.id&&r.percentage!==null);const avg=cr.length?cr.reduce((a,r)=>a+(r.percentage??0),0)/cr.length:0;return{name:c.code,avg:+avg.toFixed(1),students:cr.length}}).filter(c=>c.students>0).sort((a,b)=>b.avg-a.avg), [results,courses])
  const topStudents = useMemo(() => students.map(s=>{const sr=results.filter(r=>r.student_id===s.id&&r.gpa!==null);const avg=sr.length?sr.reduce((a,r)=>a+(r.gpa??0),0)/sr.length:0;return{name:`${s.first_name} ${s.last_name}`,gpa:+avg.toFixed(2),courses:sr.length,initials:s.first_name[0]+s.last_name[0]}}).filter(s=>s.courses>0).sort((a,b)=>b.gpa-a.gpa).slice(0,8), [students,results])
  const attSummary = useMemo(() => [{name:'Present',value:attendance.filter((a:any)=>a.status==='present').length,color:'#22c55e'},{name:'Absent',value:attendance.filter((a:any)=>a.status==='absent').length,color:'#ef4444'},{name:'Late',value:attendance.filter((a:any)=>a.status==='late').length,color:'#f59e0b'}].filter(a=>a.value>0), [attendance])
  const Card = ({title,children}: any) => <div className="bg-white border border-gray-200 rounded-xl p-5"><h2 className="font-semibold text-gray-900 mb-4">{title}</h2>{children}</div>
  const passRate = stats?.total?((stats.passing/stats.total)*100).toFixed(0):'0'
  return (
    <div className="space-y-5">
      <div><h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><BarChart3 className="w-6 h-6 text-blue-600"/>Analytics</h1><p className="text-gray-500 text-sm">Insights and performance overview</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[{l:'Students',v:stats?.totalStudents??0,icon:<Users className="w-5 h-5 text-white"/>,bg:'bg-blue-500'},{l:'Courses',v:stats?.totalCourses??0,icon:<BookOpen className="w-5 h-5 text-white"/>,bg:'bg-green-500'},{l:'Avg GPA',v:(stats?.avgGPA??0).toFixed(2),icon:<TrendingUp className="w-5 h-5 text-white"/>,bg:'bg-purple-500'},{l:'Pass Rate',v:`${passRate}%`,icon:<BarChart3 className="w-5 h-5 text-white"/>,bg:'bg-orange-500'}].map(({l,v,icon,bg})=>(
          <div key={l} className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-3"><div className={`${bg} p-2.5 rounded-lg flex-shrink-0`}>{icon}</div><div><p className="text-xs text-gray-500">{l}</p><p className="text-xl font-bold text-gray-900">{v}</p></div></div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card title="Grade Distribution">{gradeData.length===0?<p className="text-gray-400 text-sm text-center py-8">No result data yet</p>:<ResponsiveContainer width="100%" height={240}><BarChart data={gradeData} margin={{top:0,right:0,left:-20,bottom:0}}><XAxis dataKey="grade" tick={{fontSize:12}}/><YAxis tick={{fontSize:12}} allowDecimals={false}/><Tooltip/><Bar dataKey="count" radius={[4,4,0,0]} name="Students">{gradeData.map((_:any,i:number)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}</Bar></BarChart></ResponsiveContainer>}</Card>
        <Card title="Attendance Overview">{attSummary.length===0?<p className="text-gray-400 text-sm text-center py-8">No attendance data yet</p>:<div className="flex items-center gap-6"><ResponsiveContainer width="100%" height={240}><PieChart><Pie data={attSummary} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" label={({name,percent})=>`${name} ${(percent*100).toFixed(0)}%`} labelLine={false}>{attSummary.map((a:any,i:number)=><Cell key={i} fill={a.color}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer><div className="space-y-3 flex-shrink-0">{attSummary.map((a:any)=><div key={a.name} className="flex items-center gap-2"><div className="w-3 h-3 rounded-full" style={{background:a.color}}/><span className="text-sm text-gray-600">{a.name}: <strong>{a.value}</strong></span></div>)}</div></div>}</Card>
        <Card title="Average Score by Course">{coursePerf.length===0?<p className="text-gray-400 text-sm text-center py-8">No data yet</p>:<ResponsiveContainer width="100%" height={240}><BarChart data={coursePerf} margin={{top:0,right:0,left:-20,bottom:0}} layout="vertical"><XAxis type="number" domain={[0,100]} tick={{fontSize:11}}/><YAxis type="category" dataKey="name" tick={{fontSize:11}} width={60}/><Tooltip formatter={(v:any)=>`${v}%`}/><Bar dataKey="avg" radius={[0,4,4,0]} name="Avg Score" fill="#3b82f6"/></BarChart></ResponsiveContainer>}</Card>
        <Card title="Top Students by GPA">{topStudents.length===0?<p className="text-gray-400 text-sm text-center py-8">No data yet</p>:<div className="space-y-2.5">{topStudents.map((s,i)=><div key={s.name} className="flex items-center gap-3"><span className="w-5 text-xs text-gray-400 font-mono">{i+1}.</span><div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-xs font-bold flex-shrink-0">{s.initials}</div><div className="flex-1 min-w-0"><p className="text-sm font-medium text-gray-900 truncate">{s.name}</p><div className="mt-0.5 bg-gray-100 rounded-full h-1.5"><div className="bg-blue-500 h-1.5 rounded-full" style={{width:`${(s.gpa/4)*100}%`}}/></div></div><span className="text-sm font-bold text-gray-900 flex-shrink-0">{s.gpa.toFixed(2)}</span></div>)}</div>}</Card>
      </div>
    </div>
  )
}
