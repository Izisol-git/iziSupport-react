import React, {useEffect, useState} from "react";
import type {FormEvent} from "react";
import {toast} from "react-toastify";
import axios from "axios";
import type {Task, User} from "@/interface";
import {Search} from "lucide-react";

interface UpdateTaskModalProps {
    task: Task;
    token: string;
    onClose: () => void;
    onTaskUpdated: () => void;
    teamId:number;
}

const UpdateTaskModal: React.FC<UpdateTaskModalProps> = ({
                                                             task,
                                                             token,
                                                             onClose,
                                                             onTaskUpdated,
                                                             teamId
                                                         }) => {
    const [name, setName] = useState(task.name);
    const [description, setDescription] = useState(task.description);
    const [startDate, setStartDate] = useState(
        new Date(task.start_date).toISOString().split("T")[0]
    );
    const [endDate, setEndDate] = useState(
        new Date(task.end_date).toISOString().split("T")[0]
    );
    // const [completed, setCompleted] = useState(task.completed);
    const [loading, setLoading] = useState(false);


    const [selectedUserIds, setSelectedUserIds] = useState<number[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [fetchingUsers, setFetchingUsers] = useState(true);
    const [users, setUsers] = useState<User[]>([]);

    const filteredUsers = users?.filter((user) =>
        user.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleUserSelect = (userId: number) => {
        setSelectedUserIds((prev) =>
            prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
        );
    };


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


    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const res = await axios.get(`${import.meta.env.VITE_API_URL}/teams/${teamId}/users`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        Accept: "application/json",
                    },
                });
                setUsers(res.data.users || []);
                console.log(res.data.users);
            } catch (err) {
                console.error("Error fetching users:", err);
                toast.error("Failed to load users");
            } finally {
                setFetchingUsers(false);
            }
        };
        fetchUsers();
    }, [token]);


    return (
        <div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 !m-0"
            onClick={onClose}
        >
            <div
                className="bg-white dark:bg-bgDarkTwo rounded-lg w-full max-w-md shadow-md p-6 max-h-[90dvh] overflow-y-scroll"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-300">Update Task #{task.id}</h2>
                    <button
                        onClick={onClose}
                        className="text-gray-600 dark:text-gray-300 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue rounded p-1"
                        aria-label="Close modal"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                  d="M6 18L18 6M6 6l12 12"/>
                        </svg>
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Task Name
                        </label>
                        <input
                            id="name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="mt-1 p-2 w-full border rounded bg-white dark:bg-[#B7B7B7] text-gray-900 border-gray-200 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue"
                            placeholder="Enter task name"
                            disabled={loading}
                        />
                    </div>

                    <div>
                        <label htmlFor="description"
                               className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Description
                        </label>
                        <textarea
                            id="description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="mt-1 p-2 w-full border rounded bg-white dark:bg-[#B7B7B7] text-gray-900 border-gray-200 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue"
                            placeholder="Enter task description"
                            rows={4}
                            disabled={loading}
                        />
                    </div>

                    <div>
                        <label htmlFor="startDate"
                               className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Start Date
                        </label>
                        <input
                            id="startDate"
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="mt-1 p-2 w-full border rounded bg-white dark:bg-[#B7B7B7] text-gray-900 border-gray-200 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue"
                            disabled={loading}
                        />
                    </div>

                    <div>
                        <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            End Date
                        </label>
                        <input
                            id="endDate"
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="mt-1 p-2 w-full border rounded bg-white dark:bg-[#B7B7B7] text-gray-900 border-gray-200 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue"
                            disabled={loading}
                        />
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="w-full">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Select
                                Users</label>
                            <div className="relative">
                                <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400"/>
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="mb-2 p-2 pl-10 w-full border rounded bg-white dark:bg-[#B7B7B7] dark:placeholder-gray-700 text-gray-900 border-gray-200 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Search users..."
                                    disabled={loading || fetchingUsers}
                                />
                            </div>
                            {fetchingUsers ? (
                                <div className="flex justify-center py-2">
                                    <div
                                        className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-blue-600"></div>
                                </div>
                            ) : filteredUsers.length === 0 ? (
                                <p className="text-sm text-gray-500 dark:text-gray-300">No users found</p>
                            ) : (
                                <div
                                    className="max-h-40 overflow-y-auto border border-gray-200 dark:border-gray-600 rounded dark:bg-bgDarkTwo">
                                    {filteredUsers.map((user) => (
                                        <div key={user.id}
                                             className="flex items-center p-2 hover:bg-gray-100 dark:hover:bg-gray-700">
                                            <input
                                                type="checkbox"
                                                id={`user-${user.id}`}
                                                checked={selectedUserIds.includes(Number(user.id))}
                                                onChange={() => handleUserSelect(Number(user.id))}
                                                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-gray-600 rounded"
                                                disabled={loading}
                                            />
                                            <label htmlFor={`user-${user.id}`}
                                                   className="ml-2 text-sm text-gray-900 dark:text-gray-300">
                                                {user.name} ({user.role})
                                            </label>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium bg-gray-200 dark:bg-bgDarkTwo text-gray-600 dark:text-gray-300 rounded hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-blue"
                            disabled={loading}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 text-sm font-medium bg-teal-500 text-white rounded hover:bg-blue focus:outline-none focus:ring-2 focus:ring-blue disabled:bg-blue"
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