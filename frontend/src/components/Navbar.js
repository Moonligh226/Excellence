import { AppBar, Toolbar, Typography, Button, Box } from "@mui/material";
import { Home, Folder, EmojiEvents } from "@mui/icons-material";
import "../Excellence.css";

export default function Navbar({ setPage }) {
  return (
    <AppBar position="static" className="navbar-excellence">
      <Toolbar>
        <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
          <Typography variant="h6" className="navbar-brand">
            <span className="flag-icon">BF</span>
            Prix d'Excellence
          </Typography>
        </Box>

        <Button 
          color="inherit" 
          onClick={() => setPage("home")}
          startIcon={<Home />}
          className="nav-link"
        >
          Accueil
        </Button>

        <Button 
          color="inherit" 
          onClick={() => setPage("mes")}
          startIcon={<Folder />}
          className="nav-link"
        >
          Mes candidatures
        </Button>
      </Toolbar>
    </AppBar>
  );
}