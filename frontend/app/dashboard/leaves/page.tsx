"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"

export default function LeavesPage() {
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState<string>("")
  const queryClient = useQueryClient()
  const router = useRouter()
  const { data: session, status } = useSession()
  const email = session?.user?.email
  const accessToken = session?.user?.accessToken

  const { data, isLoading, error } = useQuery({
    queryKey: ['leaves', page, email, statusFilter],
    queryFn: async () => {
      if (!email || !accessToken) throw new Error('Not authenticated')
      let url = `${API_URL}/api/leaves/?page=${page}&email=${email}`
      if (statusFilter) {
        url += `&status=${statusFilter}`
      }
      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      })
      if (!res.ok) throw new Error('Failed to fetch leaves')
      return res.json()
    },
    enabled: !!email && !!accessToken,
    retry: 1
  })

  const cancelLeave = useMutation({
    mutationFn: async (leaveId: number) => {
      if (!accessToken) throw new Error('Not authenticated')
      const res = await fetch(`${API_URL}/api/leaves/${leaveId}/status/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ status: 'REJECTED' })
      })
      if (!res.ok) throw new Error('Failed to cancel leave')
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaves'] })
    }
  })

  if (status === "loading") return <div className="p-6">Loading...</div>
  if (isLoading) return <div className="p-6">Loading...</div>
  if (error) return <div className="p-6 text-red-500">Error: {error.message}</div>

  const leaves = data?.results || []

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Leave Requests</h1>

        <div className="flex gap-2">
          <button
            onClick={() => {
              setStatusFilter("")
              setPage(1)
            }}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              statusFilter === ""
                ? "bg-black text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            All
          </button>
          <button
            onClick={() => {
              setStatusFilter("PENDING")
              setPage(1)
            }}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              statusFilter === "PENDING"
                ? "bg-yellow-500 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Pending
          </button>
          <button
            onClick={() => {
              setStatusFilter("APPROVED")
              setPage(1)
            }}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              statusFilter === "APPROVED"
                ? "bg-green-500 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Approved
          </button>
          <button
            onClick={() => {
              setStatusFilter("REJECTED")
              setPage(1)
            }}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              statusFilter === "REJECTED"
                ? "bg-red-500 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Rejected
          </button>
        </div>
      </div>

      {leaves.length === 0 ? (
        <div className="text-center py-8 text-gray-500">No leave requests found</div>
      ) : (
      <div className="border rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-muted">
            <tr>
              <th className="p-3 text-left">Request #</th>
              <th className="p-3 text-left">Type</th>
              <th className="p-3 text-left">Start Date</th>
              <th className="p-3 text-left">End Date</th>
              <th className="p-3 text-left">Status</th>
              <th className="p-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {leaves.map((leave: any) => (
              <tr key={leave.id} className="border-t hover:bg-gray-50">
                <td className="p-3">#{leave.request_number}</td>
                <td className="p-3">{leave.leave_type}</td>
                <td className="p-3">{leave.start_date}</td>
                <td className="p-3">{leave.end_date}</td>
                <td className="p-3">
                  <span className={`px-2 py-1 rounded text-sm ${
                    leave.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
                    leave.status === 'REJECTED' ? 'bg-red-100 text-red-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {leave.status}
                  </span>
                </td>
                <td className="p-3">
                  {leave.status === 'PENDING' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => router.push(`/dashboard/leaves/${leave.id}`)}
                        className="px-3 py-1 bg-black text-white rounded-lg text-sm hover:bg-gray-800 transition font-medium"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => {
                          if (confirm('Are you sure you want to cancel this leave request?')) {
                            cancelLeave.mutate(leave.id)
                          }
                        }}
                        className="px-3 py-1 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700 transition font-medium"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                  {leave.status !== 'PENDING' && (
                    <button
                      onClick={() => router.push(`/dashboard/leaves/${leave.id}`)}
                      className="px-3 py-1 bg-gray-600 text-white rounded-lg text-sm hover:bg-gray-700 transition font-medium"
                    >
                      View
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      )}

      <div className="flex justify-between items-center mt-4">
        <button
          onClick={() => setPage(p => Math.max(1, p - 1))}
          disabled={page === 1}
          className="px-4 py-2 border rounded disabled:opacity-50"
        >
          Previous
        </button>
        <span>Page {page}</span>
        <button
          onClick={() => setPage(p => p + 1)}
          disabled={!data?.next}
          className="px-4 py-2 border rounded disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  )
}
