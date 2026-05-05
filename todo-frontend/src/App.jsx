import React, { useState, useEffect } from 'react';
import './App.css'; // Используем стандартный CSS, но его можно стилизовать

// Определяем URL нашего Node.js сервера
const API_URL = 'http://localhost:5000/api/todos'; 

function App() {
  const [todos, setTodos] = useState([]);
  const [newTodoText, setNewTodoText] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // --- 1. ЗАГРУЗКА ЗАДАЧ (GET) ---
  const fetchTodos = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(API_URL);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setTodos(data);
    } catch (error) {
      console.error("Ошибка при получении задач:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  // --- 2. ДОБАВЛЕНИЕ ЗАДАЧИ (POST) ---
  const addTodo = async () => {
    if (!newTodoText.trim()) return;

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: newTodoText }),
      });

      if (response.ok) {
        // После успешного добавления, просто перезагружаем список, чтобы увидеть изменения
        fetchTodos(); 
        setNewTodoText('');
      } else {
        console.error("Не удалось добавить задачу на сервере.");
      }
    } catch (error) {
      console.error("Ошибка при добавлении задачи:", error);
    }
  };
  
  // --- 3. ОБНОВЛЕНИЕ СТАТУСА (PUT) ---
  const toggleTodo = async (id, completed) => {
    try {
        await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ completed: !completed }),
        });
        
        // Обновляем локальное состояние без полной перезагрузки
        setTodos(todos.map(todo => 
            todo.id === id ? { ...todo, completed: !completed } : todo
        ));

    } catch (error) {
        console.error("Ошибка при обновлении задачи:", error);
    }
  };

  // --- 4. УДАЛЕНИЕ ЗАДАЧИ (DELETE) ---
  const deleteTodo = async (id) => {
    try {
        await fetch(`${API_URL}/${id}`, {
            method: 'DELETE',
        });
        // Фильтруем массив, удаляя элемент с данным ID
        setTodos(todos.filter(todo => todo.id !== id));
    } catch (error) {
        console.error("Ошибка при удалении задачи:", error);
    }
  }

  if (isLoading) {
      return <div className="App"><h1>Загрузка задач...</h1></div>;
  }

  return (
    <div className="App">
      <h1>Мой To-Do List (React + Node.js)</h1>
      
      {/* Блок добавления */}
      <div className="todo-form">
        <input
          type="text"
          value={newTodoText}
          onChange={(e) => setNewTodoText(e.target.value)}
          placeholder="Введите новую задачу"
          style={{ padding: '8px', marginRight: '10px', width: '300px' }}
        />
        <button onClick={addTodo} disabled={!newTodoText.trim()}>
          Добавить
        </button>
      </div>

      <hr style={{ margin: '20px 0' }} />

      {/* Список задач */}
      <ul className="todo-list">
        {todos.length === 0 ? (
            <p>Список дел пуст! Добавьте первую задачу.</p>
        ) : (
            todos.map((todo) => (
              <li key={todo.id} className={todo.completed ? 'completed' : ''}>
                
                <span 
                    onClick={() => toggleTodo(todo.id, todo.completed)} 
                    style={{ cursor: 'pointer', flexGrow: 1 }}
                >
                    {todo.text}
                </span>
                
                <button 
                    onClick={() => deleteTodo(todo.id)} 
                    style={{ marginLeft: '20px', background: 'red', color: 'white', border: 'none', padding: '5px 10px' }}
                >
                    X
                </button>
              </li>
            ))
        )}
      </ul>
    </div>
  );
}

export default App;