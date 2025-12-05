// src/components/TicketCard.tsx
import React from "react";
import {
  Hash,
  UserIcon,
  Tag,
  Building,
  FileText,
  MessageSquare,
  Trash2,
  Check,
  Copy,
  File,
  Clock,
} from "lucide-react";
import type { Ticket } from "@/interface";

interface TicketCardProps {
  ticket: Ticket;
  loading: boolean;
  copiedId: number | null;
  onDragStart: (ticket: Ticket) => void;
  onCopy: (desc: string, id: number) => void;
  onDelete: (id: number) => void;
  onChatOpen: (ticket: Ticket) => void;
  onImageClick: (fileUrl: string | null) => void;
}

const formatRelativeTime = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diff < 60) return `${diff} soniya oldin`;
  if (diff < 3600) return `${Math.floor(diff / 60)} daqiqa oldin`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} soat oldin`;
  if (diff < 604800) return `${Math.floor(diff / 86400)} kun oldin`;
  return date.toLocaleDateString("uz-UZ");
};

const isImageFile = (fileUrl: string | null): boolean => {
  if (!fileUrl) return false;
  const imageExtensions = [".jpg", ".jpeg", ".png", ".gif"];
  return imageExtensions.some((ext) => fileUrl.toLowerCase().endsWith(ext));
};

const TicketCard: React.FC<TicketCardProps> = ({
  ticket,
  loading,
  copiedId,
  onDragStart,
  onCopy,
  onDelete,
  onChatOpen,
  onImageClick,
}) => {
  return (
    <article
      draggable={!loading && ticket.status !== "canceled"}
      onDragStart={() => ticket.status !== "canceled" && onDragStart(ticket)}
      className={`bg-white p-4 rounded-lg shadow-sm border border-gray-200 hover:bg-gray-50 transition-colors duration-200 ${
        ticket.status !== "canceled" ? "cursor-grab active:cursor-grabbing" : "cursor-default"
      } focus:outline-none focus:ring-2 focus:ring-purple-600 dark:bg-[#B7B7B7]`}
      role="button"
      tabIndex={0}
      aria-label={`Ticket ${ticket.id} - ${ticket.category?.name || "Unknown Category"}`}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Hash size={16} className="text-gray-600" />
          <h3 className="font-semibold text-base text-gray-900">
            {ticket.id} - {ticket.category?.name || "Unknown Category"}
          </h3>
        </div>
        <button
          onClick={() => onCopy(ticket.description, ticket.id)}
          className="p-1 rounded hover:bg-gray-200 transition-colors focus:outline-none focus:ring-2 focus:ring-purple-600"
          title="Nusxa olish"
          aria-label="Matnni nusxalash"
        >
          {copiedId === ticket.id ? (
            <Check size={16} className="text-purple-600" />
          ) : (
            <Copy size={16} className="text-gray-600" />
          )}
        </button>
      </div>
      <div className="flex items-center gap-2 mb-4">
        <Clock size={16} className="text-gray-600" />
        <span className="text-xs text-gray-600">{formatRelativeTime(ticket.created_at)}</span>
      </div>
      <div className="space-y-2 text-sm text-gray-600">
        <div className="flex items-center gap-2">
          <UserIcon size={16} className="text-gray-600" />
          <span className="font-medium text-gray-900">{ticket.user?.name || "Unknown User"}</span>
        </div>
        <div className="flex items-center gap-2">
          <Tag size={16} className="text-gray-600" />
          <span>{ticket.category?.name || "Unknown Category"}</span>
        </div>
        <div className="flex items-center gap-2">
          <Building size={16} className="text-gray-600" />
          <span>{ticket.department?.name || "Unknown Department"}</span>
        </div>
        {/* <div className="flex items-center gap-2">
          <AlertCircle size={16} className="text-gray-600" />
          <span
            className={`font-medium ${
              ticket.priority === "high"
                ? "text-red"
                : ticket.priority === "medium"
                ? "text-yellow-600"
                : ticket.priority === "urgent"
                ? "text-orange-600"
                : "text-green-600"
            }`}
          >
            {ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1)}
          </span>
        </div> */}
        <div className="flex items-start gap-2">
          <FileText size={16} className="text-gray-600" />
          <span>{ticket.description}</span>
        </div>
        {ticket.response && (
          <div className="flex items-start gap-2 p-2 bg-purple-50 rounded border border-purple-200">
            <MessageSquare size={16} className="text-purple-600" />
            <span className="text-purple-600">{ticket.response}</span>
          </div>
        )}
        {ticket.file && (
          <div className="flex items-center gap-2 p-2 bg-gray-50 rounded border border-gray-200">
            <File size={16} className="text-purple-600" />
            {isImageFile(ticket.file) ? (
              <button
                onClick={() => onImageClick(ticket.file)}
                className="text-purple-600 hover:underline focus:outline-none focus:ring-2 focus:ring-purple-600"
                aria-label="Rasmni ko‘rish"
              >
                Rasmni ko‘rish
              </button>
            ) : (
              <a
                href={`http://192.168.10.236:8080/storage/${ticket.file}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-purple-600 hover:underline focus:outline-none focus:ring-2 focus:ring-purple-600"
                aria-label="Faylni ko‘rish"
              >
                Faylni ko‘rish
              </a>
            )}
          </div>
        )}
        <div className="flex justify-end gap-2 mt-2">
          <button
            onClick={() => onDelete(ticket.id)}
            className="p-2 rounded-md bg-rose-200 text-red transition focus:outline-none focus:ring-2 focus:ring-red"
            aria-label="Ticketni o‘chirish"
          >
            <Trash2 size={16} />
          </button>
          <button
            onClick={() => onChatOpen(ticket)}
            className="p-2 rounded-md bg-purple-100 hover:bg-purple-200 text-purple-600 transition focus:outline-none focus:ring-2 focus:ring-purple-600"
            aria-label="Izoh qo‘shish"
          >
            <MessageSquare size={16} />
          </button>
        </div>
      </div>
    </article>
  );
};

export default TicketCard;