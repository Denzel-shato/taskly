"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, ListTodo } from "lucide-react";
import type { Task, TaskPriority } from "./types/dashboard";
import EmptyState from "./EmptyState";

interface TaskCardProps {
  tasks: Task[];
}

const priorityColor: Record<TaskPriority, string> = {
  high: "bg-rose-400",
  medium: "bg-amber-400",
  low: "bg-emerald-400",
};

export default function TaskCard({ tasks: initialTasks }: TaskCardProps) {
  const [tasks, setTasks] = useState(initialTasks);

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const remaining = tasks.filter((t) => !t.completed).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-xl shadow-black/10 dark:shadow-black/20 backdrop-blur-xl"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-[14.5px] font-semibold text-[var(--foreground)]">Upcoming Tasks</h3>
        <span className="rounded-full bg-[var(--muted)] px-2.5 py-1 text-[11.5px] text-[var(--muted-foreground)]">
          {remaining} left
        </span>
      </div>

      {tasks.length === 0 ? (
        <EmptyState
          icon={ListTodo}
          title="All caught up"
          description="You have no pending tasks right now."
        />
      ) : (
        <ul className="mt-4 space-y-1">
          {tasks.map((task) => (
            <li
              key={task.id}
              className="group flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-[var(--muted)]"
            >
              <button
                onClick={() => toggleTask(task.id)}
                className={`relative flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors duration-200 ${
                  task.completed
                    ? "border-cyan-400 bg-gradient-to-br from-blue-500 to-cyan-400"
                    : "border-[var(--border)] hover:border-[var(--muted-foreground)]"
                }`}
                aria-label={task.completed ? "Mark as incomplete" : "Mark as complete"}
              >
                <AnimatePresence>
                  {task.completed && (
                    <motion.span
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      transition={{ duration: 0.15 }}
                    >
                      <Check className="h-3 w-3 text-white" strokeWidth={3} />
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>

              <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${priorityColor[task.priority]}`}
              />

              <div className="min-w-0 flex-1">
                <p
                  className={`truncate text-[13px] transition-colors ${
                    task.completed
                      ? "text-[var(--muted-foreground)] line-through"
                      : "text-[var(--foreground)]"
                  }`}
                >
                  {task.title}
                </p>
              </div>

              <span className="shrink-0 text-[11.5px] text-[var(--muted-foreground)]">
                {task.dueDate}
              </span>
            </li>
          ))}
        </ul>
      )}
    </motion.div>
  );
}