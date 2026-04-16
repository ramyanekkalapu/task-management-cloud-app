import { useEffect, useState } from 'react'

const API_BASE = 'http://localhost:5000'

export default function App() {
  const [email, setEmail] = useState('admin@example.com')
  const [password, setPassword] = useState('admin123')
  const [token, setToken] = useState('')
  const [user, setUser] = useState(null)
  const [tasks, setTasks] = useState([])
  const [form, setForm] = useState({ title: '', description: '', status: 'pending' })
  const [message, setMessage] = useState('')

  async function login(event) {
    event.preventDefault()
    setMessage('')
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    const data = await response.json()
    if (!response.ok) {
      setMessage(data.error || 'Login failed')
      return
    }
    setToken(data.token)
    setUser(data.user)
  }

  async function loadTasks(currentToken) {
    const response = await fetch(`${API_BASE}/tasks`, {
      headers: { Authorization: `Bearer ${currentToken}` },
    })
    const data = await response.json()
    if (response.ok) {
      setTasks(data)
    } else {
      setMessage(data.error || 'Failed to load tasks')
    }
  }

  useEffect(() => {
    if (token) {
      loadTasks(token)
    }
  }, [token])

  async function createTask(event) {
    event.preventDefault()
    const response = await fetch(`${API_BASE}/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(form),
    })
    const data = await response.json()
    if (!response.ok) {
      setMessage(data.error || 'Failed to create task')
      return
    }
    setForm({ title: '', description: '', status: 'pending' })
    loadTasks(token)
  }

  async function updateTask(taskId, status) {
    await fetch(`${API_BASE}/tasks/${taskId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    })
    loadTasks(token)
  }

  async function deleteTask(taskId) {
    await fetch(`${API_BASE}/tasks/${taskId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    })
    loadTasks(token)
  }

  if (!token) {
    return (
      <div className="container">
        <div className="card auth-card">
          <h1>Task Management Cloud App</h1>
          <p>Login with a demo account to explore the app.</p>
          <form onSubmit={login} className="form">
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" />
            <button type="submit">Login</button>
          </form>
          {message && <p className="error">{message}</p>}
          <div className="demo-box">
            <p><strong>Admin:</strong> admin@example.com / admin123</p>
            <p><strong>User:</strong> user@example.com / user123</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container">
      <div className="header-row">
        <div>
          <h1>Welcome, {user?.name}</h1>
          <p>{user?.role} dashboard</p>
        </div>
        <button onClick={() => { setToken(''); setUser(null); setTasks([]) }}>Logout</button>
      </div>

      <div className="grid">
        <div className="card">
          <h2>Create Task</h2>
          <form onSubmit={createTask} className="form">
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Task title"
              required
            />
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Task description"
              rows="4"
            />
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
            <button type="submit">Add Task</button>
          </form>
        </div>

        <div className="card">
          <h2>Tasks</h2>
          {tasks.length === 0 ? (
            <p>No tasks yet.</p>
          ) : (
            <div className="task-list">
              {tasks.map((task) => (
                <div key={task.id} className="task-item">
                  <div>
                    <h3>{task.title}</h3>
                    <p>{task.description}</p>
                    <small>Status: {task.status}</small>
                  </div>
                  <div className="actions">
                    <button onClick={() => updateTask(task.id, 'in_progress')}>Start</button>
                    <button onClick={() => updateTask(task.id, 'completed')}>Complete</button>
                    <button onClick={() => deleteTask(task.id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
