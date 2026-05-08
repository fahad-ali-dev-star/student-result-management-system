import React from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useDashboardStats } from '../hooks/useData'
import { Users, BookOpen, FileText, TrendingUp, Award, UserCheck, ChevronRight, BarChart3 } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const COLORS = ['#22c55e','#86efac','#60a5fa','#3b82f6','#67e8f9','#facc15','#fb923c','#f87171','#ef4444','#dc2626']

export default function Dashboard() {
  const { profile, role } = useAuth()
  const { data: stats, isLoading } = useDashboardStats()
  if (isLoading) return <div className="flex justify-center py-32"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" /></div>
  const passRate = stats?.total ? ((stats.passing / stats.total) * 100).toFixed(0) : '0'
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Welcome, {profile?.full_name?.split(' ')[0] ?? 'User'}! 👋</h1>
        <p className="text-gray-500 text-sm mt-1">Here's your institution overview.</p>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {role !== 'student' && <>
          <StatCard icon={<Users className="w-5 h-5 text-white"/>} label="Total Students" value={stats?.totalStudents ?? 0} bg="bg-blue-500" />
          <StatCard icon={<BookOpen className="w-5 h-5 text-white"/>} label="Total Courses" value={stats?.totalCourses ?? 0} bg="bg-green-500" />
        </>}
        <StatCard icon={<FileText className="w-5 h-5 text-white"/>} label="Published Results" value={stats?.totalResults ?? 0} bg="bg-purple-500" />
        <StatCard icon={<TrendingUp className="w-5 h-5 text-white"/>} label="Average GPA" value={(stats?.avgGPA ?? 0).toFixed(2)} bg="bg-orange-500" />
        {role !== 'student' && <StatCard icon={<UserCheck className="w-5 h-5 text-white"/>} label="Pass Rate" value={`${passRate}%`} bg="bg-teal-500" />}
        <StatCard icon={<Award className="w-5 h-5 text-white"/>} label="Passing Results" value={stats?.passing ?? 0} bg="bg-indigo-500" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {(stats?.gradeDistribution ?? []).length > 0 && (
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h2 className="font-semibold text-gray-900 mb-4">Grade Distribution</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={stats!.gradeDistribution} margin={{top:0,right:0,left:-20,bottom:0}}>
                <XAxis dataKey="grade" tick={{fontSize:12}}/><YAxis tick={{fontSize:12}}/>
                <Tooltip/>
                <Bar dataKey="count" radius={[4,4,0,0]}>
                  {stats!.gradeDistribution.map((_: any,i: number)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
        {role === 'admin' && (
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h2 className="font-semibold text-gray-900 mb-4">Quick Actions</h2>
            <div className="space-y-2">
              {[
                {label:'Add New Student',to:'/students',icon:Users,color:'text-blue-600 bg-blue-50'},
                {label:'Create Course',to:'/courses',icon:BookOpen,color:'text-green-600 bg-green-50'},
                {label:'Enter Results',to:'/results',icon:FileText,color:'text-purple-600 bg-purple-50'},
                {label:'Mark Attendance',to:'/attendance',icon:UserCheck,color:'text-teal-600 bg-teal-50'},
                {label:'View Analytics',to:'/analytics',icon:BarChart3,color:'text-orange-600 bg-orange-50'},
              ].map(({label,to,icon:Icon,color})=>(
                <Link key={to} to={to} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition group">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${color}`}><Icon className="w-4 h-4"/></div>
                  <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">{label}</span>
                  <ChevronRight className="w-4 h-4 text-gray-300 ml-auto group-hover:text-gray-500"/>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
const StatCard = ({icon,label,value,bg}: any) => (
  <div className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-3">
    <div className={`${bg} p-2.5 rounded-lg flex-shrink-0`}>{icon}</div>
    <div><p className="text-xs text-gray-500 font-medium">{label}</p><p className="text-xl font-bold text-gray-900">{value}</p></div>
  </div>
)
