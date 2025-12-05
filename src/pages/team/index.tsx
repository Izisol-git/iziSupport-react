
import {useState, useEffect, useRef} from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useAuth } from "@/context/AuthContext";
import TeamListItem from "./TeamListItem";
import AddTeamModal from "@/components/team/AddTeamModal";
import AddUsersModal from "@/components/team/AddUsersModal";
import UpdatePermissionsModal from "@/components/team/UpdatePermissionsModal";
import TaskListModal from "./TaskListModal";
import type { TeamProps, TeamUser, TeamResponse } from "@/interface";
import { Plus, Search } from "lucide-react";


const Team = () => {
  const { token, user, logout } = useAuth();
  const [teams, setTeams] = useState<TeamProps[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddTeamModal, setShowAddTeamModal] = useState(false);
  const [showAddUsersModal, setShowAddUsersModal] = useState(false);
  const [showUpdatePermissionsModal, setShowUpdatePermissionsModal] = useState(false);
  const [showTaskListModal, setShowTaskListModal] = useState(false);
  const [selectedTeamId, setSelectedTeamId] = useState<number | null>(null);
  const [selectedTeamName, setSelectedTeamName] = useState<string>("");
  const [selectedUser, setSelectedUser] = useState<TeamUser | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTeamId, setDeleteTeamId] = useState<number | null>(null);
  const scrollChatRef = useRef<HTMLDivElement | null>(null);
  const [selectedUsers, setSelectedUsers] = useState<TeamUser[] | null >([]);
  const [showDiscussionModal, setShowDiscussionModal] = useState(false);
  const [isExpanded, setIsExpanded] = useState<number | null>(null);




  const api = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}`,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
  });

  const fetchTeams = async () => {
    if (!token) {
      toast.error("Authentication token is missing");
      return;
    }
    setLoading(true);
    try {
      const res = await api.get<TeamResponse>(`/${user?.role === "user" ? "teams/my-teams" : "teams"}`);
      setTeams(res.data.teams.data);

      if (res.status === 202) {
        toast.info('Ticket qabul qilindi, lekin qo\'shimcha tekshiruv talab qilinadi.');
      }
      if (res.status === 204) {
        toast.warning('Ticket qabul qilindi, lekin hech qanday kontent qaytarilmadi.');
      }
      if (res.status >= 400 && res.status < 500) {
        toast.error('Ticket yaratishda mijoz xatosi yuz berdi.');
      }
      if (res.status >= 500) {
        toast.error('Serverda ticket yaratishda xatolik yuz berdi.');
      }
      if (res.status === 304) {
        toast.info('Ticket yaratishda o\'zgartirishlar saqlanmadi (304 Not Modified).');
      }
      if (res.status === 301 || res.status === 302) {
        toast.info('Ticket yaratishda yo\'naltirish yuz berdi.');
      }
      if (res.status === 403) {
        toast.error('Ticket yaratishda ruxsat rad etildi (403 Forbidden).');
      }
      if (res.status === 401) {
        logout();
        toast.error('Ticket yaratishda avtorizatsiya xatosi (401 Unauthorized).');
      }
    } catch (error) {
      console.error("Error fetching teams:", error);
      toast.error("Failed to load teams");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) return;
    fetchTeams();
  }, [token]);

  const handleDeleteTeam = async (teamId: number) => {
    if (!token) {
      toast.error("Authentication token is missing");
      return;
    }
    setLoading(true);
    try {
      await api.delete(`/teams/${teamId}`);
      setTeams(teams.filter((team) => team.id !== teamId));
      toast.success("Team deleted successfully!");
    } catch (err) {
      console.error("Error deleting team:", err);
      toast.error("Failed to delete team");
    } finally {
      setLoading(false);
      setShowDeleteModal(false);
      setDeleteTeamId(null);
    }
  };
  const handleAddUsers = (teamId: number) => {
    setSelectedTeamId(teamId);
    setShowAddUsersModal(true);
  };
  const handleUpdatePermissions = (teamId: number, user: TeamUser) => {
    setSelectedTeamId(teamId);
    setSelectedUser(user);
    setShowUpdatePermissionsModal(true);
  };
  const handleShowTasks = (teamId: number, teamName: string) => {
    setSelectedTeamId(teamId);
    setSelectedTeamName(teamName);
    setShowTaskListModal(true);
  };

  const filteredTeams = teams.filter((team) =>
    team.name.toLowerCase().includes(searchQuery.toLowerCase())
  );


  const scrollBottom = () => {
    const chat = scrollChatRef.current
    if (chat) {
      chat.scrollTop = chat.scrollHeight
    }
  }

  return (
    <div className="flex h-[calc(100dvh-120px)] bg-gray-50 rounded-[ ] ">
      <div className="w-80 bg-white  border-r border-gray-200 flex flex-col dark:bg-bgDarkTwo">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-300">Teams</h1>
            {user && user.role === "superadmin" && (
              <button
                onClick={() => setShowAddTeamModal(true)}
                className="p-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600"
                aria-label="Create Team"
              >
                <Plus size={16} />
              </button>
            )}
          </div>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400 dark:text-gray-100" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search teams..."
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue dark:bg-[#B7B7B7] dark:border-[#B7B7B7] dark:placeholder-gray-700"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex justify-center py-4">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue"></div>
            </div>
          ) : filteredTeams.length === 0 ? (
            <p className="text-center text-gray-400 py-6 text-sm">No teams available</p>
          ) : (
            filteredTeams.map((team) => (
              <TeamListItem
                key={team.id}
                team={team}
                currentUser={user ? { id: Number(user.id), role: user.name } : null}
                setIsExpanded={(val:number)=>setIsExpanded(val)}
                isExpanded={isExpanded}
                onDelete={() => {
                  setDeleteTeamId(team.id);
                  setShowDeleteModal(true);
                }}
                onAddUsers={handleAddUsers}
                onUpdatePermissions={handleUpdatePermissions}
                onShowTasks={handleShowTasks}
                isSelected={selectedTeamId === team.id}
                setSelectedUsers={(value:TeamUser[])=> {
                  setSelectedUsers(value)
                  console.log(value)
                }}
                setShowDiscussionModal={(val:boolean)=>setShowDiscussionModal(val)}
                showDiscussionModal={showDiscussionModal}
              />
            ))
          )}
        </div>
      </div>
      <div ref={scrollChatRef} className="flex-1 flex flex-col h-full  overflow-y-scroll dark:bg-bgDarkTwo">
        {showAddTeamModal && (
          <AddTeamModal
            onClose={() => setShowAddTeamModal(false)}
            onTeamCreated={fetchTeams}
            token={token || ""}
          />
        )}
        {showAddUsersModal && selectedTeamId && (
          <AddUsersModal
            teamId={selectedTeamId}
            onClose={() => setShowAddUsersModal(false)}
            onUsersAdded={fetchTeams}
            token={token || ""}
          />
        )}
        {showUpdatePermissionsModal && selectedTeamId && selectedUser && (
          <UpdatePermissionsModal
            teamId={selectedTeamId}
            user={selectedUser}
            onClose={() => setShowUpdatePermissionsModal(false)}
            onPermissionsUpdated={fetchTeams}
            token={token || ""}
          />
        )}
        {showTaskListModal && selectedTeamId && (
          <TaskListModal
            teamId={selectedTeamId}
            teamName={selectedTeamName}
            token={token || ""}
            currentUser={user ? { id: Number(user.id), role: user.name } : null}
            onClose={() => setShowTaskListModal(false)}
            scrollBottom={scrollBottom}
            selectedUsers={selectedUsers}
            showDiscussionModal={showDiscussionModal}
            setShowDiscussionModal={(val)=>setShowDiscussionModal(val)}


          />
        )}
        {showDeleteModal && deleteTeamId && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 "
            role="dialog"
            aria-labelledby="delete-modal-title"
            aria-modal="true"
          >
            <div className="bg-white rounded-lg p-6 max-w-sm w-full shadow-md">
              <div className="flex justify-between items-center mb-4">
                <h3 id="delete-modal-title" className="text-xl font-semibold text-gray-900">
                  Delete Team
                </h3>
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
                Are you sure you want to delete team #{deleteTeamId}?
              </p>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="px-4 py-2 text-sm font-medium bg-gray-200 text-gray-600 rounded hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-blue"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDeleteTeam(deleteTeamId)}
                  className="px-4 py-2 text-sm font-medium bg-rose-600 text-white rounded hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-600"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
        {!selectedTeamId && (
          <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
            Select a team to view details
          </div>
        )}
      </div>
    </div>
  );
};

export default Team;


