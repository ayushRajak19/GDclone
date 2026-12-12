import { Box, Container, Typography } from '@mui/material'

function App() {
  return (
    <Container maxWidth="md">
      <Box sx={{ py: 8 }}>
        <Typography variant="h3" component="h1" gutterBottom>
          GD Clone
        </Typography>
        <Typography color="text.secondary">
          Project setup is ready. Product features will be added in later phases.
        </Typography>
      </Box>
    </Container>
  )
}

export default App
