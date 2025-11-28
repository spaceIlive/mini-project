import React, { useState } from "react";
import axios from "axios";
import { MY_ID, DEFAULT_BACKEND_BASE_URI } from "../config.js";
const BACKEND_BASE_URI = import.meta.env.VITE_BACKEND_BASE_URI || DEFAULT_BACKEND_BASE_URI;

export default function LinkForm({ onNewLink }) {
  const [url, setUrl] = useState("");
  const poster = MY_ID;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!url.trim()) {
      alert("Empty URL");
      return;
    }

    try {
      await axios.post(`${BACKEND_BASE_URI}/links`, { url, poster });
      setUrl("");
      onNewLink();
    } catch (err) {
      alert("Failed to submit link: " + (err.response?.data?.error || err.message));
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ marginBottom: "1rem" }}>
      <input
        type="text"
        placeholder="YouTube URL"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        style={{ width: "80%", marginRight: "0.5rem" }}
      />
      <button
        type="submit"
        style={{ width: "20%" }}>
        Add
      </button>
    </form>
  );
}
