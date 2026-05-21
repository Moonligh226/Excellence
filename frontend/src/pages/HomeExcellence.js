import { Button, Box, Typography, Grid, Card, CardContent } from "@mui/material";
import { useState } from "react";
import StepFormExcellence from "../components/StepFormExcellence";
import { 
  EmojiEvents, School, TrendingUp, Groups, 
  Science, AccountBalance, MenuBook, Psychology 
} from "@mui/icons-material";
import "../Excellence.css";

const domaines = [
  { icon: <Science />, nom: "Sciences de la Santé", color: "#e74c3c" },
  { icon: <Psychology />, nom: "Sciences et Technologies", color: "#3498db" },
  { icon: <School />, nom: "Sciences Agricoles", color: "#27ae60" },
  { icon: <AccountBalance />, nom: "Sciences Juridiques", color: "#9b59b6" },
  { icon: <TrendingUp />, nom: "Sciences Économiques", color: "#f39c12" },
  { icon: <Groups />, nom: "Sciences de l'Homme", color: "#1abc9c" },
  { icon: <MenuBook />, nom: "Lettres et Arts", color: "#e67e22" },
  { icon: <School />, nom: "Sciences de l'Éducation", color: "#34495e" }
];

export default function HomeExcellence() {
  const [open, setOpen] = useState(false);

  return (
    <Box sx={{ minHeight: '100vh' }}>
      {/* Hero Section */}
      <Box className="hero-section">
        <Box sx={{ maxWidth: 1200, mx: 'auto' }}>
          <Typography variant="h2" sx={{ fontWeight: 800, mb: 2, textShadow: '2px 2px 4px rgba(0,0,0,0.3)' }}>
             Prix d'Excellence de la Recherche Scientifique
          </Typography>
          <Typography variant="h5" sx={{ mb: 3, opacity: 0.95 }}>
            Valoriser l'excellence et l'innovation scientifique au Burkina Faso
          </Typography>
          <Button
            variant="contained"
            size="large"
            onClick={() => setOpen(true)}
            className="btn-excellence pulse"
            sx={{ 
              fontSize: '1.2rem', 
              py: 2, 
              px: 4,
              bgcolor: '#d4af37',
              '&:hover': { bgcolor: '#c4a030' }
            }}
            startIcon={<EmojiEvents />}
          >
            Déposer ma candidature
          </Button>
        </Box>
      </Box>

      {/* Prix Section */}
      <Box sx={{ py: 6, px: 3, bgcolor: 'white' }}>
        <Box sx={{ maxWidth: 1200, mx: 'auto' }}>
          <Typography variant="h3" sx={{ textAlign: 'center', mb: 4, color: '#1a5f3f', fontWeight: 700 }}>
            🏆 Les Prix
          </Typography>
          <Grid container spacing={4}>
            <Grid item xs={12} md={6}>
              <Card className="card-excellence" sx={{ height: '100%', background: 'linear-gradient(135deg, #c41e3a 0%, #8b1528 100%)', color: 'white' }}>
                <CardContent sx={{ p: 4 }}>
                  <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>
                    🏆 Prix Thomas SANKARA
                  </Typography>
                  <Typography variant="h5" sx={{ mb: 2, color: '#ffd700' }}>
                    25 000 000 FCFA
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    Grand Prix de la recherche et l'innovation
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    + Possibilité de financement de projet au FOSER BANGR BAOOBO
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card className="card-excellence" sx={{ height: '100%', background: 'linear-gradient(135deg, #d4af37 0%, #aa8c2a 100%)', color: 'white' }}>
                <CardContent sx={{ p: 4 }}>
                  <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>
                    🥇 Prix d'Excellence par Volet
                  </Typography>
                  <Typography variant="h5" sx={{ mb: 2 }}>
                    10 000 000 FCFA
                  </Typography>
                  <Typography variant="body1">
                    5 volets de recherche à primer
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card className="card-excellence" sx={{ height: '100%', background: 'linear-gradient(135deg, #17a2b8 0%, #117a8b 100%)', color: 'white' }}>
                <CardContent sx={{ p: 4 }}>
                  <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>
                    🌟 Prix Spécial Jeune
                  </Typography>
                  <Typography variant="h5" sx={{ mb: 2 }}>
                    2 500 000 FCFA
                  </Typography>
                  <Typography variant="body1">
                    Pour les chercheurs de 35 ans maximum
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card className="card-excellence" sx={{ height: '100%', background: 'linear-gradient(135deg, #e91e63 0%, #c2185b 100%)', color: 'white' }}>
                <CardContent sx={{ p: 4 }}>
                  <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>
                    🔬 Prix Spécial Femme
                  </Typography>
                  <Typography variant="h5" sx={{ mb: 2 }}>
                    2 500 000 FCFA
                  </Typography>
                  <Typography variant="body1">
                    Valoriser l'excellence féminine en recherche
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Box>
      </Box>

      {/* Domaines Section */}
      <Box sx={{ py: 6, px: 3, bgcolor: '#f8f9fa' }}>
        <Box sx={{ maxWidth: 1200, mx: 'auto' }}>
          <Typography variant="h3" sx={{ textAlign: 'center', mb: 4, color: '#1a5f3f', fontWeight: 700 }}>
            📚 Les différent Domaines
          </Typography>
          <Grid container spacing={3}>
            {domaines.map((domaine, index) => (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <Card className="card-excellence fade-in" sx={{ textAlign: 'center', height: '100%' }}>
                  <CardContent>
                    <Box sx={{ fontSize: 48, color: domaine.color, mb: 2 }}>
                      {domaine.icon}
                    </Box>
                    <Typography variant="h6" sx={{ fontWeight: 600, color: '#1a5f3f' }}>
                      {domaine.nom}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Box>

      {/* Volets Section */}
      <Box sx={{ py: 6, px: 3, bgcolor: 'white' }}>
        <Box sx={{ maxWidth: 1200, mx: 'auto' }}>
          <Typography variant="h3" sx={{ textAlign: 'center', mb: 4, color: '#1a5f3f', fontWeight: 700 }}>
            🎯 Les différents Volets
          </Typography>
          <Grid container spacing={3}>
            {[
              { num: 1, titre: "Innovation scientifique à fort impact sociétal potentiel", icon: "💡" },
              { num: 2, titre: "Excellence en recherche fondamentale", icon: "🔬" },
              { num: 3, titre: "Recherche interdisciplinaire et collaborative", icon: "🤝" },
              { num: 4, titre: "Innovations numériques et technologies émergentes", icon: "💻" },
              { num: 5, titre: "Lettres, sciences humaines, sociales et gouvernances", icon: "📖" }
            ].map((volet) => (
              <Grid item xs={12} md={6} key={volet.num}>
                <Card className="card-excellence">
                  <CardContent sx={{ display: 'flex', gap: 2, alignItems: 'start' }}>
                    <Typography variant="h3" sx={{ color: '#d4af37', fontWeight: 700 }}>
                      {volet.icon}
                    </Typography>
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 700, color: '#1a5f3f', mb: 1 }}>
                        Volet {volet.num}
                      </Typography>
                      <Typography variant="body1">
                        {volet.titre}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Box>

      {/* CTA Section */}
      <Box sx={{ py: 6, px: 3, bgcolor: '#1a5f3f', color: 'white', textAlign: 'center' }}>
        <Typography variant="h3" sx={{ fontWeight: 700, mb: 2 }}>
          Prêt à candidater ?
        </Typography>
        <Typography variant="h6" sx={{ mb: 4, opacity: 0.9 }}>
          Rejoignez l'excellence de la recherche scientifique burkinabè
        </Typography>
        <Button
          variant="contained"
          size="large"
          onClick={() => setOpen(true)}
          sx={{ 
            bgcolor: '#d4af37', 
            color: '#1a5f3f',
            fontSize: '1.1rem',
            py: 2,
            px: 4,
            fontWeight: 700,
            '&:hover': { bgcolor: '#c4a030' }
          }}
          startIcon={<EmojiEvents />}
        >
          Commencer ma candidature
        </Button>
      </Box>

      <StepFormExcellence open={open} setOpen={setOpen} />
    </Box>
  );
}
