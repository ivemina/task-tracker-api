import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { ApiError, createTask, deleteTask, listTasks, updateTask } from './api'
import type { Task } from './api'

type Props = { onUnauthorized: () => void }

export default function Tasks({ onUnauthorized }: Props) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editTitle, setEditTitle] = useState('')

  useEffect(() => {
    let cancelled = false
    listTasks()
      .then((data) => {
        if (!cancelled) setTasks(data)
      })
      .catch((err: unknown) => {
        if (err instanceof ApiError && err.status === 401) {
          onUnauthorized()
        } else if (!cancelled) {
          setError('Could not load your tasks')
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [onUnauthorized])

  function handleActionError(err: unknown) {
    if (err instanceof ApiError && err.status === 401) {
      onUnauthorized()
      return
    }
    setError(err instanceof ApiError ? err.message : 'Could not reach the server')
  }

  async function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return
    setError(null)
    try {
      const created = await createTask(trimmed)
      setTasks((prev) => [...prev, created])
      setTitle('')
    } catch (err) {
      handleActionError(err)
    }
  }

  async function handleToggle(task: Task) {
    setError(null)
    try {
      const updated = await updateTask(task.id, { completed: !task.completed })
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))
    } catch (err) {
      handleActionError(err)
    }
  }

  async function handleSaveEdit(task: Task) {
    const trimmed = editTitle.trim()
    if (!trimmed) return
    setError(null)
    try {
      const updated = await updateTask(task.id, { title: trimmed })
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))
      setEditingId(null)
    } catch (err) {
      handleActionError(err)
    }
  }

  async function handleDelete(task: Task) {
    setError(null)
    try {
      await deleteTask(task.id)
      setTasks((prev) => prev.filter((t) => t.id !== task.id))
    } catch (err) {
      handleActionError(err)
    }
  }

  return (
    <section>
      <h2>Your tasks</h2>

      <form onSubmit={handleAdd}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New task"
          maxLength={100}
          required
        />
        <button type="submit">Add</button>
      </form>

      {error && <p role="alert">{error}</p>}

      {loading ? (
        <p>Loading tasks...</p>
      ) : tasks.length === 0 ? (
        <p>No tasks yet.</p>
      ) : (
        <ul>
          {tasks.map((task) => (
            <li key={task.id}>
              <input
                type="checkbox"
                checked={task.completed}
                onChange={() => handleToggle(task)}
                aria-label={`Mark "${task.title}" as done`}
              />
              {editingId === task.id ? (
                <>
                  <input
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    maxLength={100}
                  />
                  <button onClick={() => handleSaveEdit(task)}>Save</button>
                  <button onClick={() => setEditingId(null)}>Cancel</button>
                </>
              ) : (
                <>
                  <span
                    style={{
                      textDecoration: task.completed ? 'line-through' : 'none',
                    }}
                  >
                    {task.title}
                  </span>
                  <button
                    onClick={() => {
                      setEditingId(task.id)
                      setEditTitle(task.title)
                    }}
                  >
                    Edit
                  </button>
                  <button onClick={() => handleDelete(task)}>Delete</button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}