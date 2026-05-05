const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 5000;

// Middleware
app.use(cors()); // Разрешаем запросы с фронтенда
app.use(express.json()); // Позволяет парсить JSON из тела запросов

// Временное хранилище данных (в памяти)
let todos = [
    { id: 1, text: "Изучить React Hooks", completed: false },
    { id: 2, text: "Настроить Express API", completed: true }
];
let nextId = 3;

// --- API Эндпоинты ---

// GET: Получить все задачи
app.get('/api/todos', (req, res) => {
    res.json(todos);
});

// POST: Добавить новую задачу
app.post('/api/todos', (req, res) => {
    const { text } = req.body;
    if (!text) {
        return res.status(400).json({ message: "Текст задачи обязателен" });
    }
    const newTodo = {
        id: nextId++,
        text: text,
        completed: false
    };
    todos.push(newTodo);
    res.status(201).json(newTodo);
});

// PUT: Обновить статус задачи
app.put('/api/todos/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const todoIndex = todos.findIndex(t => t.id === id);

    if (todoIndex === -1) {
        return res.status(404).json({ message: "Задача не найдена" });
    }

    // Переключаем статус (предполагаем, что в теле запроса есть поле 'completed')
    const completedStatus = req.body.completed;
    if (typeof completedStatus !== 'boolean') {
         return res.status(400).json({ message: "Ожидается булево значение для 'completed'" });
    }
    
    todos[todoIndex].completed = completedStatus;
    res.json(todos[todoIndex]);
});

// DELETE: Удалить задачу
app.delete('/api/todos/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const initialLength = todos.length;
    todos = todos.filter(t => t.id !== id);

    if (todos.length === initialLength) {
        return res.status(404).json({ message: "Задача не найдена" });
    }
    res.status(204).send(); // 204 No Content
});


app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});