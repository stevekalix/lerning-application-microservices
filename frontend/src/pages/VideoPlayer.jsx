import { useParams } from "react-router-dom";

const VideoPlayer = () => {
  const { courseId } = useParams();

  return (
    <div className="card">
      <h2>Video Player</h2>
      <p>Course: {courseId}</p>
      <div style={{ marginTop: "12px" }}>
        <div
          style={{
            background: "#111827",
            height: "320px",
            borderRadius: "8px"
          }}
        />
      </div>
      <p style={{ marginTop: "12px" }}>Video placeholder for MVP.</p>
    </div>
  );
};

export default VideoPlayer;

