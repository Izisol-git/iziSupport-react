import React, { useState } from "react";
import type { FormEvent } from "react";
import { toast } from "react-toastify";
import axios from "axios";
import type { Task } from "@/interface";

interface UpdateTaskModalProps {
  task: Task;
  token: string;
  onClose: () => void;
  onTaskUpdated: () => void;
}

const UpdateTaskModal: React.FC<UpdateTaskModalProps> = ({
  task,
  token,
  onClose,
  onTaskUpdated,
}) => {
  const [name, setName] = useState(task.name);
  const [description, setDescription] = useState(task.description);
  const [startDate, setStartDate] = useState(
    new Date(task.start_date).toISOString().split("T")[0]
  );
  const [endDate, setEndDate] = useState(
    new Date(task.end_date).toISOString().split("T")[0]
  );
  const [completed, setCompleted] = useState(task.completed);
  const [loading, setLoading] = useState(false);
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !description.trim() || !startDate || !endDate) {
      toast.error("All fields are required");
      return;
    }
    setLoading(true);
    try {
      await axios.put(
        `${import.meta.env.VITE_API_URL}/tasks/${task.id}`,
        {
          team_id: task.team_id,
          name,
          description,
          start_date: startDate,
          end_date: endDate,
          completed,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        }
      );
      toast.success("Task updated successfully!");
      onTaskUpdated();
      onClose();
    } catch (err) {
      console.error("Error updating task:", err);
      toast.error("Failed to update task");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg w-full max-w-md shadow-md p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Update Task #{task.id}</h2>
          <button
            onClick={onClose}
            className="text-gray-600 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue rounded p-1"
            aria-label="Close modal"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700">
              Task Name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 p-2 w-full border rounded bg-white text-gray-900 border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue"
              placeholder="Enter task name"
              disabled={loading}
            />
          </div>
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700">
              Description
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 p-2 w-full border rounded bg-white text-gray-900 border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue"
              placeholder="Enter task description"
              rows={4}
              disabled={loading}
            />
          </div>
          <div>
            <label htmlFor="startDate" className="block text-sm font-medium text-gray-700">
              Start Date
            </label>
            <input
              id="startDate"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="mt-1 p-2 w-full border rounded bg-white text-gray-900 border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue"
              disabled={loading}
            />
          </div>
          <div>
            <label htmlFor="endDate" className="block text-sm font-medium text-gray-700">
              End Date
            </label>
            <input
              id="endDate"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="mt-1 p-2 w-full border rounded bg-white text-gray-900 border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue"
              disabled={loading}
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              id="completed"
              type="checkbox"
              checked={completed}
              onChange={(e) => setCompleted(e.target.checked)}
              className="h-4 w-4 text-blue focus:ring-blue border-gray-300 rounded"
              disabled={loading}
            />
            <label htmlFor="completed" className="text-sm font-medium text-gray-700">
              Completed
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium bg-gray-200 text-gray-600 rounded hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-blue"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium bg-blue text-white rounded hover:bg-blue focus:outline-none focus:ring-2 focus:ring-blue disabled:bg-blue"
              disabled={loading}
            >
              {loading ? (
                <svg className="animate-spin h-5 w-5 mr-3 inline-block" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v8H4z"
                  />
                </svg>
              ) : null}
              {loading ? "" : "Update Task"}
              
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UpdateTaskModal;