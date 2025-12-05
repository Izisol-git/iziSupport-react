import React, {useState} from "react";
import type {FormEvent} from "react";
import {toast} from "react-toastify";
import axios from "axios";
import type {ConversationUser} from "@/interface";
import {useAuth} from "@/context/AuthContext.tsx";
import {useChat} from "@/context/chatContext.tsx";

interface UpdateGroupPermissionsInterface {
    user: ConversationUser;
    onClose: () => void;

}

const UpdateGroupPermissionsModal: React.FC<UpdateGroupPermissionsInterface> = ({
                                                                                user,
                                                                                onClose

}) =>
{
    const [canAddUser, setCanAddUser] = useState<boolean>(!!user.pivot?.can_add_user);
    const [canChangeName, setCanChangeName] = useState<boolean>(!!user.pivot?.can_change_name);
    const [canRemoveUser, setCanRemoveUser] = useState<boolean>(!!user.pivot?.can_remove_user);
    const [loading, setLoading] = useState(false);
    const {token} = useAuth();
    const {state } = useChat()
    const {currentConversation} = state

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!token && currentConversation?.id) {
            toast.error("Authentication token is missing");
            return;
        }

        setLoading(true);
        try {
            await axios.post(
                `${import.meta.env.VITE_API_URL}/conversations/${currentConversation?.id}/permissions/${user?.id}`,
                {
                    can_add_user: canAddUser,
                    can_change_name: canChangeName,
                    can_remove_user: canRemoveUser,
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
                className="bg-white rounded-lg w-full max-w-md shadow-md p-6 dark:bg-bgDarkTwo"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-300">
                        Update Permissions for {user.name}
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-gray-600 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue rounded p-1"
                        aria-label="Close modal"
                    >
                        <svg className="w-5 h-5  dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                  d="M6 18L18 6M6 6l12 12"/>
                        </svg>
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="flex items-center gap-2">
                        <input
                            id="canCreateTasks"
                            type="checkbox"
                            checked={canAddUser}
                            onChange={(e) => setCanAddUser(e.target.checked)}
                            className="h-4 w-4 text-blue focus:ring-blue border-gray-300 rounded"
                            disabled={loading}
                        />
                        <label htmlFor="canCreateTasks" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            can add user
                        </label>
                    </div>
                    <div className="flex items-center gap-2">
                        <input
                            id="canEditTasks"
                            type="checkbox"
                            checked={canChangeName}
                            onChange={(e) => setCanChangeName(e.target.checked)}
                            className="h-4 w-4 text-blue focus:ring-blue border-gray-300 rounded"
                            disabled={loading}
                        />
                        <label htmlFor="canEditTasks" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            can change name
                        </label>
                    </div>
                    <div className="flex items-center gap-2">
                        <input
                            id="canDeleteTasks"
                            type="checkbox"
                            checked={canRemoveUser}
                            onChange={(e) => setCanRemoveUser(e.target.checked)}
                            className="h-4 w-4 text-blue focus:ring-blue border-gray-300 rounded"
                            disabled={loading}
                        />
                        <label htmlFor="canDeleteTasks" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                           can remove user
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
}
;

export default UpdateGroupPermissionsModal;