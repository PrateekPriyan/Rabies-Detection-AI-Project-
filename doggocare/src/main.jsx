// src/main.jsx
import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { startAuthListener } from "./firebase/authListener";

const root = createRoot(document.getElementById("root"));
let rendered = false;

startAuthListener(() => {
  if (!rendered) {
    root.render(<App />);
    rendered = true;
  } else {
    root.render(<App key={Math.random()} />);
  }
});
