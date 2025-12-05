import React, { useState } from "react";
import type { FormEvent } from "react";
import { toast } from "react-toastify";
import axios from "axios";
import type { TeamUser } from "@/interface";

interface UpdatePermissionsModalProps {
  teamId: number;
  user: TeamUser;
  onClose: () => void;
  onPermissionsUpdated: () => void;
  token: string;
}

const UpdatePermissionsModal: React.FC<UpdatePermissionsModalProps> = ({
  teamId,
  user,
  onClose,
  onPermissionsUpdated,
  token,
}) => {
  const [canCreateTasks, setCanCreateTasks] = useState<boolean>(!!user.pivot?.can_create_tasks);
  const [canEditTasks, setCanEditTasks] = useState<boolean>(!!user.pivot?.can_edit_tasks);
  const [canDeleteTasks, setCanDeleteTasks] = useState<boolean>(!!user.pivot?.can_delete_tasks);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) {
      toast.error("Authentication token is missing");
      return;
    }

    setLoading(true);
    try {
      await axios.put(
        `${import.meta.env.VITE_API_URL}/teams/${teamId}/users/${user.id}/permissions`,
        {
          can_create_tasks: canCreateTasks,
          can_edit_tasks: canEditTasks,
          can_delete_tasks: canDeleteTasks,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        }
      );

      toast.success("Permissions updated successfully!");
      onPermissionsUpdated();
      onClose();
    } catch (err: any) {
      console.error("Error updating permissions:", err);
      const errorMessage = err.response?.data?.message || "Failed to update permissions";
      toast.error(errorMessage);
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
          <h2 className="text-xl font-semibold text-gray-900">
            Update Permissions for {user.name}
          </h2>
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
          <div className="flex items-center gap-2">
            <input
              id="canCreateTasks"
              type="checkbox"
              checked={canCreateTasks}
              onChange={(e) => setCanCreateTasks(e.target.checked)}
              className="h-4 w-4 text-blue focus:ring-blue border-gray-300 rounded"
              disabled={loading}
            />
            <label htmlFor="canCreateTasks" className="text-sm font-medium text-gray-700">
              Can Create Tasks
            </label>
          </div>
          <div className="flex items-center gap-2">
            <input
              id="canEditTasks"
              type="checkbox"
              checked={canEditTasks}
              onChange={(e) => setCanEditTasks(e.target.checked)}
              className="h-4 w-4 text-blue focus:ring-blue border-gray-300 rounded"
              disabled={loading}
            />
            <label htmlFor="canEditTasks" className="text-sm font-medium text-gray-700">
              Can Edit Tasks
            </label>
          </div>
          <div className="flex items-center gap-2">
            <input
              id="canDeleteTasks"
              type="checkbox"
              checked={canDeleteTasks}
              onChange={(e) => setCanDeleteTasks(e.target.checked)}
              className="h-4 w-4 text-blue focus:ring-blue border-gray-300 rounded"
              disabled={loading}
            />
            <label htmlFor="canDeleteTasks" className="text-sm font-medium text-gray-700">
              Can Delete Tasks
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
              className="px-4 py-2 text-sm font-medium bg-teal-500 text-white rounded hover:bg-blue focus:outline-none focus:ring-2 focus:ring-blue disabled:bg-blue"
              disabled={loading}
            >
              {loading ? "Updating..." : "Update Permissions"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UpdatePermissionsModal;