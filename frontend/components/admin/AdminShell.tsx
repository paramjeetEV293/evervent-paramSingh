"use client";

import ApartmentIcon from "@mui/icons-material/Apartment";
import AutorenewIcon from "@mui/icons-material/Autorenew";
import BarChartIcon from "@mui/icons-material/BarChart";
import DashboardIcon from "@mui/icons-material/Dashboard";
import LogoutIcon from "@mui/icons-material/Logout";
import MenuIcon from "@mui/icons-material/Menu";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import SubscriptionsIcon from "@mui/icons-material/Subscriptions";
import {
  Avatar,
  Box,
  Chip,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Toolbar,
  Tooltip,
  Typography
} from "@mui/material";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { clearSession, getStoredUser, getToken, type StoredUser } from "@/lib/auth/tokenStorage";

const drawerWidth = 248;

const navItems = [
  { label: "Dashboard", href: "/admin", icon: DashboardIcon },
  { label: "Subscriptions", href: "/admin/subscriptions", icon: SubscriptionsIcon },
  { label: "Renewals", href: "/admin/renewals", icon: AutorenewIcon },
  { label: "Departments", href: "/admin/departments", icon: ApartmentIcon },
  { label: "Users", href: "/admin/users", icon: PeopleAltIcon },
  { label: "Reports", href: "/admin/reports", icon: BarChartIcon }
];

interface AdminShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  action?: ReactNode;
}

export function AdminShell({ title, subtitle, children, action }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<StoredUser | null>(null);

  useEffect(() => {
    const token = getToken();

    if (!token) {
      router.replace("/login");
      return;
    }

    setCurrentUser(getStoredUser());
  }, [router]);

  const handleLogout = () => {
    clearSession();
    router.replace("/login");
  };

  const drawer = (
    <Box sx={{ height: "100%", bgcolor: "primary.dark", color: "primary.contrastText", display: "flex", flexDirection: "column" }}>
      <Box sx={{ px: 2.25, py: 2.25 }}>
        <Typography fontWeight={800} sx={{ letterSpacing: 0 }}>Nebula</Typography>
        <Typography variant="caption" sx={{ color: "#e0e7ff" }}>Powered by Evernest</Typography>
      </Box>
      <Divider sx={{ borderColor: "rgba(255,255,255,0.12)" }} />
      <List sx={{ px: 1.25, py: 2, flex: 1 }}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const selected = pathname === item.href;

          return (
            <ListItemButton
              key={item.href}
              component={Link}
              href={item.href}
              selected={selected}
              onClick={() => setMobileOpen(false)}
              sx={{
                borderRadius: 1.5,
                mb: 0.75,
                color: selected ? "common.white" : "#e0e7ff",
                bgcolor: selected ? "rgba(255,255,255,0.14)" : "transparent",
                "&.Mui-selected": { bgcolor: "rgba(255,255,255,0.18)" },
                "&:hover": { bgcolor: "rgba(255,255,255,0.12)" }
              }}
            >
              <ListItemIcon sx={{ minWidth: 36, color: "inherit" }}>
                <Icon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary={item.label} primaryTypographyProps={{ fontSize: 14, fontWeight: 700 }} />
            </ListItemButton>
          );
        })}
      </List>
      <Box sx={{ p: 2 }}>
        <Chip label="v1.0" size="small" sx={{ bgcolor: "rgba(255,255,255,0.14)", color: "white" }} />
      </Box>
    </Box>
  );

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <Drawer variant="permanent" sx={{ display: { xs: "none", md: "block" }, "& .MuiDrawer-paper": { width: drawerWidth, border: 0 } }} open>
        {drawer}
      </Drawer>
      <Drawer variant="temporary" open={mobileOpen} onClose={() => setMobileOpen(false)} sx={{ display: { xs: "block", md: "none" }, "& .MuiDrawer-paper": { width: drawerWidth, border: 0 } }}>
        {drawer}
      </Drawer>

      <Box sx={{ ml: { md: `${drawerWidth}px` } }}>
        <Toolbar sx={{ minHeight: 68, bgcolor: "background.paper", borderBottom: "1px solid", borderColor: "divider", px: { xs: 2, md: 3 } }}>
          <IconButton onClick={() => setMobileOpen(true)} sx={{ display: { md: "none" }, mr: 1 }} aria-label="Open navigation">
            <MenuIcon />
          </IconButton>
          <Box sx={{ flex: 1 }} />
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Chip label="SUPER ADMIN" size="small" color="primary" sx={{ fontWeight: 800 }} />
            <Typography variant="body2" color="text.secondary" sx={{ display: { xs: "none", sm: "block" } }}>
              {currentUser?.name ?? "Admin"}
            </Typography>
            <Avatar sx={{ width: 34, height: 34, bgcolor: "primary.main", fontSize: 14 }}>{currentUser?.name?.charAt(0) ?? "A"}</Avatar>
            <Tooltip title="Logout">
              <IconButton aria-label="Logout" onClick={handleLogout}>
                <LogoutIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Stack>
        </Toolbar>

        <Box component="main" sx={{ p: { xs: 2, md: 3 }, width: "100%" }}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} justifyContent="space-between" alignItems={{ sm: "center" }} sx={{ mb: 3 }}>
            <Box>
              <Typography variant="h1" sx={{ fontSize: "1.65rem" }}>{title}</Typography>
              <Typography color="text.secondary" variant="body2">{subtitle}</Typography>
            </Box>
            {action}
          </Stack>
          {children}
        </Box>
      </Box>
    </Box>
  );
}