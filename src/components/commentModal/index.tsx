import React, { useState } from 'react';
import { X, Upload } from 'lucide-react';

interface MessageModalProps {
    onClose: () => void;
    onSubmit: (response: string, file: File | null) => void;
    requiresFile: boolean;
    requiresResponse: boolean;
}

const CommentModal: React.FC<MessageModalProps> = ({ onClose, onSubmit, requiresFile, requiresResponse }) => {
    const [response, setResponse] = useState('');
    const [file, setFile] = useState<File | null>(null);

    const handleSubmit = () => {
        if (requiresResponse && !response) {
            alert('Response is required');
            return;
        }
        if (requiresFile && !file) {
            alert('File is required');
            return;
        }
        onSubmit(response, file);
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-dark2 p-6 rounded-xl shadow-lg w-full max-w-md dark:bg-bgDarkTwo">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-bold text-black dark:text-white">Provide Details</h2>
                    <button onClick={onClose} className="text-gray-500 dark:text-gray-400 focus:outline-none">
                        <X size={24} />
                    </button>
                </div>

                {requiresResponse && (
                    <div className="mb-4">
                        <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">Response</label>
                        <textarea
                            value={response}
                            onChange={(e) => setResponse(e.target.value)}
                            className="w-full p-2 rounded-lg border-2 bg-gray1 dark:bg-dark1 text-black dark:text-white focus:outline-none focus:ring-2 focus:ring-blue"
                            rows={4}
                            placeholder="Enter your response..."
                        />
                    </div>
                )}

                {requiresFile && (
                    <div className="mb-4">
                        <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">Upload File</label>
                        <label className="flex items-center gap-2 p-2 bg-gray1 dark:bg-dark1 rounded-lg cursor-pointer border-2">
                            <Upload size={18} className="text-gray-500 dark:text-gray-400" />
                            <span className="text-gray-600 dark:text-gray-400 ">
                                {file ? file.name : 'Choose a file'}
                            </span>
                            <input
                                type="file"
                                onChange={(e) => setFile(e.target.files?.[0] || null)}
                                className="hidden"
                            />
                        </label>
                    </div>
                )}

                <div className="flex justify-end gap-2">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 bg-gray-300 dark:bg-gray-600 text-black dark:text-white rounded-lg focus:outline-none"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        className="px-4 py-2 bg-indigo-700 text-white rounded-lg focus:outline-none hover:bg-whatsapp-green"
                    >
                        Submit
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CommentModal;