"use client";

import LoginIcon from "@mui/icons-material/Login";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import { Alert, Box, Button, Paper, Stack, TextField, Typography } from "@mui/material";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { login } from "@/lib/api/auth";
import { saveSession } from "@/lib/auth/tokenStorage";

export function LoginPanel() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@example.com");
  const [password, setPassword] = useState("Admin@12345");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const result = await login({ email, password });
      saveSession(result.token, result.user);
      router.push("/admin");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to sign in");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "1.05fr 0.95fr" },
        background:
          "linear-gradient(135deg, #312e81 0%, #4f46e5 58%, #f6f7fb 58%, #ffffff 100%)"
      }}
    >
      <Stack justifyContent="center" spacing={4} sx={{ color: "white", px: { xs: 3, md: 8 }, py: 6 }}>
        <Box sx={{ width: 58, height: 58, borderRadius: 2.5, display: "grid", placeItems: "center", bgcolor: "rgba(255,255,255,0.14)", border: "1px solid rgba(255,255,255,0.22)", boxShadow: "0 18px 38px rgba(0,0,0,0.22)" }}>
          <ShieldOutlinedIcon fontSize="large" />
        </Box>
        <Box>
          <Typography variant="h1" sx={{ fontSize: { xs: "2rem", md: "3rem" }, maxWidth: 620 }}>
            Subscription control center
          </Typography>
          <Typography sx={{ mt: 2, maxWidth: 560, color: "#e0e7ff", fontSize: "1.05rem" }}>
            Secure access for admins to manage users, subscription ownership, and operational visibility.
          </Typography>
        </Box>
      </Stack>

      <Stack justifyContent="center" sx={{ px: { xs: 2, sm: 5, md: 8 }, py: 6 }}>
        <Paper component="form" onSubmit={handleSubmit} noValidate elevation={0} sx={{ p: { xs: 3, md: 4 }, borderRadius: 3, border: "1px solid", borderColor: "divider", boxShadow: "0 28px 70px rgba(49, 46, 129, 0.14)" }}>
          <Stack spacing={3}>
            <Box>
              <Typography variant="h2">Admin login</Typography>
              <Typography color="text.secondary" sx={{ mt: 0.75 }}>
                Use your admin credentials to continue.
              </Typography>
            </Box>
            {error ? <Alert severity="error">{error}</Alert> : null}
            <TextField label="Email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} fullWidth />
            <TextField
              label="Password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              fullWidth
            />
            <Button type="submit" variant="contained" size="large" startIcon={<LoginIcon />} disabled={isSubmitting}>
              {isSubmitting ? "Signing in" : "Sign in"}
            </Button>
            <Box sx={{ borderRadius: 2, bgcolor: "action.hover", px: 2, py: 1.5 }}>
              <Typography variant="body2" color="text.secondary">
                Admin credentials: admin@example.com / Admin@12345
              </Typography>
            </Box>
          </Stack>
        </Paper>
      </Stack>
    </Box>
  );
}