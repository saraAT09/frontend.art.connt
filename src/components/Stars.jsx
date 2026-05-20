import React, { useState, useEffect } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Stars({ rating = 0, artisanId, clickable = false }) {
  const [currentRating, setCurrentRating] = useState(0);

  const { refreshMe } = useAuth(); 

  useEffect(() => {
    setCurrentRating(rating);
  }, [rating]);

  const sendRating = async (value) => {
    setCurrentRating(value);   
    try {
      
      await api.post("/reviews", {
        artisan_id: artisanId,
        rating: value,
      });

      
      await refreshMe();

      

    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div
      style={{ display: "flex", gap: "2px", fontSize: "18px" }}
      onClick={(e) => e.stopPropagation()}
    >
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          style={{
            cursor: clickable ? "pointer" : "default",
            color: i <= currentRating ? "#f5b301" : "#ccc",
          }}
          onClick={(e) => {
            e.stopPropagation();
            if (clickable) sendRating(i);
          }}
        >
          ★
        </span>
      ))}
    </div>
  );
}