import React from "react";
import type { Team, TeamUser } from "@/interface";
import { Users, Link as LinkIcon, Trash2, UserPlus, Edit } from "lucide-react";

interface TeamCardProps {
  team: Team;
  currentUser: { id: number; role?: string } | null;
  onDelete: (teamId: number) => void;
  onAddUsers: (teamId: number) => void;
  onUpdatePermissions: (teamId: number, user: TeamUser) => void;
  onShowTasks: (teamId: number, teamName: string) => void;
}

const TeamCard: React.FC<TeamCardProps> = ({
  team,
  currentUser,
  onDelete,
  onAddUsers,
  onUpdatePermissions,
  onShowTasks,
}) => {
  const isSuperAdmin = currentUser?.role === "superadmin";
  const canManageTeam = isSuperAdmin || team.created_by === currentUser?.id;

  return (
    <article
      className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 hover:bg-gray-50 transition-colors duration-200 cursor-pointer"
      role="button"
      aria-label={`View tasks for ${team.name}`}
      onClick={() => onShowTasks(team.id, team.name)}
    >
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-semibold text-base text-gray-900">{team.name}</h3>
        {canManageTeam && (
          <button
            onClick={(e) => {
              e.stopPropagation(); // Prevent triggering onShowTasks
              onDelete(team.id);
            }}
            className="p-2 rounded-md bg-rose-200 text-red transition focus:outline-none focus:ring-2 focus:ring-red"
            aria-label="Jamoani o‘chirish"
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>
      <div className="space-y-2 text-sm text-gray-600">
        <div className="flex items-center gap-2">
          <LinkIcon size={16} className="text-gray-600" />
          <a
            href={team.link}
            target="_blank"
            rel="noopener noreferrer"
            className="text-purple-600 hover:underline"
            onClick={(e) => e.stopPropagation()} // Prevent triggering onShowTasks
          >
            {team.link}
          </a>
        </div>
        <div className="flex items-center gap-2">
          <Users size={16} className="text-gray-600" />
          <span>
            {team.users.length > 0
              ? team.users.map((u) => u.name).join(", ")
              : "No users"}
          </span>
        </div>
        {team.users.length > 0 && (
          <div className="mt-2">
            <h4 className="text-sm font-medium text-gray-900">Users:</h4>
            <ul className="list-disc pl-5 text-sm">
              {team.users.map((user) => (
                <li key={user.id} className="flex items-center justify-between">
                  <span>
                    {user.name} ({user.role})
                  </span>
                  {canManageTeam && (
                    <div className="flex gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation(); // Prevent triggering onShowTasks
                          onUpdatePermissions(team.id, user);
                        }}
                        className="text-purple-600 hover:underline focus:outline-none focus:ring-2 focus:ring-purple-600"
                        aria-label={`Update permissions for ${user.name}`}
                      >
                        <Edit size={16} />
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
        {canManageTeam && (
          <div className="flex justify-end mt-2">
            <button
              onClick={(e) => {
                e.stopPropagation(); // Prevent triggering onShowTasks
                onAddUsers(team.id);
              }}
              className="p-2 rounded-md bg-purple-100 hover:bg-purple-200 text-purple-600 transition focus:outline-none focus:ring-2 focus:ring-purple-600"
              aria-label="Foydalanuvchi qo‘shish"
            >
              <UserPlus size={16} />
            </button>
          </div>
        )}
      </div>
    </article>
  );
};

export default TeamCard;