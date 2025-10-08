import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import type { Task, TaskResponse, Discussion } from "@/interface";
import { Plus, Trash2, Edit, Clock, Send, MessageSquare } from "lucide-react";
import AddTaskModal from "./AddTaskModal";
import UpdateTaskModal from "./updateTaskModal";

interface TaskListModalProps {
  teamId: number;
  teamName: string;
  token: string;
  currentUser: { id: number; role?: string } | null;
  onClose: () => void;
}

interface DiscussionModalProps {
  task: Task;
  teamId: number;
  token: string;
  currentUser: { id: number; role?: string } | null;
  onClose: () => void;
}

const DiscussionModal: React.FC<DiscussionModalProps> = ({
  task,
  teamId,
  token,
  currentUser,
  onClose,
}) => {
  const [discussions, setDiscussions] = useState<Discussion[]>([]);
  const [messageInput, setMessageInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetchingDiscussions, setFetchingDiscussions] = useState(true);
  const api = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}`,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
  });

  const fetchDiscussions = async () => {
    setFetchingDiscussions(true);
    try {
      const res = await api.get(`/discussions/${task.id}?team_id=${teamId}`);
      setDiscussions(res.data.discussions || []);
    } catch (error) {
      console.error("Error fetching discussions:", error);
      toast.error("Failed to load discussions");
    } finally {
      setFetchingDiscussions(false);
    }
  };

  useEffect(() => {
    fetchDiscussions();
  }, [task.id, teamId, token]);

  const handleSendMessage = async () => {
    if (!messageInput.trim()) {
      toast.error("Message cannot be empty");
      return;
    }

    setLoading(true);
    try {
      await api.post(
        "/discussions",
        {
          text: messageInput,
          team_id: teamId,
          task_id: task.id,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      setMessageInput("");
      fetchDiscussions();
      toast.success("Message sent successfully!");
    } catch (err) {
      console.error("Error sending message:", err);
      toast.error("Failed to send message");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-white">
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue rounded-full flex items-center justify-center text-white text-sm font-medium">
              {task.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">{task.name}</h2>
              <p className="text-sm text-gray-500">Task Discussion</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-600 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue rounded p-1"
            aria-label="Close discussion"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {fetchingDiscussions ? (
          <div className="flex justify-center py-4">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue"></div>
          </div>
        ) : discussions.length === 0 ? (
          <p className="text-center text-gray-400 py-6 text-sm">No discussions yet</p>
        ) : (
          discussions.map((discussion) => (
            <div
              key={discussion.id}
              className={`flex ${discussion.user_id === currentUser?.id ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                  discussion.user_id === currentUser?.id ? "bg-blue text-white" : "bg-gray-100 text-gray-900"
                }`}
              >
                <p className="text-sm">{discussion.text}</p>
                <p className="text-xs opacity-75 mt-1">
                  {discussion.user?.name || "Unknown"} • {new Date(discussion.created_at).toLocaleTimeString()}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
      <div className="bg-white border-t border-gray-200 p-4">
        <div className="flex items-center space-x-3">
          <input
            type="text"
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            placeholder="Enter your message"
            className="flex-1 px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue"
            disabled={loading}
          />
          <button
            onClick={handleSendMessage}
            className="p-2 bg-blue text-white rounded-lg hover:bg-blue disabled:bg-blue"
            disabled={loading}
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

const TaskListModal: React.FC<TaskListModalProps> = ({
  teamId,
  teamName,
  token,
  currentUser,
  onClose,
}) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAddTaskModal, setShowAddTaskModal] = useState(false);
  const [showUpdateTaskModal, setShowUpdateTaskModal] = useState(false);
  const [showDiscussionModal, setShowDiscussionModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTaskId, setDeleteTaskId] = useState<number | null>(null);

  const api = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}`,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
  });

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await api.get<TaskResponse>(`/tasks?team_id=${teamId}`);
      setTasks(res.data.tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      toast.error("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [teamId, token]);

  const handleDeleteTask = async (taskId: number) => {
    setLoading(true);
    try {
      await api.delete(`/tasks/${taskId}`);
      setTasks(tasks.filter((task) => task.id !== taskId));
      toast.success("Task deleted successfully!");
    } catch (err) {
      console.error("Error deleting task:", err);
      toast.error("Failed to delete task");
    } finally {
      setLoading(false);
      setShowDeleteModal(false);
      setDeleteTaskId(null);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("uz-UZ", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="flex-1 flex flex-col bg-white">
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue rounded-full flex items-center justify-center text-white text-sm font-medium">
              {teamName.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">{teamName}</h2>
              <p className="text-sm text-gray-500">Team Tasks</p>
            </div>
          </div>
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
      </div>
      {showDiscussionModal && selectedTask && (
        <DiscussionModal
          task={selectedTask}
          teamId={teamId}
          token={token}
          currentUser={currentUser}
          onClose={() => setShowDiscussionModal(false)}
        />
      )}
      {!showDiscussionModal && (
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {currentUser && (currentUser.role === "superadmin" || currentUser.id) && (
            <button
              onClick={() => setShowAddTaskModal(true)}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-blue text-white rounded hover:bg-blue focus:outline-none focus:ring-2 focus:ring-blue mb-4"
            >
              <Plus size={16} />
              Create Task
            </button>
          )}
          {showAddTaskModal && (
            <AddTaskModal
              teamId={teamId}
              token={token}
              onClose={() => setShowAddTaskModal(false)}
              onTaskCreated={fetchTasks}
            />
          )}
          {showUpdateTaskModal && selectedTask && (
            <UpdateTaskModal
              task={selectedTask}
              token={token}
              onClose={() => setShowUpdateTaskModal(false)}
              onTaskUpdated={fetchTasks}
            />
          )}
          {showDeleteModal && deleteTaskId && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 max-w-sm w-full shadow-md">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-semibold text-gray-900">Delete Task</h3>
                  <button
                    onClick={() => setShowDeleteModal(false)}
                    className="text-gray-600 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue rounded p-1"
                    aria-label="Close modal"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <p className="text-gray-600 text-sm mb-4">
                  Are you sure you want to delete task #{deleteTaskId}?
                </p>
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => setShowDeleteModal(false)}
                    className="px-4 py-2 text-sm font-medium bg-gray-200 text-gray-600 rounded hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-blue"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleDeleteTask(deleteTaskId)}
                    className="px-4 py-2 text-sm font-medium bg-rose-600 text-white rounded hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-600"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          )}
          {loading && (
            <div className="flex justify-center py-4">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue"></div>
            </div>
          )}
          {tasks.length === 0 && !loading && (
            <p className="text-center text-gray-400 py-6 text-sm">No tasks available</p>
          )}
          {tasks.map((task) => (
            <div
              key={task.id}
              className="bg-gray-100 p-3 rounded-lg"
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-sm text-gray-900">{task.name}</h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setSelectedTask(task);
                      setShowDiscussionModal(true);
                    }}
                    className="p-1 rounded-md hover:bg-gray-200 text-blue"
                    aria-label="View discussion"
                  >
                    <MessageSquare size={16} />
                  </button>
                  {(currentUser?.role === "superadmin" || task.created_by === currentUser?.id) && (
                    <>
                      <button
                        onClick={() => {
                          setSelectedTask(task);
                          setShowUpdateTaskModal(true);
                        }}
                        className="p-1 rounded-md hover:bg-gray-200 text-blue"
                        aria-label="Edit task"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => {
                          setDeleteTaskId(task.id);
                          setShowDeleteModal(true);
                        }}
                        className="p-1 rounded-md hover:bg-gray-200 text-rose-600"
                        aria-label="Delete task"
                      >
                        <Trash2 size={16} />
                      </button>
                    </>
                  )}
                </div>
              </div>
              <div className="text-xs text-gray-600 space-y-1">
                <p>{task.description}</p>
                <div className="flex items-center gap-2">
                  <Clock size={14} />
                  <span>
                    {formatDate(task.start_date)} - {formatDate(task.end_date)}
                  </span>
                </div>
                <p>Status: {task.completed ? "Completed" : "Not Completed"}</p>
                <p>Created by: {task.creator.name}</p>
                <p>Team: {task.team.name}</p>
              </div>
            </div>
          ))}
          
        </div>
      )}
    </div>
  );
};

export default TaskListModal;