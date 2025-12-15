import React from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import { useLocation, useParams, useNavigate } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
import "./styles.css";

function TopBar({ loggedInUser, setLoggedInUser, onUploadSuccess }) {
  const location = useLocation();
  const { userId } = useParams();
  const navigate = useNavigate();

  const [rightText, setRightText] = React.useState("Photo Sharing App");

  // ✅ modal add photo
  const [openAdd, setOpenAdd] = React.useState(false);
  const [selectedFile, setSelectedFile] = React.useState(null);
  const [uploading, setUploading] = React.useState(false);


  // ✅ upload trong modal
  const handleUpload = async () => {
    if (!selectedFile) return;

    const formData = new FormData();
    formData.append("photo", selectedFile);

    setUploading(true);
    try {
      const res = await fetch(
        "https://pj8rfx-4000.csb.app/api/photo/photos/new",
        {
          method: "POST",
          credentials: "include",
          body: formData,
        }
      );

      if (!res.ok) throw new Error(await res.text());

      // báo để UserPhotos tự hiện ảnh mới
      onUploadSuccess && onUploadSuccess();

      // đóng modal + reset
      setOpenAdd(false);
      setSelectedFile(null);
    } catch (err) {
      console.error(err);
      alert("Upload failed!");
    } finally {
      setUploading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("https://pj8rfx-4000.csb.app/api/admin/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch {}
    setLoggedInUser(null);
    navigate("/users");
  };

  return (
    <>
      <AppBar position="static" className="topbar-appBar">
        <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
          <Typography variant="h6" color="inherit">
            {rightText}
          </Typography>

          {loggedInUser ? (
            <div className="topbar-right">

              {/* ✅ chỉ có nút Add Photo */}
              <Button
                className="topbar-add-btn"
                color="inherit"
                variant="outlined"
                onClick={() => setOpenAdd(true)}
              >
                Add Photo
              </Button>
              
              <Typography
                className="topbar-greeting"
                variant="subtitle1"
                color="inherit"
              >
                Hi {loggedInUser.first_name}
              </Typography>
              <Button
                className="topbar-logout-btn"
                color="inherit"
                variant="outlined"
                onClick={handleLogout}
              >
                Logout
              </Button>
            </div>
          ) : (
            <Typography variant="subtitle1" color="inherit">
              Please Login
            </Typography>
          )}
        </Toolbar>
      </AppBar>

      {/* ✅ MODAL đè lên trang  */}
      <Dialog open={openAdd} onClose={() => !uploading && setOpenAdd(false)}>
        <DialogTitle>Add Photo</DialogTitle>

        <DialogContent>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setSelectedFile(e.target.files[0])}
          />
          {!selectedFile && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Please choose an image file (jpg/png).
            </Typography>
          )}
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => {
              setOpenAdd(false);
              setSelectedFile(null);
            }}
            disabled={uploading}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleUpload}
            disabled={!selectedFile || uploading}
          >
            {uploading ? (
              <CircularProgress size={18} color="inherit" />
            ) : (
              "Upload"
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default TopBar;
