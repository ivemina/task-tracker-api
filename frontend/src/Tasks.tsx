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

  const doneCount = tasks.filter((t) => t.completed).length

  return (
    <section>
      <h2 className="visually-hidden">Your tasks</h2>

      {tasks.length > 0 && (
        <div className="progress">
          <p>
            {doneCount} of {tasks.length} done
          </p>
          <div
            className="bar"
            role="progressbar"
            aria-label="Tasks completed"
            aria-valuemin={0}
            aria-valuemax={tasks.length}
            aria-valuenow={doneCount}
          >
            <span style={{ width: `${(doneCount / tasks.length) * 100}%` }} />
          </div>
        </div>
      )}

      <form className="add-form" onSubmit={handleAdd}>
        <input
          className="text-input"
          aria-label="New task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a task"
          maxLength={100}
          required
        />
        <button className="button" type="submit">
          Add task
        </button>
      </form>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <div className="panel">
        {loading ? (
          <p className="empty">Loading your tasks</p>
        ) : tasks.length === 0 ? (
          <p className="empty">Nothing to do yet. Add your first task above.</p>
        ) : (
          <ul className="task-list">
            {tasks.map((task) => (
              <li
                key={task.id}
                className={task.completed ? 'task is-done' : 'task'}
              >
                <input
                  className="check"
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => handleToggle(task)}
                  aria-label={`Mark "${task.title}" as done`}
                />

                {editingId === task.id ? (
                  <form
                    className="edit-form"
                    onSubmit={(e) => {
                      e.preventDefault()
                      handleSaveEdit(task)
                    }}
                  >
                    <input
                      className="text-input"
                      aria-label="Task title"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      maxLength={100}
                      autoFocus
                    />
                    <button className="button" type="submit">
                      Save
                    </button>
                    <button
                      className="link-button"
                      type="button"
                      onClick={() => setEditingId(null)}
                    >
                      Cancel
                    </button>
                  </form>
                ) : (
                  <div className="task-body">
                    <span className="task-title">{task.title}</span>
                    <div className="task-actions">
                      <button
                        className="link-button"
                        onClick={() => {
                          setEditingId(task.id)
                          setEditTitle(task.title)
                        }}
                      >
                        Edit
                      </button>
                      <button
                        className="link-button danger"
                        onClick={() => handleDelete(task)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}