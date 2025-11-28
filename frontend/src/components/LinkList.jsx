import React, { useEffect, useState, useRef, useCallback } from "react";
import axios from "axios";
import LinkItem from "./LinkItem";

const BACKEND_BASE_URI = import.meta.env.VITE_BACKEND_BASE_URI || "http://localhost:3000/api";

export default function LinkList({ refreshFlag }) {
  const [links, setLinks] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const loader = useRef(null);

  const PAGE_LENGTH = 5;

  const fetchLinks = async () => {
    try {
      const res = await axios.get(`${BACKEND_BASE_URI}/links?page=${page}&limit=${PAGE_LENGTH}`);
      const newLinks = res.data || [];
      setLinks((prev) => [...prev, ...newLinks]);
      setHasMore(newLinks.length >= PAGE_LENGTH);
    } catch (err) {
      console.error("Failed to fetch links:", err);
    }
  };

  useEffect(() => {
    if (!hasMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setPage((prev) => prev + 1);
        }
      },
      { threshold: 1 }
    );
    if (loader.current) observer.observe(loader.current);
    return () => observer.disconnect();
  }, [page, hasMore]);

  useEffect(() => {
    console.log("fetchLinks called for page", page)
    if (page >= 0) {
      setHasMore(false);
      fetchLinks(page);
    }
  }, [page]);

  // Reset and reload whenever refreshFlag changes
  useEffect(() => {
    setPage(0);
    setLinks([]);
    setHasMore(true);
  }, [refreshFlag]);

  return (
    <div>
      {links.map((link) => (
        <LinkItem key={link._id} link={link} />
      ))}
      {hasMore && <div ref={loader} style={{ height: "40px" }} />}
    </div>
  );
}
