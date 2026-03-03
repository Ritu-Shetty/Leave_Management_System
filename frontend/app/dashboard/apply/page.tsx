"use client"

import { useState } from "react"
import Form from "next/form"
import { applyLeave } from "../../actions/leave"

export default function NewLeavePage() {
  const [error, setError] = useState("") //for validation errors
  const [success, setSuccess] = useState("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")

  function getDateError(): string {
    if (!startDate || !endDate) return "";

    const start = new Date(startDate);
    const end = new Date(endDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check for past dates
    if (start < today) {
      return "Start date cannot be in the past";
    }
    if (end < today) {
      return "End date cannot be in the past";
    }

    // Check if end date is before start date
    if (end < start) {
      return "End date must be after or equal to start date";
    }

    // Check for maximum 3 consecutive days (inclusive)
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // +1 to include both start and end dates

    if (diffDays > 3) {
      return "Leave duration cannot exceed 3 consecutive days";
    }

    return "";
  }

  async function handleSubmit(formData: FormData) { //when form is submitted
    const dateError = getDateError();
    if (dateError) {
      setError(dateError);
      setSuccess("");
      return;
    }

    const result = await applyLeave(formData) //calls leaves action
    if (result?.error) {
      setError(result.error)
      setSuccess("")
    } else {
      setError("");
      setSuccess("Leave request submitted successfully!");
      setStartDate("");
      setEndDate("");
    }
  }

  const dateError = getDateError();

  return (
    <div className="flex items-start justify-center min-h-screen pt-10 px-4">
      <div className="w-full max-w-2xl">
        <div className="bg-slate-50 rounded-lg shadow-md p-8">
          <h1 className="text-2xl font-bold mb-6">New Leave Request</h1>

          <Form action={handleSubmit} className="space-y-6">
            <fieldset className="border rounded-lg p-6 space-y-4">
              <legend className="text-lg font-semibold px-2">Leave Details</legend>

              <div>
                <label className="block text-sm font-medium mb-2">Leave Type</label>
                <select name="leave_type" required className="w-full border rounded-md p-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent">
                  <option value="">Select leave type</option>
                  <option value="sick">Sick Leave</option>
                  <option value="casual">Casual Leave</option>
                  <option value="vacation">Vacation</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Start Date</label>
                <input
                  type="date"
                  name="start_date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                  className="w-full border rounded-md p-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent" 
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">End Date</label>
                <input
                  type="date"
                  name="end_date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  required
                  className="w-full border rounded-md p-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent" 
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Reason</label>
                <textarea
                  name="reason"
                  required
                  rows={4}
                  className="w-full border rounded-md p-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent" 
                  placeholder="Enter reason for leave"
                />
              </div>

              {dateError && (
                <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded-lg text-sm">
                  {dateError}
                </div>
              )}

              {error && !dateError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                  {error}
                </div>
              )}

              {success && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
                  {success}
                </div>
              )}

              <button
                type="submit"
                disabled={!!dateError}
                className="w-full bg-black text-white rounded-md p-2 font-medium hover:bg-gray-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Submit Leave Request
              </button>
            </fieldset>
          </Form>
        </div>
      </div>
    </div>
  )
}
