import React, { useState } from 'react'
import { Outlet, NavLink } from 'react-router-dom'
import { UserButton } from '@clerk/clerk-react'
import { useAuth } from '../../hooks/useAuth'
import {
  LayoutDashboard, Users, BookOpen, FileText,
  ClipboardCheck, BarChart3, Settings, Menu, X, GraduationCap
} from 'lucide-react'

const nav = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin','teacher','student'] },
  { to: '/students', label: 'Students', icon: Users, roles: ['admin','teacher'] },
  { to: '/courses', label: 'Courses', icon: BookOpen, roles: ['admin','teacher','student'] },
  { to: '/results', label: 'Results', icon: FileText, roles: ['admin','teacher','student'] },
  { to: '/attendance', label: 'Attendance', icon: ClipboardCheck, roles: ['admin','teacher'] },
  { to: '/analytics', label: 'Analytics', icon: BarChart3, roles: ['admin','teacher'] },
  { to: '/settings', label: 'Settings', icon: Settings, roles: ['admin','teacher','student'] },
]

export default function MainLayout() {
  const { profile, role } = useAuth()
  const [open, setOpen] = useState(true)
  const items = nav.filter(n => n.roles.includes(role ?? 'student'))

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <aside className={`${open ? 'w-60' : 'w-16'} bg-white border-r border-gray-200 flex flex-col transition-all duration-200 flex-shrink-0`}>
        <div className="h-16 flex items-center justify-between px-3 border-b border-gray-200">
          {open && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-gray-900 text-sm">SmartGrade</span>
            </div>
          )}
          <button onClick={() => setOpen(!open)} className="p-1.5 hover:bg-gray-100 rounded-lg ml-auto">
            {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
        <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
              title={!open ? label : undefined}>
              <Icon className="w-4 h-4 flex-shrink-0" />
              {open && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-gray-200">
          <div className="flex items-center gap-2">
            <UserButton appearance={{ elements: { avatarBox: 'w-8 h-8' } }} />
            {open && (
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-gray-900 truncate">{profile?.full_name || 'User'}</p>
                <p className="text-xs text-gray-500 capitalize">{role}</p>
              </div>
            )}
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center px-6 gap-4">
          <h1 className="flex-1 text-base font-semibold text-gray-800">Student Result Management System</h1>
          <span className="text-xs text-gray-400 hidden sm:block">
            {new Date().toLocaleDateString('en-PK', { weekday:'long', year:'numeric', month:'short', day:'numeric' })}
          </span>
        </header>
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
