import React from "react";
import type { Ticket, Status } from "@/interface";
import TicketCard from "./TicketCard";

interface TicketColumnProps {
  status: Status;
  title: string;
  tickets: Ticket[];
  loading: boolean;
  updatingStatus: Status | null;
  copiedId: number | null;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (status: Status) => void;
  onDragStart: (ticket: Ticket) => void;
  onCopy: (desc: string, id: number) => void;
  onDelete: (id: number) => void;
  onChatOpen: (ticket: Ticket) => void;
  onImageClick: (fileUrl: string | null) => void;
}

const TicketColumn: React.FC<TicketColumnProps> = ({
  status,
  title,
  tickets,
  loading,
  updatingStatus,
  copiedId,
  onDragOver,
  onDrop,
  onDragStart,
  onCopy,
  onDelete,
  onChatOpen,
  onImageClick,
}) => {

  return (
    <section
      key={status}
      onDragOver={onDragOver}
      onDrop={() => onDrop(status)}
      className={`flex-1 min-w-[300px] bg-white  border-r-2 border-t-2 border-b-2  first:border-l-2 p-2 flex flex-col  dark:bg-bgDarkTwo dark:border-none`}
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2 dark:text-gray-300">
          {title}
          <span className="text-sm font-medium text-gray-600 dark:text-gray-300">({tickets?.length})</span>
        </h2>
        {updatingStatus === status && (
          <span className="text-sm font-medium text-purple-600">Yangilanmoqda...</span>
        )}
      </div>
      {tickets?.length === 0 && (
        <p className="text-center text-gray-400 py-6 text-sm">Bu bo‘limda chipta yo‘q</p>
      )}
      <div className="space-y-3 flex-grow overflow-y-auto scrollbar-hide h-screen w1500:h-auto ">
        {tickets?.map((ticket) => (
          <TicketCard
            key={ticket.id}
            ticket={ticket}
            loading={loading}
            copiedId={copiedId}
            onDragStart={onDragStart}
            onCopy={onCopy}
            onDelete={onDelete}
            onChatOpen={onChatOpen}
            onImageClick={onImageClick}
          />
        ))}
      </div>
    </section>
  );
};

export default TicketColumn;