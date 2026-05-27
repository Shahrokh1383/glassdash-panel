import React from "react";
import ActivityCard from "../shared/cards/ActivityCard";
import Avatar from "../shared/ui/Avatar";
import { useDashboard } from "../../context/dashboard/DashboardContext";

const avatarColors = ["emerald", "gold", "coral", "slate"];

const RecentActivity = () => {
  const { data } = useDashboard();
  const activities = data?.recent_activity || [];

  return (
    <div className="col-12 col-lg-4">
      <ActivityCard title="Recent Activity" subtitle="Latest actions">
        {activities.length === 0 ? (
          <p className="text-muted p-3">No recent activity</p>
        ) : (
          activities.map((activity, idx) => (
            <div key={idx} className="activity-item">
              <Avatar
                name={activity.user?.name || "System"}
                src={activity.user?.avatar}
                colorClass={avatarColors[idx % avatarColors.length]}
              />
              <div className="activity-content">
                <p className="activity-text">
                  <strong>{activity.user?.name || "System"}</strong>{" "}
                  {activity.description}
                </p>
                <span className="activity-time">
                  {new Date(activity.created_at).toLocaleString()}
                </span>
              </div>
            </div>
          ))
        )}
      </ActivityCard>
    </div>
  );
};

export default RecentActivity;