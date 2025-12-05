import React, { useState, useEffect } from "react";
import type { FormEvent } from "react";
import { toast } from "react-toastify";
import axios from "axios";
import type { User } from "@/interface";
import { Search } from "lucide-react";

interface AddUsersModalProps {
  teamId: number;
  onClose: () => void;
  onUsersAdded: () => void;
  token: string;
}

const AddUsersModal: React.FC<AddUsersModalProps> = ({ teamId, onClose, onUsersAdded, token }) => {
  const [selectedUserIds, setSelectedUserIds] = useState<number[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetchingUsers, setFetchingUsers] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/users`, {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        });
        setUsers(res.data.users.data || []);
        console.log(res);
      } catch (err) {
        console.error("Error fetching users:", err);
        toast.error("Failed to load users");
      } finally {
        setFetchingUsers(false);
      }
    };
    fetchUsers();
  }, [token]);

  const handleUserSelect = (userId: number) => {
    setSelectedUserIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const filteredUsers = users?.filter((user) =>
    user.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (selectedUserIds.length === 0) {
      toast.error("Select at least one user");
      return;
    }

    setLoading(true);
    try {
      await axios.post(
        `${import.meta.env.VITE_API_URL}/teams/${teamId}/add-users`,
        { user_ids: selectedUserIds },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        }
      );

      toast.success("Users added successfully!");
      onUsersAdded();
      onClose();
    } catch (err) {
      console.error("Error adding users:", err);
      toast.error("Failed to add users");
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
        className="bg-white rounded-lg w-full max-w-md shadow-md p-6 max-h-[80vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Add Users to Team</h2>
          <button
            onClick={onClose}
            className="text-gray-600 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded p-1"
            aria-label="Close modal"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Select Users</label>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="mb-2 p-2 pl-10 w-full border rounded bg-white text-gray-900 border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Search users..."
                disabled={loading || fetchingUsers}
              />
            </div>
            {fetchingUsers ? (
              <div className="flex justify-center py-2">
                <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-blue-600"></div>
              </div>
            ) : filteredUsers.length === 0 ? (
              <p className="text-sm text-gray-500">No users found</p>
            ) : (
              <div className="max-h-40 overflow-y-auto border border-gray-200 rounded">
                {filteredUsers.map((user) => (
                  <div key={user.id} className="flex items-center p-2 hover:bg-gray-100">
                    <input
                      type="checkbox"
                      id={`user-${user.id}`}
                      checked={selectedUserIds.includes(Number(user.id))}
                      onChange={() => handleUserSelect(Number(user.id))}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      disabled={loading}
                    />
                    <label htmlFor={`user-${user.id}`} className="ml-2 text-sm text-gray-900">
                      {user.name} ({user.role})
                    </label>
                  </div>
                ))}
              </div>
            )}
          </div>


          <div className="flex justify-end gap-2">
            <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium bg-gray-200 text-gray-600 rounded hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={loading}
            >
              Cancel
            </button>
            <button
                type="submit"
                className="px-4 py-2 text-sm font-medium bg-blue text-light rounded hover:opacity-80 focus:outline-none focus:ring-2 focus:ring-blue disabled:opacity-50"
                disabled={loading}
            >
              {loading ? "Adding..." : "Add Users"}
            </button>

          </div>
        </form>
      </div>
    </div>
  );
};

export default AddUsersModal;