import React, { useState } from "react";
import type { Team, TeamUser } from "@/interface";
import { Users, Link as LinkIcon, Trash2, UserPlus, Edit, ChevronDown, ChevronUp } from "lucide-react";

interface TeamListItemProps {
  team: Team;
  currentUser: { id: number; role?: string } | null;
  onDelete: (teamId: number) => void;
  onAddUsers: (teamId: number) => void;
  onUpdatePermissions: (teamId: number, user: TeamUser) => void;
  onShowTasks: (teamId: number, teamName: string) => void;
  isSelected: boolean;
}

const TeamListItem: React.FC<TeamListItemProps> = ({
  team,
  currentUser,
  onDelete,
  onAddUsers,
  onUpdatePermissions,
  onShowTasks,
  isSelected,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const isSuperAdmin = currentUser?.role === "superadmin";
  const canManageTeam = isSuperAdmin || team.created_by === currentUser?.id; 
  return (
    <div
      className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 ${
        isSelected ? "bg-indigo-100 border-r-2 border-r-blue" : ""
      }`}
      onClick={() => {
        onShowTasks(team.id, team.name);
        setIsExpanded(!isExpanded);
      }}
      role="region"
      aria-label={`Team ${team.name}`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-blue flex items-center justify-center text-white text-sm font-medium">
            {team.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">{team.name}</p>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Users size={14} />
              <span>{team.users.length} members</span>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {canManageTeam && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onAddUsers(team.id);
                }}
                className="p-1 rounded-md hover:bg-gray-200 text-gray-600"
                aria-label="Add users"
              >
                <UserPlus size={16} />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onDelete(team.id)
                }}
                className="p-1 rounded-md hover:bg-gray-200 text-rose-600"
                aria-label="Delete team"
              >
                <Trash2 size={16} />
              </button>
            </>
          )}
          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
      </div>
      {isExpanded && (
        <div className="mt-4 space-y-2 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <LinkIcon size={16} className="text-gray-600" />
            <a
              href={team.link}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue hover:underline"
            >
              {team.link}
            </a>
          </div>
          {team.users.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-1">Members:</h4>
              <ul className="space-y-1">
                {team.users.map((user) => (
                  <li key={user.id} className="flex items-center justify-between">
                    <span>
                      {user.name} ({user.role})
                    </span>
                    {canManageTeam && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpdatePermissions(team.id, user);
                        }}
                        className="p-1 rounded-md hover:bg-gray-200 text-blue"
                        aria-label={`Edit permissions for ${user.name}`}
                      >
                        <Edit size={14} />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TeamListItem;