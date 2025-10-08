import React, { useState } from "react";
import { Plus, Copy, Check } from "lucide-react";

interface Task {
  id: string;
  title: string;
  content: string;
}

interface Column {
  id: string;
  title: string;
  taskIds: string[];
}

const initialTasks: { [key: string]: Task } = {
  "task-1": { id: "task-1", title: "Design", content: "Sed elgend facere repellendus..." },
  "task-2": { id: "task-2", title: "Design", content: "Sed elgend facere repellendus..." },
  "task-3": { id: "task-3", title: "Research", content: "Sed elgend facere repellendus..." },
  "task-4": { id: "task-4", title: "Design", content: "Sed elgend facere repellendus..." },
  "task-5": { id: "task-5", title: "Development", content: "Sed elgend facere repellendus..." },
  "task-6": { id: "task-6", title: "Design", content: "Sed elgend facere repellendus..." },
  "task-7": { id: "task-7", title: "Research", content: "Sed elgend facere repellendus..." },
  "task-8": { id: "task-8", title: "Development", content: "Sed elgend facere repellendus..." },
};

const initialColumns: { [key: string]: Column } = {
  "column-1": { id: "column-1", title: "To-do", taskIds: ["task-1", "task-5"] },
  "column-2": { id: "column-2", title: "In-Progress", taskIds: ["task-2"] },
  "column-3": { id: "column-3", title: "Completed", taskIds: ["task-3"] },
  "column-4": { id: "column-4", title: "Review", taskIds: ["task-4", "task-6", "task-7", "task-8"] },
};

const columnOrder = ["column-1", "column-2", "column-3", "column-4"];

const Kanban: React.FC = () => {
  const [tasks, setTasks] = useState(initialTasks);
  const [columns, setColumns] = useState(initialColumns);
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [copiedTaskId, setCopiedTaskId] = useState<string | null>(null);

  const handleDragStart = (taskId: string) => {
    setDraggedTaskId(taskId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (columnId: string) => {
    if (!draggedTaskId) return;

    const sourceColumnId = Object.keys(columns).find((colId) =>
      columns[colId].taskIds.includes(draggedTaskId)
    );

    if (!sourceColumnId || sourceColumnId === columnId) return;

    const sourceTasks = [...columns[sourceColumnId].taskIds];
    const destinationTasks = [...columns[columnId].taskIds];

    const index = sourceTasks.indexOf(draggedTaskId);
    sourceTasks.splice(index, 1);
    destinationTasks.push(draggedTaskId);

    setColumns({
      ...columns,
      [sourceColumnId]: {
        ...columns[sourceColumnId],
        taskIds: sourceTasks,
      },
      [columnId]: {
        ...columns[columnId],
        taskIds: destinationTasks,
      },
    });
    setDraggedTaskId(null);
  };

  const handleCopy = (task: Task) => {
    navigator.clipboard.writeText(task.content).then(() => {
      setCopiedTaskId(task.id);
      setTimeout(() => {
        setCopiedTaskId(null);
      }, 1500);
    });
  };

  return (
    <div className="flex justify-between p-6 min-h-screen bg-bg text-black dark:text-light transition-colors overflow-x-auto">
      {columnOrder.map((columnId) => {
        const column = columns[columnId];
        const columnTasks = column.taskIds.map((taskId) => tasks[taskId]);

        return (
          <div
            key={column.id}
            onDragOver={handleDragOver}
            onDrop={() => handleDrop(column.id)}
            className="w-1/4 min-w-[280px] bg-gray1 dark:bg-dark1 rounded-xl p-6 mr-4 transition-colors"
          >
            <div className="flex flex-col w-full items-center gap-y-6">
              <h2 className="text-lg font-bold">{column.title}</h2>
              <button className="bg-[#635fc7] hover:bg-[#4e49a4] transition text-white py-[10px] w-full rounded flex items-center justify-center gap-2">
                <Plus size={18} />
                <span>Add card</span>
              </button>
            </div>

            {columnTasks.map((task) => (
              <div
                key={task.id}
                draggable={draggedTaskId === task.id}
                className="bg-light dark:bg-dark2 text-black dark:text-white p-5 mt-6 rounded-[16px] transition-colors"
              >
                <h3 className="font-semibold mb-1">{task.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">{task.content}</p>
                <div className="flex justify-between items-center mt-4">
                  <span
                    className="text-gray-400 cursor-move dark:hover:text-white"
                    onMouseDown={() => handleDragStart(task.id)}
                    title="Drag card"
                  >
                    ⋮⋮
                  </span>

                  <button
                    className="text-gray-400 hover:text-black dark:hover:text-white transition"
                    onClick={() => handleCopy(task)}
                    title="Copy content"
                  >
                    {copiedTaskId === task.id ? (
                      <Check size={20} className="text-green-500" />
                    ) : (
                      <Copy size={20} />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
};

export default Kanban;
