import React from "react";
import GlassCard from "../shared/cards/GlassCard";
import Avatar from "../shared/ui/Avatar";
import { useDashboard } from "../../context/dashboard/DashboardContext";
import { useNavigate } from "react-router-dom";

const avatarColors = ["emerald", "gold", "coral", "slate"];

const NewUsersList = () => {
  const { data } = useDashboard();
  const navigate = useNavigate();
  const users = data?.new_users || [];

  return (
    <div className="col-12 col-lg-5">
      <GlassCard className="new-users-card">
        <div className="card-header-custom">
          <div>
            <h3 className="card-title">New Users</h3>
            <p className="card-subtitle">Recently registered users</p>
          </div>
          <button
            className="btn-glass btn-sm"
            onClick={() => navigate("/users")}
          >
            View All
          </button>
        </div>
        <div className="new-users-list">
          {users.map((u, idx) => (
            <div key={u.id} className="new-user-item">
              <Avatar
                  name={u.name}
                  src={u.avatar}
                  colorClass={avatarColors[idx % avatarColors.length]}
              />
              <div className="user-details">
                <span className="user-name">{u.name}</span>
                <span className="user-email">{u.email}</span>
              </div>
              <span className="user-date">
                {new Date(u.created_at).toLocaleDateString()}
              </span>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
};

export default NewUsersList;