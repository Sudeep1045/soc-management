import React from 'react'
import Sidebar from './Sidebar'

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-soc-bg grid-bg flex">
      <Sidebar />
      <main className="flex-1 ml-16 lg:ml-56 min-h-screen">
        <div className="p-4 lg:p-6 animate-fade-in">
          {children}
        </div>
      </main>
    </div>
  )
}
