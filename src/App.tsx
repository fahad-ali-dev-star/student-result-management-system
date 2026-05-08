import React from 'react'
import { ClerkProvider, SignIn, SignUp, RedirectToSignIn } from '@clerk/clerk-react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './hooks/useAuth'
import MainLayout from './components/Layout/MainLayout'
import Dashboard from './pages/Dashboard'
import Students from './pages/Students'
import StudentDetail from './pages/StudentDetail'
import Courses from './pages/Courses'
import Results from './pages/Results'
import Attendance from './pages/Attendance'
import Analytics from './pages/Analytics'
import Settings from './pages/Settings'

const qc = new QueryClient({ defaultOptions: { queries: { staleTime: 3 * 60 * 1000, retry: 1 } } })
const clerkKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

function Guard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth()
  if (isLoading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
    </div>
  )
  if (!isAuthenticated) return <RedirectToSignIn />
  return <>{children}</>
}

export default function App() {
  if (!clerkKey || clerkKey.includes('REPLACE')) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
        <div className="max-w-md bg-white rounded-2xl shadow-lg p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">⚠️</span>
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Clerk Key Missing</h1>
          <p className="text-gray-600 text-sm mb-4">
            Open <code className="bg-gray-100 px-1 rounded">.env</code> and replace{' '}
            <code className="bg-gray-100 px-1 rounded">VITE_CLERK_PUBLISHABLE_KEY</code> with your actual key from{' '}
            <a href="https://dashboard.clerk.com" className="text-blue-600 underline" target="_blank">dashboard.clerk.com</a>
          </p>
          <p className="text-xs text-gray-400">Then restart: <code className="bg-gray-100 px-1 rounded">npm run dev</code></p>
        </div>
      </div>
    )
  }

  return (
    <ClerkProvider publishableKey={clerkKey}>
      <QueryClientProvider client={qc}>
        <BrowserRouter>
          <AuthProvider>
            <Routes>
              <Route path="/sign-in/*" element={
                <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col items-center justify-center">
                  <div className="flex items-center gap-2 mb-6">
                    <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                      <span className="text-white text-lg font-bold">S</span>
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900">SmartGrade</h1>
                  </div>
                  <SignIn routing="path" path="/sign-in" afterSignInUrl="/" />
                </div>
              } />
              <Route path="/sign-up/*" element={
                <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col items-center justify-center">
                  <div className="flex items-center gap-2 mb-6">
                    <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                      <span className="text-white text-lg font-bold">S</span>
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900">SmartGrade</h1>
                  </div>
                  <SignUp routing="path" path="/sign-up" afterSignUpUrl="/" />
                </div>
              } />
              <Route path="/*" element={<Guard><MainLayout /></Guard>}>
                <Route index element={<Dashboard />} />
                <Route path="students" element={<Students />} />
                <Route path="students/:id" element={<StudentDetail />} />
                <Route path="courses" element={<Courses />} />
                <Route path="results" element={<Results />} />
                <Route path="attendance" element={<Attendance />} />
                <Route path="analytics" element={<Analytics />} />
                <Route path="settings" element={<Settings />} />
                <Route path="*" element={<Navigate to="/" />} />
              </Route>
            </Routes>
          </AuthProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </ClerkProvider>
  )
}
