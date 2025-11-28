import React from "react";

export default function LinkItem({ link }) {
  const { url, poster, title, thumbnailUrl, createdAt } = link;
  const dt = new Date(createdAt);

  return (
    <div style={{ display: "flex", marginBottom: "1rem" }}>
      <img
        src={thumbnailUrl}
        alt={title}
        style={{ width: "120px", height: "90px", marginRight: "0.5rem" }}
      />
      <div>
        <a href={url} target="_blank" rel="noopener noreferrer">
          <h3 style={{ margin: "0" }}>{title}</h3>
        </a>
        <div style={{ fontSize: "0.9em", color: "#555" }}>
          Posted by <b style={{ color: "#44A722" }}>{poster}</b> on {dt.toLocaleString()}
        </div>
      </div>
    </div>
  );
}
