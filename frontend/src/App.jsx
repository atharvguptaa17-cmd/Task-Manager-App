import { useEffect, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import toast, { Toaster } from "react-hot-toast";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  const [editId, setEditId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");

  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const API = "http://localhost:5000/tasks";

  // Fetch tasks
  const getTasks = async () => {
    const res = await axios.get(API);
    setTasks(res.data);
  };

  useEffect(() => {
    getTasks();
  }, []);

  // Add task
  const addTask = async () => {
    if (!title.trim()) {
      setError("Title is required!");
      return;
    }

    await axios.post(API, { title, description });
    setTitle("");
    setDescription("");
    setError("");
    toast.success("Task added successfully ✅");
    getTasks();
  };

  // Delete task
  const deleteTask = async (id) => {
    await axios.delete(`${API}/${id}`);
    toast.success("Task deleted 🗑️");
    getTasks();
  };

  // Toggle complete
  const toggleTask = async (task) => {
    await axios.put(`${API}/${task.id}`, {
      status: task.status === "completed" ? "pending" : "completed"
    });

    toast.success(
      task.status === "completed"
        ? "Marked as Pending ⏳"
        : "Marked as Completed ✅"
    );

    getTasks();
  };

  // Start edit
  const startEdit = (task) => {
    setEditId(task.id);
    setEditTitle(task.title);
    setEditDescription(task.description);
  };

  // Save edit
  const saveEdit = async () => {
    if (!editTitle.trim()) return;

    await axios.put(`${API}/${editId}`, {
      title: editTitle,
      description: editDescription
    });

    toast.success("Task updated ✏️");
    setEditId(null);
    getTasks();
  };

  // Filter + Search
  const filteredTasks = tasks
    .filter(task => {
      if (filter === "completed") return task.status === "completed";
      if (filter === "pending") return task.status === "pending";
      return true;
    })
    .filter(task =>
      task.title.toLowerCase().includes(search.toLowerCase()) ||
      task.description.toLowerCase().includes(search.toLowerCase())
    );

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-indigo-100 to-purple-200 flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {/* TOASTER */}
      <Toaster position="top-right" reverseOrder={false} />

      <div className="bg-white shadow-2xl rounded-2xl p-6 w-full max-w-lg">
        <h1 className="text-3xl font-bold text-center mb-6">
          🚀 Task Manager
        </h1>

        {error && (
          <p className="text-red-500 text-center mb-2">{error}</p>
        )}

        {/* Add Task */}
        <div className="space-y-3 mb-4">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Task title"
            className="w-full px-3 py-2 border rounded-lg"
          />

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description (optional)"
            className="w-full px-3 py-2 border rounded-lg"
          />

          <button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={addTask}
            className="w-full bg-indigo-500 text-white py-2 rounded-lg"
          >
            Add Task
          </button>
        </div>

        {/* Search */}
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="🔍 Search tasks..."
          className="w-full mb-4 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-400"
        />

        {/* Filters */}
        <div className="flex justify-center gap-2 mb-4">
          {["all", "completed", "pending"].map((type) => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={`px-3 py-1 rounded-full text-sm ${
                filter === type
                  ? "bg-indigo-500 text-white"
                  : "bg-gray-200"
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        {/* Tasks */}
        <ul className="space-y-3 max-h-80 overflow-y-auto">
          
            {filteredTasks.length === 0 && (
              <p
                className="text-center text-gray-400"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                No tasks found 🚀
              </p>
            )}

            {filteredTasks.map((task) => (
              <li
                key={task.id}
                className="bg-gray-100 p-3 rounded-xl"
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 50 }}
              >
                {editId === task.id ? (
                  <>
                    <input
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full mb-2 px-2 py-1 border rounded"
                    />

                    <textarea
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      className="w-full mb-2 px-2 py-1 border rounded"
                    />

                    <button
                      onClick={saveEdit}
                      className="bg-green-500 text-white px-3 py-1 rounded mr-2"
                    >
                      Save
                    </button>

                    <button
                      onClick={() => setEditId(null)}
                      className="bg-gray-400 text-white px-3 py-1 rounded"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <div className="flex justify-between items-center">
                      <h2
                        className={`font-semibold ${
                          task.status === "completed"
                            ? "line-through text-gray-400"
                            : ""
                        }`}
                      >
                        {task.title}
                      </h2>

                      <div className="flex gap-2 items-center">
                        <span
                          className={`text-xs px-2 py-1 rounded-full ${
                            task.status === "completed"
                              ? "bg-green-100 text-green-600"
                              : "bg-yellow-100 text-yellow-600"
                          }`}
                        >
                          {task.status}
                        </span>

                        <button
                          onClick={() => toggleTask(task)}
                          className="text-blue-500"
                        >
                          ✔
                        </button>

                        <button
                          onClick={() => startEdit(task)}
                          className="text-yellow-500"
                        >
                          ✎
                        </button>

                        <button
                          onClick={() => deleteTask(task.id)}
                          className="text-red-500"
                        >
                          ✕
                        </button>
                      </div>
                    </div>

                    {task.description && (
                      <p className="text-sm text-gray-600 mt-1">
                        {task.description}
                      </p>
                    )}

                    <p className="text-xs text-gray-400 mt-2">
                      {new Date(task.created_at).toLocaleString()}
                    </p>
                  </>
                )}
              </li>
            ))}
          
        </ul>
      </div>
    </div>
  );
}

export default App;