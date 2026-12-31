// src/components/ui/Button.jsx
import React from "react";

export default function Button({ children, className = "", ...props }) {
  return (
    <button
      {...props}
      className={
        "inline-flex items-center justify-center px-4 py-2 rounded-md shadow-sm text-white bg-gradient-to-br from-teal-500 to-teal-400 hover:from-teal-600 " + className
      }
    >
      {children}
    </button>
  );
}
