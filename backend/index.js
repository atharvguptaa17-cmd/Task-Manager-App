const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

let tasks = [];
let id = 1;

// GET all tasks
app.get("/tasks", (req, res) => {
  res.json(tasks);
});

// ADD task
app.post("/tasks", (req, res) => {
  const { title, description } = req.body;

  // Validation
  if (!title || title.trim() === "") {
    return res.status(400).json({ error: "Title is required" });
  }

  const newTask = {
    id: id++,
    title,
    description: description || "",
    status: "pending",
    created_at: new Date()
  };

  tasks.push(newTask);
  res.json(newTask);
});

// UPDATE task (edit + toggle support)
app.put("/tasks/:id", (req, res) => {
  const taskId = parseInt(req.params.id);
  const { title, description, status } = req.body;

  tasks = tasks.map(task => {
    if (task.id === taskId) {
      return {
        ...task,
        title: title ?? task.title,
        description: description ?? task.description,
        status: status ?? task.status
      };
    }
    return task;
  });

  res.json({ message: "Task updated" });
});

// DELETE task
app.delete("/tasks/:id", (req, res) => {
  const taskId = parseInt(req.params.id);
  tasks = tasks.filter(task => task.id !== taskId);

  res.json({ message: "Task deleted" });
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});