import React, { useState } from "react";
import './App.css'
import LinkForm from "./components/LinkForm";
import LinkList from "./components/LinkList";

export default function App() {
  const [refreshFlag, setRefreshFlag] = useState(0);

  const handleNewLink = () => {
    setRefreshFlag((f) => f + 1);
  };

  return (
    <div style={{ maxWidth: "600px", margin: "0 auto", padding: "1rem" }}>
      <h1>Let's Share Videos</h1>
      <LinkForm onNewLink={handleNewLink} />
      <hr />
      <LinkList refreshFlag={refreshFlag} />
    </div>
  );
}
