import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Stars from "./Stars";

export default function ArtisanCard({ artisan }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const p = artisan.profile;

  const initials = (name) =>
    name ? name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase() : "?";

  const handleMessage = (e) => {
    e.stopPropagation();
    if (!user) return navigate("/login");
    navigate(`/messages/${artisan.id}`);
  };

  return (
    <div className="artisan-card" onClick={() => navigate(`/artisans/${artisan.id}`)}>
      {/* HEADER */}
      <div className="artisan-card-header">
        {artisan.photo ? (
          <img src={artisan.photo} className="artisan-avatar" />
        ) : (
          <div className="artisan-avatar-placeholder">{initials(artisan.name)}</div>
        )}

        <div className="artisan-info">
          <div className="artisan-name">{artisan.name}</div>
          {p && <span className="badge-trade">⚒️ {p.trade}</span>}
          <div className="artisan-location">📍 {p?.location || artisan.city || "—"}</div>
        </div>
      </div>

      {/* BODY */}
      <div className="artisan-card-body">
        <div className="artisan-rating">
         <Stars
  rating={p?.rating ?? 0}
  artisanId={artisan.id}
  clickable={true}
/>
        </div>

        {p?.description && <p className="artisan-desc">{p.description}</p>}

        {p?.services?.length > 0 && (
          <div className="services-list">
            {p.services.slice(0, 3).map((s, i) => (
              <span key={i} className="service-tag">{s.name}</span>
            ))}
          </div>
        )}
        {/* <div>Price Range: {p?.price_range}</div> */}
      </div>

      {/* FOOTER */}
      <div className="artisan-card-footer">
        {p?.available && (
          <>
            <span className="available-dot" />
            <span className="available-label">Disponible</span>
          </>
        )}

        <div className="spacer" />

        {artisan.phone && (
          <a href={`tel:${artisan.phone}`} className="btn btn-ghost btn-sm" onClick={(e) => e.stopPropagation()}>📞</a>
        )}

        <button className="btn btn-primary btn-sm" onClick={handleMessage}>💬 Message</button>
      </div>
    </div>
  );
}