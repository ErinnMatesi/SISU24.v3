import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Leaderboard.css";

const categories = [
  { key: "male_24hr", label: "Male 24HR" },
  { key: "female_24hr", label: "Female 24HR" },
  { key: "teams_24hr", label: "24HR Teams" },
  { key: "100miler", label: "100 Milers" }
];

const trailHeaders = {
  1: "/assets/images/headers/SnoqueraHeader.png",
  2: "/assets/images/headers/NobleHeader.png",
  3: "/assets/images/headers/LRPHeader.png",
  4: "/assets/images/headers/DallesHeader.png",
  5: "/assets/images/headers/LRLHeader.png",
  6: "/assets/images/headers/GoatHeader.png",
  7: "/assets/images/headers/LeaderHeader.png"
};

const Leaderboard = () => {
  const [categoryData, setCategoryData] = useState({});
  const [trailData, setTrailData] = useState([]);

  useEffect(() => {
    fetchAllData();
    const interval = setInterval(fetchAllData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchAllData = async () => {
    try {
      const catResults = {};
      for (const { key } of categories) {
        const res = await axios.get(`/leaderboard/category/${key}`);
        catResults[key] = res.data;
      }
      setCategoryData(catResults);

      const trailRes = await axios.get("/leaderboard/trails");
      setTrailData(trailRes.data);
    } catch (err) {
      console.error("Failed to fetch leaderboard data:", err);
    }
  };

  const renderCategoryBox = (key, label) => (
    <div key={key} className="category-box">
      <div className="category-header-image">
        <h2 className="category-header">{label}</h2>
      </div>

      <ul className="category-list">
        {(categoryData[key] || []).map((entry, index) => (
          <li className="category-names" key={`${key}-${entry.id}`}>
            {index + 1}.{" "}
            {key === "teams_24hr"
              ? `${entry.team_name}: ${entry.total_points}`
              : key === "100miler"
                ? `${entry.first_name} ${entry.last_name} #${entry.bib_number}: ${entry.total_miles}`
                : `${entry.first_name} ${entry.last_name} #${entry.bib_number}: ${entry.total_points}`}
          </li>
        ))}
      </ul>
    </div>
  );

  const renderTrailBox = (trail) => {
    const now = new Date();

    const formatDuration = (mins) => {
      const hrs = Math.floor(mins / 60);
      const minutes = mins % 60;
      return `${hrs}hr ${String(minutes).padStart(2, "0")}min`;
    };

    return (
      <div key={trail.trail_id} className="trail-box">
        <div
          className="trail-header"
          style={{ backgroundImage: `url(${trailHeaders[trail.trail_id] || trailHeaders[7]})` }}
        >
          <h2 className="trail-name">{trail.trail_name}</h2>
          <p className="trail-stats">{trail.distance} mi <br></br> {trail.elevation_gain} ft</p>
        </div>
        <div className="trail-content">
          <p className="bonus-remainders">
            Gold Remaining: {trail.ping_pong_balls_remaining} <br></br> Silver Remaining: {trail.crystals_remaining}
          </p>
          <ul className="racer-list">
            {(trail.active_runners || []).map((runner) => {
              const startTime = new Date(runner.start_time);
              const minsOut = Math.floor((now - startTime) / 60000);
              const isOverTime = minsOut > (trail.time_limit_minutes || 90);

              return (
                <li
                  key={runner.racer_id}
                  className={isOverTime ? "overtime" : ""}
                >
                  #{runner.bib_number} - {runner.first_name} {runner.last_name} - Out {formatDuration(minsOut)}
                  {runner.is_100_miler && " \u{1F4AF}"}
                  {isOverTime && " \u{1F6A9}"}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    );
  };

  return (
    <div>
      <div className="trail-section">
        {trailData.map((trail) => renderTrailBox(trail))}
      </div>
      
      <div className="category-section">
        <div className="category-boxes">
          {categories.map(({ key, label }) => renderCategoryBox(key, label))}
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;
