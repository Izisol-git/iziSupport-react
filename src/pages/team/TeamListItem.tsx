import React, {useState} from "react";
import type {Team, TeamUser} from "@/interface";
import {Users, Link as LinkIcon, Trash2, UserPlus, Edit, ChevronDown, ChevronUp} from "lucide-react";
import {useAuth} from "@/context/AuthContext.tsx";
import {useTheme} from "@/context/ThemeContext.tsx";

interface TeamListItemProps {
    team: Team,
    currentUser: { id: number; role?: string } | null,
    onDelete: (teamId: number) => void,
    onAddUsers: (teamId: number) => void,
    onUpdatePermissions: (teamId: number, user: TeamUser) => void,
    onShowTasks: (teamId: number, teamName: string) => void,
    isSelected: boolean,
    isExpanded: number | null,
    setSelectedUsers: (value: TeamUser[]) => void,
    showDiscussionModal: boolean,
    setShowDiscussionModal: (value: boolean) => void,
    // ❗ TO‘G‘RI TURI SHU
    setIsExpanded: React.Dispatch<React.SetStateAction<number | null>>;
}

const TeamListItem: React.FC<TeamListItemProps> = ({
                                                       team,
                                                       currentUser,
                                                       onDelete,
                                                       onAddUsers,
                                                       onUpdatePermissions,
                                                       onShowTasks,
                                                       isSelected,
                                                       setSelectedUsers,
                                                       setShowDiscussionModal,
                                                       showDiscussionModal,
                                                       isExpanded,
                                                       setIsExpanded
                                                   }) => {
    const isSuperAdmin = currentUser?.role === "superadmin";
    const canManageTeam = isSuperAdmin || team.created_by === currentUser?.id;
    const {discussion} = useAuth()
    const {theme} = useTheme();


    const teamData = discussion.unread_count.discussion.teams.find(
        (obj) => Number(obj.team_id) === Number(team?.id)
    );


    return (
        <div
            className={`p-4 border-b   border-gray-100 cursor-pointer hover:bg-gray-50 dark:hover:bg-indigo-100 group   ${
                isSelected ? "bg-indigo-100 border-r-2 border-r-blue  " : ""
            }`}
            onClick={() => {
                onShowTasks(team.id, team.name);
                setIsExpanded(prev => prev === team.id ? null : team.id
                );
                setSelectedUsers(team.users);
                setShowDiscussionModal(false)
                localStorage.setItem('team_id', String(team.id))
            }}
            role="region"
            aria-label={`Team ${team.name}`}
        >
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3  ">
                    <div
                        className="w-10 h-10 rounded-full bg-gradient-to-tl from-red-200 to-blue-300 flex items-center justify-center text-white text-sm font-medium">
                        {team.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0 ">
                        <p className={`text-sm font-medium  group-hover:text-gray-900 text-gray-900 truncate ${isSelected ? '' : 'dark:text-gray-300'}`}>{team.name}</p>
                        <div
                            className={`flex items-center gap-2 text-sm   dark:text-gray-300 text-gray-900 group-hover:text-gray-900 ${isSelected ? '' : 'text-gray-900'}`}>
                            <Users  className={isSelected ? 'text-gray-900' : ''}  size={14}/>
                            <span className={isSelected ? 'text-gray-900' : ''}>{team.users.length} members</span>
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
                                <UserPlus size={16}/>
                            </button>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation()
                                    onDelete(team.id)
                                }}
                                className="p-1 rounded-md hover:bg-gray-200 text-rose-600"
                                aria-label="Delete team"
                            >
                                <Trash2 size={16}/>
                            </button>


                            {/*{*/}
                            {/*   discussion.unread_count.discussion.teams.some(obj => obj.team_id ===  team.id) && discussion.unread_count.discussion.total !==0 &&  < div className=" w-6 h-6 bg-teal-500 text-white rounded-full flex items-center justify-center ml-auto ">{discussion.unread_count.discussion.teams.find(obj => obj.team_id ===  team.id).count}</div>*/}
                            {/*}*/}
                        </>
                    )}

                    {teamData && teamData?.count > 0 && (
                        <div
                            className="w-6 h-6 bg-teal-500 text-white rounded-full flex items-center justify-center ml-auto">
                            {teamData?.count}
                        </div>
                    )}
                    {isExpanded === team?.id ?
                        <ChevronUp className={`${theme === 'dark'   ?   `${isSelected ? 'text-black' : ' text-white'} group-hover:text-black `:'text-black '}   `} size={16}/>
                        :
                        <ChevronDown className={`${theme === 'dark'   ? `${isSelected ? 'text-black' : ' text-white'} group-hover:text-black `:'text-black '}  `} size={16}/>}
                </div>
            </div>
            {isExpanded === team?.id && (
                <div className="mt-4 space-y-2 text-sm text-gray-600">
                    <div className="flex items-center gap-2 break-all whitespace-normal ">
                        <LinkIcon size={16} className="text-gray-600"/>
                        <a
                            href={team.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue hover:underline "
                        >
                            {team.link}
                        </a>
                    </div>
                    {team.users.length > 0 && (
                        <div>
                            <h4 className="text-sm font-medium text-gray-900 mb-1">Members:</h4>
                            <ul className="space-y-1">
                                {team.users.map((user: any) => (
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
                                                <Edit size={14}/>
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