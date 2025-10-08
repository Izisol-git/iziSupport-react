
import React, { useState } from "react";

interface Props {
  onClose: () => void;
  onSubmit: (comment: string) => void;
}

const CommentModal: React.FC<Props> = ({ onClose, onSubmit }) => {
  const [comment, setComment] = useState("");

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded-xl w-[90%] max-w-md shadow-lg">
        <h2 className="text-xl font-semibold mb-4">Комментарий</h2>
        <textarea
          className="w-full border p-3 rounded-md h-32"
          placeholder="Komment yozing..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
        <div className="flex justify-end mt-4 gap-2">
          <button
            className="px-4 py-2 bg-gray-300 rounded-md"
            onClick={onClose}
          >
            Bekor qilish
          </button>
          <button
            className="px-4 py-2 bg-blue text-white rounded-md"
            onClick={() => {
              onSubmit(comment);
              setComment("");
            }}
          >
            Yuborish
          </button>
        </div>
      </div>
    </div>
  );
};

export default CommentModal;
