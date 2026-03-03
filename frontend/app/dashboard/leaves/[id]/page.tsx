"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { useSession } from "next-auth/react"
import { useState } from "react"
import Form from "next/form"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"

export default function LeaveDetailPage() {
  const params = useParams()
  const router = useRouter()
  const queryClient = useQueryClient()
  const leaveId = params.id
  const { data: session, status } = useSession()
  const email = session?.user?.email
  const accessToken = session?.user?.accessToken

  const [isEditing, setIsEditing] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const { data: leave, isLoading, error: fetchError } = useQuery({
    queryKey: ['leave', leaveId, email],
    queryFn: async () => {
      if (!email || !accessToken) throw new Error('Not authenticated')
      const res = await fetch(`${API_URL}/api/leaves/${leaveId}/?email=${email}`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      })
      if (!res.ok) throw new Error('Failed to fetch leave details')
      return res.json()
    },
    enabled: !!email && !!accessToken
  })

  const updateLeave = useMutation({
    mutationFn: async (formData: FormData) => {
      if (!accessToken) throw new Error('Not authenticated')

      const leave_type = formData.get('leave_type')
      const start_date = formData.get('start_date')
      const end_date = formData.get('end_date')
      const reason = formData.get('reason')

      const res = await fetch(`${API_URL}/api/leaves/${leaveId}/update/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ email, leave_type, start_date, end_date, reason })
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to update leave')
      }
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave', leaveId] })
      queryClient.invalidateQueries({ queryKey: ['leaves'] })
      setSuccess("Leave updated successfully!")
      setError("")
      setIsEditing(false)
    },
    onError: (err: any) => {
      setError(err.message || "Failed to update leave")
      setSuccess("")
    }
  })

  function handleSubmit(formData: FormData) {
    const start = formData.get('start_date') as string
    const end = formData.get('end_date') as string

    if (start && end) {
      const startDate = new Date(start)
      const endDate = new Date(end)
      const today = new Date()
      today.setHours(0, 0, 0, 0)

      if (startDate < today) {
        setError("Start date cannot be in the past")
        return
      }

      if (endDate < startDate) {
        setError("End date must be after or equal to start date")
        return
      }

      const diffDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1
      if (diffDays > 3) {
        setError("Leave duration cannot exceed 3 consecutive days")
        return
      }
    }

    updateLeave.mutate(formData)
  }

  if (status === "loading") return <div className="p-6">Loading...</div>
  if (isLoading) return <div className="p-6">Loading...</div>
  if (fetchError) return <div className="p-6 text-red-500">Error loading leave details</div>

  const canEdit = leave.status === 'PENDING'

  return (
    <div>
      <Link href="/dashboard/leaves" className="text-blue-500 mb-4 inline-block">&larr; Back to Leaves</Link>

      <h1 className="text-2xl font-bold mb-6">Leave Request #{leave.id}</h1>

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm mb-4">
          {success}
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-4">
          {error}
        </div>
      )}

      {isEditing && canEdit ? (
        <div className="border rounded-lg p-6">
          <Form action={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Leave Type</label>
              <select name="leave_type" defaultValue={leave.leave_type} required className="w-full border rounded-md p-2">
                <option value="SICK">Sick Leave</option>
                <option value="CASUAL">Casual Leave</option>
                <option value="VACATION">Vacation</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Start Date</label>
              <input type="date" name="start_date" defaultValue={leave.start_date} required className="w-full border rounded-md p-2" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">End Date</label>
              <input type="date" name="end_date" defaultValue={leave.end_date} required className="w-full border rounded-md p-2" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Reason</label>
              <textarea name="reason" defaultValue={leave.reason || ''} required rows={4} className="w-full border rounded-md p-2" />
            </div>

            <div className="flex gap-2">
              <button type="submit" className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800">
                Save Changes
              </button>
              <button type="button" onClick={() => setIsEditing(false)} className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300">
                Cancel
              </button>
            </div>
          </Form>
        </div>
      ) : (
        <div className="border rounded-lg p-6 space-y-4">
          <div>
            <label className="font-semibold">Leave Type:</label>
            <p>{leave.leave_type}</p>
          </div>

          <div>
            <label className="font-semibold">Start Date:</label>
            <p>{leave.start_date}</p>
          </div>

          <div>
            <label className="font-semibold">End Date:</label>
            <p>{leave.end_date}</p>
          </div>

          <div>
            <label className="font-semibold">Reason:</label>
            <p>{leave.reason || 'N/A'}</p>
          </div>

          <div>
            <label className="font-semibold">Status:</label>
            <p>
              <span className={`px-2 py-1 rounded text-sm ${
                leave.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
                leave.status === 'REJECTED' ? 'bg-red-100 text-red-800' :
                'bg-yellow-100 text-yellow-800'
              }`}>
                {leave.status}
              </span>
            </p>
          </div>

          <div>
            <label className="font-semibold">Applied At:</label>
            <p>{new Date(leave.applied_at).toLocaleString()}</p>
          </div>

          {canEdit && (
            <button
              onClick={() => setIsEditing(true)}
              className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 mt-4"
            >
              Edit Leave
            </button>
          )}
        </div>
      )}
    </div>
  )
}
