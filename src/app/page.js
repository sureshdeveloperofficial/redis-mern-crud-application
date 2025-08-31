"use client";

import { useEffect, useState } from "react";

const API = "/api/notes";

export default function Home() {
  const [notes, setNotes] = useState([]);
  const [form, setForm] = useState({ title: "", content: "" });
  const [editing, setEditing] = useState(null);

  const fetchNotes = async () => {
    const res = await fetch(API);
    const data = await res.json();
    setNotes(data);
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const handleCreate = async () => {
    const res = await fetch(API, {
      method: "POST",
      body: JSON.stringify(form),
    });
    const note = await res.json();
    setNotes([note, ...notes]);
    setForm({ title: "", content: "" });
  };

  const handleUpdate = async () => {
    const res = await fetch(`${API}/${editing}`, {
      method: "PUT",
      body: JSON.stringify(form),
    });
    const updated = await res.json();
    setNotes(notes.map((n) => (n.id === updated.id ? updated : n)));
    setEditing(null);
    setForm({ title: "", content: "" });
  };

  const handleDelete = async (id) => {
    await fetch(`${API}/${id}`, { method: "DELETE" });
    setNotes(notes.filter((n) => n.id !== id));
  };

  const startEdit = (note) => {
    setEditing(note.id);
    setForm({ title: note.title, content: note.content });
  };

  return (
    <main className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Next.js + Redis CRUD</h1>

      <div className="mb-6">
        <input
          className="border p-2 w-full mb-2"
          placeholder="Title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
        <textarea
          className="border p-2 w-full mb-2"
          placeholder="Content"
          value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
        />
        <button
          className="bg-blue-500 text-white px-4 py-2 mr-2"
          onClick={editing ? handleUpdate : handleCreate}
        >
          {editing ? "Update" : "Create"}
        </button>
        {editing && (
          <button
            className="bg-gray-400 text-white px-4 py-2"
            onClick={() => {
              setEditing(null);
              setForm({ title: "", content: "" });
            }}
          >
            Cancel
          </button>
        )}
      </div>

      <div>
        {notes.map((note) => (
          <div key={note.id} className="border rounded p-4 mb-2">
            <div className="flex justify-between">
              <h2 className="font-semibold">{note.title}</h2>
              <small>{new Date(note.createdAt).toLocaleString()}</small>
            </div>
            <p>{note.content}</p>
            <div className="mt-2">
              <button
                className="bg-yellow-500 text-white px-2 py-1 mr-2"
                onClick={() => startEdit(note)}
              >
                Edit
              </button>
              <button
                className="bg-red-500 text-white px-2 py-1"
                onClick={() => handleDelete(note.id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
