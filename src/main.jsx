import React from "react";
import { createRoot } from "react-dom/client";
import DanshariLog from "./DanshariLog.jsx";

// アーティファクト環境の window.storage を localStorage で代替
if (!window.storage) {
  window.storage = {
    async get(key) {
      const value = localStorage.getItem(key);
      return value === null ? null : { key, value };
    },
    async set(key, value) {
      localStorage.setItem(key, value);
      return { key, value };
    },
    async delete(key) {
      localStorage.removeItem(key);
      return { key, deleted: true };
    },
  };
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <DanshariLog />
  </React.StrictMode>
);
