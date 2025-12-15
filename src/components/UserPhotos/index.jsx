import React from "react";
import { Typography, Box, TextField, Button } from "@mui/material";
import { useParams, Link } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";

function UserPhotos({ loggedInUser }) {
  const { userId } = useParams();
  const [photos, setPhotos] = React.useState([]);

  // ✅ lưu text comment theo từng photo
  const [newComments, setNewComments] = React.useState({});

  React.useEffect(() => {
    fetchModel(`/api/photo/${userId}`).then((data) => setPhotos(data));
  }, [userId]);

  // ✅ submit comment
  const handleAddComment = async (photoId) => {
    const text = (newComments[photoId] || "").trim();
    if (!text) return;

    try {
      // gọi BE Problem 2 (dùng full URL để chắc ăn)
      const res = await fetch(
        `https://pj8rfx-4000.csb.app/api/photo/commentsOfPhoto/${photoId}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ comment: text }),
        }
      );

      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg);
      }

      const createdComment = await res.json(); 
      // backend bạn trả {comment, user_id, date_time} (có thể không có _id)

      // ✅ update UI ngay
      setPhotos((prevPhotos) =>
        prevPhotos.map((p) =>
          p._id === photoId
            ? {
                ...p,
                comments: [
                  ...(p.comments || []),
                  {
                    _id: createdComment._id || `${Date.now()}`, // nếu BE không trả _id
                    comment: createdComment.comment,
                    date_time: createdComment.date_time,
                    user: {
                      _id: loggedInUser._id,
                      first_name: loggedInUser.first_name,
                      last_name: loggedInUser.last_name,
                    },
                  },
                ],
              }
            : p
        )
      );

      // clear input
      setNewComments((prev) => ({ ...prev, [photoId]: "" }));
    } catch (e) {
      console.error(e);
      alert("Add comment failed!");
    }
  };

  if (!photos.length)
    return <Typography>Không có ảnh hoặc đang tải...</Typography>;

  return (
    <Box p={2}>
      {photos.map((photo) => (
        <Box key={photo._id} mb={4}>
          {/* HIỂN THỊ ẢNH */}
          <img 
            src={`https://pj8rfx-4000.csb.app/images/${photo.file_name}`}
            alt={photo.file_name}
            className="user-photo"
          />

          {/* NGÀY */}
          <Typography variant="caption" display="block">
            {new Date(photo.date_time).toLocaleString()}
          </Typography>

          {/* ✅ THÊM COMMENT MỚI */}
          <Box mt={2}>
            <TextField
              fullWidth
              size="small"
              label="Add a comment"
              value={newComments[photo._id] || ""}
              onChange={(e) =>
                setNewComments((prev) => ({
                  ...prev,
                  [photo._id]: e.target.value,
                }))
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleAddComment(photo._id);
                }
              }}
            />

            <Button
              variant="contained"
              size="small"
              style={{ marginTop: 6 }}
              onClick={() => handleAddComment(photo._id)}
              disabled={!(newComments[photo._id] || "").trim()}
            >
              Comment
            </Button>
          </Box>

          {/* COMMENT */}
          <Box mt={1}>
            {photo.comments.length === 0 ? (
              <Typography
                variant="body2"
                ml={2}
                color="text.secondary"
                style={{ fontStyle: "italic" }}
              >
                (Không có comment nào.)
              </Typography>
            ) : (
              photo.comments.map((c) => (
                <Box key={c._id} ml={2} mb={1}>
                  <Typography variant="body2">
                    {c.user ? (
                      <Link to={`/users/${c.user._id}`}>
                        {c.user.first_name} {c.user.last_name}
                      </Link>
                    ) : (
                      <span style={{ color: "gray" }}>Unknown user</span>
                    )}
                    : {c.comment}
                  </Typography>

                  <Typography variant="caption">
                    {new Date(c.date_time).toLocaleString()}
                  </Typography>
                </Box>
              ))
            )}
          </Box>

        </Box>
      ))}
    </Box>
  );
}

export default UserPhotos;
