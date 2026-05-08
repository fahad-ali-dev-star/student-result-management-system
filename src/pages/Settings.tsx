import React, { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { UserButton } from '@clerk/clerk-react'
import { Settings, User, Bell, Shield, Database, CheckCircle } from 'lucide-react'
const TABS = [{id:'profile',label:'Profile',icon:User},{id:'notifications',label:'Notifications',icon:Bell},{id:'security',label:'Security',icon:Shield},{id:'system',label:'System',icon:Database}]
export default function SettingsPage() {
  const { profile, role, updateProfile } = useAuth()
  const [tab, setTab] = useState('profile')
  const [name, setName] = useState(profile?.full_name??'')
  const [phone, setPhone] = useState(profile?.phone??'')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const handleSave = async () => {
    setSaving(true)
    try { await updateProfile({full_name:name,phone}); setSaved(true); setTimeout(()=>setSaved(false),3000) }
    finally { setSaving(false) }
  }
  return (
    <div className="space-y-5 max-w-4xl">
      <div><h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><Settings className="w-6 h-6 text-blue-600"/>Settings</h1><p className="text-gray-500 text-sm">Manage your account and preferences</p></div>
      <div className="flex flex-col sm:flex-row gap-5">
        <nav className="sm:w-44 flex sm:flex-col gap-1 flex-shrink-0">
          {TABS.map(({id,label,icon:Icon})=><button key={id} onClick={()=>setTab(id)} className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition text-left ${tab===id?'bg-blue-50 text-blue-700':'text-gray-600 hover:bg-gray-100'}`}><Icon className="w-4 h-4 flex-shrink-0"/>{label}</button>)}
        </nav>
        <div className="flex-1">
          {tab==='profile' && <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-5">
            <h2 className="text-base font-semibold text-gray-900">Profile Information</h2>
            <div className="flex items-center gap-4"><UserButton appearance={{elements:{avatarBox:'w-16 h-16'}}}/><div><p className="font-semibold text-gray-900">{profile?.full_name||'User'}</p><p className="text-sm text-gray-500">{profile?.email}</p><span className="mt-1 inline-block px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs font-semibold capitalize">{role}</span></div></div>
            <div className="space-y-4">
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label><input value={name} onChange={e=>setName(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Email</label><input value={profile?.email??''} disabled className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-gray-50 text-gray-400 cursor-not-allowed"/><p className="text-xs text-gray-400 mt-1">Managed via Clerk authentication</p></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Phone</label><input value={phone} onChange={e=>setPhone(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Role</label><input value={role??''} disabled className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-gray-50 text-gray-400 cursor-not-allowed capitalize"/><p className="text-xs text-gray-400 mt-1">Contact admin to change role</p></div>
            </div>
            <div className="flex items-center gap-3"><button onClick={handleSave} disabled={saving} className="px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-60">{saving?'Saving...':'Save Changes'}</button>{saved&&<span className="flex items-center gap-1 text-green-600 text-sm font-medium"><CheckCircle className="w-4 h-4"/>Saved!</span>}</div>
          </div>}
          {tab==='notifications' && <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-1">
            <h2 className="text-base font-semibold text-gray-900 mb-4">Notification Preferences</h2>
            {[{label:'Results Published',desc:'Get notified when results are published'},{label:'Course Enrollment',desc:'Alerts when enrolled in a new course'},{label:'Attendance Marked',desc:'Notification when attendance is recorded'},{label:'System Announcements',desc:'General institution-wide announcements'},{label:'Weekly Digest',desc:'Weekly summary email of all activities'}].map((item,i)=>(
              <div key={i} className="flex items-center justify-between py-3.5 border-b border-gray-100 last:border-0"><div><p className="font-medium text-gray-900 text-sm">{item.label}</p><p className="text-xs text-gray-500 mt-0.5">{item.desc}</p></div>
              <label className="relative inline-flex items-center cursor-pointer"><input type="checkbox" defaultChecked={i<3} className="sr-only peer"/><div className="w-10 h-5 bg-gray-200 peer-focus:ring-2 peer-focus:ring-blue-500 rounded-full peer peer-checked:bg-blue-600 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5"/></label>
              </div>
            ))}
          </div>}
          {tab==='security' && <div className="space-y-4">
            <div className="bg-white border border-gray-200 rounded-xl p-6"><h2 className="text-base font-semibold text-gray-900 mb-4">Security Settings</h2><div className="space-y-3">
              {[{label:'Authentication Provider',value:'Clerk',status:'Active',color:'text-green-600 bg-green-50'},{label:'Database Security',value:'Supabase Row Level Security',status:'Enabled',color:'text-green-600 bg-green-50'},{label:'Two-Factor Auth',value:'Managed via Clerk dashboard',status:'Configure →',color:'text-blue-600 bg-blue-50'}].map((item,i)=>(
                <div key={i} className="flex items-center justify-between p-3.5 bg-gray-50 rounded-lg"><div><p className="font-medium text-gray-900 text-sm">{item.label}</p><p className="text-xs text-gray-500 mt-0.5">{item.value}</p></div><span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${item.color}`}>{item.status}</span></div>
              ))}
            </div></div>
            {role==='admin' && <div className="bg-red-50 border border-red-200 rounded-xl p-5"><h3 className="font-semibold text-red-800 mb-1">Danger Zone</h3><p className="text-sm text-red-600 mb-3">Destructive actions cannot be undone.</p><button className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700">Delete Account</button></div>}
          </div>}
          {tab==='system' && <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-gray-900">System Information</h2>
            <div className="space-y-3">
              {[['Application','SmartGrade v1.0.0'],['Database','Supabase PostgreSQL (ap-south-1)'],['Auth Provider','Clerk Authentication'],['Project ID','nmtwmdmtivnjweohlpms'],['Supabase URL','https://nmtwmdmtivnjweohlpms.supabase.co'],['Framework','React 18 + Vite + TypeScript'],['Styling','Tailwind CSS v3'],['Charts','Recharts']].map(([l,v])=>(
                <div key={String(l)} className="flex justify-between py-2.5 border-b border-gray-100 last:border-0"><span className="text-sm text-gray-500">{l}</span><span className="text-sm font-medium text-gray-900 font-mono text-right max-w-xs truncate">{v}</span></div>
              ))}
            </div>
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2 text-green-700"><CheckCircle className="w-5 h-5"/><span className="font-semibold text-sm">All systems operational</span></div>
          </div>}
        </div>
      </div>
    </div>
  )
}
