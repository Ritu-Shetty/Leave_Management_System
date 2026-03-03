"use client"

import { useState } from "react"
import { signOut, useSession } from "next-auth/react"
import { LogOut } from "lucide-react"
import { useRouter } from "next/navigation"

interface UserMenuProps {
  isInHeader?: boolean;
}

export default function UserMenu({ isInHeader = false }: UserMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const { data: session } = useSession()
  const router = useRouter()

  async function handleLogout() {
    await signOut({ redirect: false })
    router.push("/")
  }

  if (!session?.user?.email) return null

  if (isInHeader) {
    return (
      <button
        onClick={handleLogout}
        className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-100 rounded-lg transition"
        title="Logout"
      >
        <LogOut className="w-4 h-4" />
        <span className="hidden sm:inline">Logout</span>
      </button>
    )
  }

  return (
    <div 
      className="relative"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <div className="cursor-pointer px-2 py-1">
        {session.user.email}
      </div>
      
      {isOpen && (
        <div className="absolute bottom-full left-0 mb-1 bg-white border rounded shadow-lg min-w-full">
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 w-full px-4 py-2 text-left hover:bg-gray-100"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      )}
    </div>
  )
}
