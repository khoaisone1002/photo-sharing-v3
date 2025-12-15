import React from "react";
import {
  Divider,
  List,
  ListItem,
  ListItemText,
  Typography,
} from "@mui/material";
import { Link } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";

function UserList({ loggedInUser }) {
  const [users, setUsers] = React.useState([]);

  React.useEffect(() => {
    // ✅ chưa login thì không fetch và không hiện list
    if (!loggedInUser) {
      setUsers([]);
      return;
    }

    fetchModel("/api/user/list").then((data) => setUsers(data));
  }, [loggedInUser]);

  // ✅ chưa login -> không render gì
  if (!loggedInUser) return null;

  return (
    <div>
      <Typography variant="h6">Danh sách người dùng</Typography>

      <List component="nav">
        {users.map((user) => (
          <React.Fragment key={user._id}>
            <ListItem>
              <Link
                to={`/users/${user._id}`}
                style={{ textDecoration: "none", color: "inherit" }}
              >
                <ListItemText
                  primary={`${user.first_name} ${user.last_name}`}
                />
              </Link>
            </ListItem>
            <Divider />
          </React.Fragment>
        ))}
      </List>
    </div>
  );
}

export default UserList;
