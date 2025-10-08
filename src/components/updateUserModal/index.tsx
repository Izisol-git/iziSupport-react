import React, { useEffect, useState } from 'react';

interface UpdateModalProps {
  isOpen: boolean;
  user: {
    id: string;
    name: string;
    email: string;
    registered: string;
  } | null;
  onClose: () => void;
  onSave: (updatedUser: {
    id: string;
    name: string;
    email: string;
    registered: string;
  }) => void;
}
const UpdateModal: React.FC<UpdateModalProps> = ({ isOpen, user, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    email: '',
    registered: '',
  });
  useEffect(() => {
    if (user) {
      setFormData(user);
    }
  }, [user]);

  if (!isOpen || !user) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = () => {
    onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white text-black dark:bg-dark2 dark:text-white p-8 rounded-[16px] w-full max-w-[420px] shadow-xl transition-colors">
        <h2 className="text-xl font-semibold mb-6">Update User</h2>

        <div className="space-y-4">
          <input
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Name"
            className="w-full px-4 py-2 rounded-md bg-gray-100 dark:bg-dark1 border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#4f45b6] placeholder:text-gray-500 dark:placeholder:text-gray-400"
          />
          <input
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Email"
            className="w-full px-4 py-2 rounded-md bg-gray-100 dark:bg-dark1 border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#4f45b6] placeholder:text-gray-500 dark:placeholder:text-gray-400"
          />
          <input
            name="registered"
            value={formData.registered}
            onChange={handleChange}
            type="date"
            className="w-full px-4 py-2 rounded-md bg-gray-100 dark:bg-dark1 border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#4f45b6]"
          />
        </div>
        <div className="flex justify-end gap-4 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-md bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="px-4 py-2 rounded-md bg-[#4f45b6] text-white hover:bg-[#3e369e] transition"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default UpdateModal;
