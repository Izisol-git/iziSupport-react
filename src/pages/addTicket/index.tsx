import React, { useEffect, useState, memo } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useAuth } from "@/context/AuthContext";
import TicketFilter from "./TicketFilter";
import TicketColumn from "@/components/addTicket/TicketColumn";
import ChatModal from "@/components/addTicket";
import CommentModal from "@/components/commentModal";

import type { Ticket, Status, Column } from "@/interface";

const columnOrder: Status[] = ["pending", "in_process" , "done", "canceled" ];

const AddTicket: React.FC = () => {
  const { token, user } = useAuth();
  const [columns, setColumns] = useState<Record<Status, Column>>({
    pending: { id: "pending", title: "Pending", tickets: [] },
    in_process: { id: "in_process", title: "in process", tickets: [] },
    done: { id: "done", title: "Done", tickets: [] },
    canceled: { id: "canceled", title: "Canceled", tickets: [] },

  });
  const [draggedTicket, setDraggedTicket] = useState<Ticket | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState<Status | null>(null);
  const [showStatusCommentModal, setShowStatusCommentModal] = useState(false);
  const [showChatModal, setShowChatModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [modalTicket, setModalTicket] = useState<Ticket | null>(null);
  const [targetStatus, setTargetStatus] = useState<Status | null>(null);
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [deleteTicketId, setDeleteTicketId] = useState<number | null>(null);
  const [filters, setFilters] = useState({
    search:"",
    category_id: "",
    department: {
      id: "",
      name: "",
    },
  });
  // Tuzatish: appliedFilters dan department_id ni olib tashlash
  const [appliedFilters, setAppliedFilters] = useState({
    search:"",
    category_id: "",
    department: {
      id: "",
      name: "",
    },
  });

  const api = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}`,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
  });

  useEffect(() => {
    const fetchTickets = async () => {
      if (!token) return;
      setLoading(true);
      try {
        // Tuzatish: faqat mavjud filterlarni ishlatish
        const params: Record<string, string> = {};

        for (const [key, value] of Object.entries(appliedFilters)) {
          if (key === "department") {
            if (typeof value === "object" && value !== null && value.id) {
              params["department_id"] = value.id;
            }
          } else if (typeof value === "string" && value !== "") {
            params[key] = value;
          }
        }

        const query = new URLSearchParams(params).toString();

        console.log(query);
        const url = query ? `/tickets?${query}` : "/tickets";
        const res = await api.get<{ tickets: Ticket[] }>(url);
        const grouped: Record<Status, Ticket[]> = {
          pending: [],
          in_process: [],
          done: [],
          canceled: [],
        };
        console.log(res);

        const validTickets = res.data.tickets.filter(
          (ticket): ticket is Ticket =>
            ticket &&
            ticket.id != null &&
            ticket.status != null &&
            ticket.user != null
            // ticket.category != null
        );

        validTickets.forEach((ticket) => {
          if (grouped[ticket.status]) {
            grouped[ticket.status].push(ticket);
          }
        });
        console.log(grouped);

        setColumns({
          pending: { id: "pending", title: "Pending", tickets: grouped.pending },
          in_process: { id: "in_process", title: "in process", tickets: grouped.in_process },
          done: { id: "done", title: "Done", tickets: grouped.done },
          canceled: { id: "canceled", title: "Canceled", tickets: grouped.canceled },
        });
      } catch (error) {
        console.error("Ticketlarni olishda xatolik:", error);
        toast.error("Ticketlarni olishda xato yuz berdi");
      } finally {
        setLoading(false);
      }
    };
    fetchTickets();
  }, [token, appliedFilters]);

  // Tuzatish: TicketFilterProps bilan moslashtirish
  const handleFilterChange = (newFilters: {
    search:string,
    category_id: string;
    department: {
      id: string;
      name: string;
    };
  }) => {
    setFilters({
      search: newFilters.search,
      category_id: newFilters.category_id,
      department: {
        id: newFilters.department.id, // department_id yo'q, shuning uchun bo'sh
        name: newFilters.department.name,
      },
    });
  };

  // Tuzatish: TicketFilterProps bilan moslashtirish
  const handleFilterSubmit = (filters: {
    search:string,
    category_id: string;
    department: {
      id: string;
      name: string;
    }
  }) => {
    setAppliedFilters({
      search: filters.search,
      category_id: filters.category_id,
      department: {
        id: filters.department.id,
        name: filters.department.name,
      },
    });
  };

  const handleDragStart = (ticket: Ticket) => {
    if (loading || ticket.status === "canceled") return;
    setDraggedTicket(ticket);
  };

  const updateTicketStatus = async (
    ticket: Ticket,
    newStatus: Status,
    responseMessage = "",
    file: File | null = null
  ) => {
    setLoading(true);
    setUpdatingStatus(newStatus);
    const previousColumns = { ...columns };

    const updatedTicket: Ticket = {
      ...ticket,
      status: newStatus,
      response: responseMessage || ticket.response || "",
      file: file ? file.name : ticket.file,
    };



    try {
      const formData = new FormData();
      formData.append("status", newStatus === "canceled" ? "canceled" : newStatus);
      formData.append("category_id", ticket.category_id.toString());
      formData.append("department_name", ticket.department?.name?.toString() || "");
      formData.append("description", ticket.description);
      formData.append("response", responseMessage || "");
      if (file) formData.append("file", file);

      const res = await api.post(`/tickets/${ticket.id}/update`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      // setColumns((prev) => {
      //   const updated = { ...prev };
      //   updated[newStatus].tickets = updated[newStatus].tickets.map((t) =>
      //     t.id === ticket.id ? { ...t, ...res.data.ticket } : t
      //   );
      //   return updated;
      // });
      setColumns((prev) => {
        const updated = { ...prev };
        updated[ticket.status].tickets = updated[ticket.status].tickets.filter(
            (t) => t.id !== ticket.id
        );
        updated[newStatus].tickets = [
          ...updated[newStatus].tickets.filter((t) => t.id !== ticket.id),
          updatedTicket,
        ];
        return updated;
      });

      toast.success("Tabriklayman, siz muammoni hal qildingiz!");
    } catch (err) {
      console.error("Ticket yangilashda xatolik:", err);
      setColumns(previousColumns);
      toast.error(err.response.data.message);
    } finally {
      setLoading(false);
      setUpdatingStatus(null);
      setDraggedTicket(null);
    }
  };

  const handleDrop = (newStatus: Status) => {
    if (
      loading ||
      !draggedTicket ||
      draggedTicket.status === newStatus ||
      draggedTicket.status === "canceled"
    ) {
      return;
    }

    if (draggedTicket.status === "done" && newStatus === "pending") {
      toast.warning("Done bo'lgan ticketni yana Pendingga qaytarib bo'lmaydi!");
      return;
    }

    if (draggedTicket.status === "done" && newStatus === "canceled") {
      toast.warning("Done bo'lgan ticketni Canceled ga o'tkazib bo'lmaydi!");
      return;
    }

    if (
      draggedTicket.status === "pending" &&
      (
          // newStatus === "done" ||
          newStatus === "canceled"
      ) &&
      (!draggedTicket.response || !draggedTicket.file)
    ) {
      setModalTicket(draggedTicket);
      setTargetStatus(newStatus);
      setShowStatusCommentModal(true);
      return;
    }
    updateTicketStatus(draggedTicket, newStatus);
  };

  const handleStatusCommentSubmit = (responseMessage: string, file: File | null) => {
    if (modalTicket && targetStatus) {
      updateTicketStatus(modalTicket, targetStatus, responseMessage, file);
      setShowStatusCommentModal(false);
      setModalTicket(null);
      setTargetStatus(null);
    }
  };

  const handleDeleteTicket = async (ticketId: number) => {
    if (!token) return;
    setLoading(true);
    const previousColumns = { ...columns };
    try {
      await api.delete(`/tickets/${ticketId}`);
      setColumns((prev) => {
        const updated = { ...prev };
        Object.keys(updated).forEach((status) => {
          updated[status as Status].tickets = updated[status as Status].tickets.filter(
            (t) => t.id !== ticketId
          );
        });
        return updated;
      });
      toast.success("Ticket muvaffaqiyatli o'chirildi!");
    } catch (err) {
      console.error("Ticket o'chirishda xatolik:", err);
      setColumns(previousColumns);
      toast.error("Ticket o'chirishda xato yuz berdi ");
    } finally {
      setLoading(false);
      setShowDeleteModal(false);
      setDeleteTicketId(null);
    }
  };

  const handleCopy = (desc: string, id: number) => {
    navigator.clipboard.writeText(desc).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    });
  };

  const handleImageClick = (fileUrl: string | null) => {
    if (fileUrl) {
      setSelectedImage(fileUrl);
      setShowImageModal(true);
    }
  };

  if (loading && !updatingStatus) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-white dark:bg-bgDarkTwo">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen ">
      <main className="bg-white rounded-lg shadow-sm border border-gray-200 mx-2 sm:mx-4 lg:mx-auto   p-4 sm:p-6 w-full dark:bg-bgDarkTwo">
        <div className="lg:hidden mb-4 pb-4 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-900 mb-2 dark:text-gray-300">Ticket Dashboard</h1>
          <p className="text-gray-600 text-sm dark:text-gray-300">Ticketlarni boshqaring va kuzating</p>
        </div>

        <div className="mb-6 ">
          <TicketFilter
            filters={{
              search: filters.search,
              category_id: filters.category_id,
              department:filters.department
            }}
            onFilterChange={handleFilterChange}
            onSubmit={handleFilterSubmit}
          />
        </div>

        {showStatusCommentModal && modalTicket && (
          <CommentModal
            onClose={() => setShowStatusCommentModal(false)}
            onSubmit={handleStatusCommentSubmit}
            requiresFile={modalTicket?.file === null}
            requiresResponse={modalTicket?.response === null}
          />
        )}

        {showChatModal && modalTicket && modalTicket.user && (
          <ChatModal
            ticket={{ 
              ...modalTicket, 
              user: { 
                ...modalTicket.user!, 
                id: Number(modalTicket.user!.id) 
              } 
            }}
            onClose={() => setShowChatModal(false)}
            onStatusSubmit={handleStatusCommentSubmit}
            currentUserId={user?.id as any}
            token={token || ""}
          />
        )}

        {showDeleteModal && deleteTicketId && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 ">
            <div className="bg-white rounded-lg p-4 sm:p-6 w-full max-w-sm shadow-xl">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg sm:text-xl font-semibold text-gray-900">
                  Ticketni o'chirish
                </h3>
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-600 rounded p-1"
                  aria-label="Modalni yopish"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
              <p className="text-gray-600 text-sm mb-4">
                # {deleteTicketId} raqamli ticketni o'chirmoqchimisiz?
              </p>
              <div className="flex flex-col sm:flex-row gap-2 sm:justify-end">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="px-4 py-2 text-sm font-medium bg-gray-200 text-gray-600 rounded hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-600"
                >
                  Bekor qilish
                </button>
                <button
                  onClick={() => handleDeleteTicket(deleteTicketId)}
                  className="px-4 py-2 text-sm font-medium bg-rose-600 text-white rounded hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-600"
                >
                  O'chirish
                </button>
              </div>
            </div>
          </div>
        )}

        {showImageModal && selectedImage && (
          <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-auto shadow-2xl">
              <div className="flex justify-between items-center p-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">
                  Rasmni ko'rish
                </h3>
                <button
                  onClick={() => setShowImageModal(false)}
                  className="text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-600 rounded p-1"
                  aria-label="Modalni yopish"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
              <div className="p-4">
                <img
                  src={`http://192.168.10.236:8080/storage/${selectedImage}`}
                  alt="Ticket image"
                  className="w-full h-auto max-h-[70vh] object-contain rounded-lg"
                />
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 w1500:grid-cols-4 ">
          {columnOrder.map((status) => (
            <TicketColumn
              key={status}
              status={status}
              title={columns[status].title}
              tickets={columns[status].tickets}
              loading={loading}
              updatingStatus={updatingStatus}
              copiedId={copiedId}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              onDragStart={handleDragStart}
              onCopy={handleCopy}
              onDelete={(id) => {
                setDeleteTicketId(id);
                setShowDeleteModal(true);
              }}
              onChatOpen={(ticket) => {
                setModalTicket(ticket);
                setShowChatModal(true);
              }}
              onImageClick={handleImageClick}
            />
          ))}
        </div>

        {columns.pending.tickets.length > 5 && (
          <div className="lg:hidden fixed bottom-20 right-4 bg-purple-600 text-white p-3 rounded-full shadow-lg hover:bg-purple-700 transition">
            <button 
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="flex items-center gap-1"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
              </svg>
              Yuqoriga
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default memo(AddTicket);