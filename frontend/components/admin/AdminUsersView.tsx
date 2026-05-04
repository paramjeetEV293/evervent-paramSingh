"use client";

import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditIcon from "@mui/icons-material/Edit";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import ShieldIcon from "@mui/icons-material/Shield";
import ToggleOnIcon from "@mui/icons-material/ToggleOn";
import {
  Alert,
  Avatar,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Switch,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AdminShell } from "./AdminShell";
import { GenericDataTable, type GenericTableColumn } from "@/components/common/GenericDataTable";
import { createUser, listUsers, updateUser, type AdminUser } from "@/lib/api/users";
import { getToken } from "@/lib/auth/tokenStorage";

const emptyForm = { name: "", email: "", password: "", role: "USER" as "ADMIN" | "USER", isActive: true };
const emptyEditForm = { name: "", email: "", password: "", role: "USER" as "ADMIN" | "USER", isActive: true };

const avatarPalette = ["#4f46e5", "#6366f1", "#4338ca", "#312e81", "#818cf8"];

export function AdminUsersView() {
  const router = useRouter();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [editForm, setEditForm] = useState(emptyEditForm);
  const [editFormError, setEditFormError] = useState<string | null>(null);
  const [isEditSaving, setIsEditSaving] = useState(false);

  const loadUsers = useCallback(async () => {
    const token = getToken();

    if (!token) {
      router.replace("/login");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      setUsers(await listUsers(token));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to load users");
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const adminCount = users.filter((u) => u.role === "ADMIN").length;
  const activeCount = users.filter((u) => u.isActive).length;

  const columns = useMemo<GenericTableColumn<AdminUser>[]>(() => [
    {
      id: "name",
      label: "User",
      minWidth: 280,
      getValue: (user) => user.name,
      getSearchValue: (user) => `${user.name} ${user.email} ${user.id}`,
      render: (user) => {
        const colorIndex = Math.abs(user.email.split("").reduce((total, letter) => total + letter.charCodeAt(0), 0)) % avatarPalette.length;

        return (
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Avatar
              sx={{
                width: 34,
                height: 34,
                bgcolor: avatarPalette[colorIndex],
                fontSize: 14,
                fontWeight: 800,
              }}
            >
              {user.name.charAt(0).toUpperCase()}
            </Avatar>
            <Stack spacing={0.2} minWidth={0}>
              <Typography fontWeight={800} variant="body2">{user.name}</Typography>
              <Typography variant="caption" color="text.secondary" noWrap maxWidth={210}>{user.id}</Typography>
            </Stack>
          </Stack>
        );
      }
    },
    {
      id: "email",
      label: "Email",
      minWidth: 240,
      getValue: (user) => user.email,
      render: (user) => <Typography variant="body2">{user.email}</Typography>
    },
    {
      id: "role",
      label: "Role",
      minWidth: 130,
      filterOptions: [
        { label: "Admin", value: "ADMIN" },
        { label: "User", value: "USER" }
      ],
      getValue: (user) => user.role,
      getFilterValue: (user) => user.role,
      render: (user) => (
        <Chip
          label={user.role === "ADMIN" ? "Admin" : "User"}
          color={user.role === "ADMIN" ? "secondary" : "primary"}
          size="small"
          variant={user.role === "ADMIN" ? "filled" : "outlined"}
          sx={{ fontWeight: 800, minWidth: 60 }}
        />
      )
    },
    {
      id: "isActive",
      label: "Active",
      align: "center",
      minWidth: 120,
      filterOptions: [
        { label: "Active", value: "ACTIVE" },
        { label: "Inactive", value: "INACTIVE" }
      ],
      getValue: (user) => user.isActive ? 1 : 0,
      getFilterValue: (user) => user.isActive ? "ACTIVE" : "INACTIVE",
      render: (user) => <Switch checked={user.isActive} size="small" color="success" />
    },
    {
      id: "lastLoginAt",
      label: "Last Login",
      minWidth: 150,
      defaultVisible: false,
      getValue: (user) => user.lastLoginAt ? new Date(user.lastLoginAt) : null,
      render: (user) => <Typography variant="body2">{user.lastLoginAt ? formatDate(user.lastLoginAt) : "Never"}</Typography>
    },
    {
      id: "createdAt",
      label: "Joined",
      minWidth: 140,
      getValue: (user) => new Date(user.createdAt),
      render: (user) => <Typography variant="body2">{formatDate(user.createdAt)}</Typography>
    },
    {
      id: "actions",
      label: "Actions",
      align: "right",
      minWidth: 120,
      sortable: false,
      searchable: false,
      getValue: () => "",
      render: (user) => (
        <Stack direction="row" spacing={0.5} justifyContent="flex-end">
          <Tooltip title="Edit user">
            <IconButton aria-label="Edit user" size="small" onClick={() => openEditDialog(user)}>
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete user">
            <IconButton aria-label="Delete user" size="small" color="error">
              <DeleteOutlineIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>
      )
    }
  ], []);

  const openDialog = () => {
    setForm(emptyForm);
    setFormError(null);
    setDialogOpen(true);
  };

  function openEditDialog(user: AdminUser) {
    setEditingUser(user);
    setEditForm({ name: user.name, email: user.email, password: "", role: user.role, isActive: user.isActive });
    setEditFormError(null);
    setEditDialogOpen(true);
  }

  const handleUpdate = async () => {
    if (!editingUser) return;
    if (!editForm.name.trim() || !editForm.email.trim()) {
      setEditFormError("Name and email are required.");
      return;
    }

    const token = getToken();
    if (!token) { router.replace("/login"); return; }

    setIsEditSaving(true);
    setEditFormError(null);

    try {
      const payload: Record<string, unknown> = {
        name: editForm.name,
        email: editForm.email,
        role: editForm.role,
        isActive: editForm.isActive,
      };
      if (editForm.password.trim()) payload.password = editForm.password;

      await updateUser(token, editingUser.id, payload);
      setEditDialogOpen(false);
      void loadUsers();
    } catch (updateError) {
      setEditFormError(updateError instanceof Error ? updateError.message : "Failed to update user");
    } finally {
      setIsEditSaving(false);
    }
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.email.trim() || !form.password.trim()) {
      setFormError("Name, email, and password are required.");
      return;
    }

    const token = getToken();

    if (!token) {
      router.replace("/login");
      return;
    }

    setIsSaving(true);
    setFormError(null);

    try {
      await createUser(token, form);
      setDialogOpen(false);
      void loadUsers();
    } catch (saveError) {
      setFormError(saveError instanceof Error ? saveError.message : "Failed to create user");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AdminShell
      title="Users"
      subtitle="Manage system users, roles, and access"
      action={
        <Button variant="contained" startIcon={<AddIcon />} onClick={openDialog}>
          Add user
        </Button>
      }
    >
      <Stack spacing={2}>
        {/* Summary cards */}
        <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
          <SummaryCard icon={<PeopleAltIcon fontSize="small" />} label="Total users" value={users.length.toString()} color="#4f46e5" />
          <SummaryCard icon={<ShieldIcon fontSize="small" />} label="Admins" value={adminCount.toString()} color="#4338ca" />
          <SummaryCard icon={<ToggleOnIcon fontSize="small" />} label="Active" value={activeCount.toString()} color="#312e81" />
        </Stack>

        {error ? <Alert severity="error">{error}</Alert> : null}

        <GenericDataTable
          columns={columns}
          data={users}
          getRowId={(user) => user.id}
          isLoading={isLoading}
          error={null}
          emptyMessage="No users found"
          searchPlaceholder="Search..."
          initialSort={{ columnId: "name", direction: "asc" }}
          minTableWidth={1120}
          onRefresh={loadUsers}
          tableLabel="Users table"
          filterHelperText="Use filters to narrow users by role or active status. Search by name, email, or user id."
        />
      </Stack>

      {/* ── Edit User Dialog ── */}
      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Edit User</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            {editFormError ? <Alert severity="error">{editFormError}</Alert> : null}
            <TextField
              label="Full Name"
              value={editForm.name}
              onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
              fullWidth
              required
            />
            <TextField
              label="Email"
              type="email"
              value={editForm.email}
              onChange={(e) => setEditForm((f) => ({ ...f, email: e.target.value }))}
              fullWidth
              required
            />
            <TextField
              label="New Password"
              type="password"
              value={editForm.password}
              onChange={(e) => setEditForm((f) => ({ ...f, password: e.target.value }))}
              fullWidth
              helperText="Leave blank to keep the current password"
            />
            <FormControl fullWidth>
              <InputLabel>Role</InputLabel>
              <Select
                label="Role"
                value={editForm.role}
                onChange={(e) => setEditForm((f) => ({ ...f, role: e.target.value as "ADMIN" | "USER" }))}
              >
                <MenuItem value="USER">User</MenuItem>
                <MenuItem value="ADMIN">Admin</MenuItem>
              </Select>
            </FormControl>
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Typography variant="body2">Active</Typography>
              <Switch
                checked={editForm.isActive}
                onChange={(e) => setEditForm((f) => ({ ...f, isActive: e.target.checked }))}
                color="success"
              />
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setEditDialogOpen(false)} disabled={isEditSaving}>Cancel</Button>
          <Button variant="contained" onClick={handleUpdate} disabled={isEditSaving}>
            {isEditSaving ? "Saving…" : "Save Changes"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Add User Dialog ── */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Add User</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            {formError ? <Alert severity="error">{formError}</Alert> : null}
            <TextField
              label="Full Name"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              fullWidth
              required
            />
            <TextField
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              fullWidth
              required
            />
            <TextField
              label="Password"
              type="password"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              fullWidth
              required
              helperText="Minimum 8 characters"
            />
            <FormControl fullWidth>
              <InputLabel>Role</InputLabel>
              <Select
                label="Role"
                value={form.role}
                onChange={(e) => setForm((f) => ({ ...f, role: e.target.value as "ADMIN" | "USER" }))}
              >
                <MenuItem value="USER">User</MenuItem>
                <MenuItem value="ADMIN">Admin</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDialogOpen(false)} disabled={isSaving}>
            Cancel
          </Button>
          <Button variant="contained" onClick={handleSave} disabled={isSaving}>
            {isSaving ? "Saving…" : "Create User"}
          </Button>
        </DialogActions>
      </Dialog>
    </AdminShell>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

interface SummaryCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
}

function SummaryCard({ icon, label, value, color }: SummaryCardProps) {
  return (
    <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, flex: 1 }}>
      <Stack direction="row" alignItems="center" spacing={1.5}>
        <Avatar sx={{ bgcolor: color, width: 38, height: 38 }}>{icon}</Avatar>
        <Stack spacing={0.25}>
          <Typography color="text.secondary" variant="caption">{label}</Typography>
          <Typography variant="h6" fontWeight={800}>{value}</Typography>
        </Stack>
      </Stack>
    </Paper>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-GB").format(new Date(value));
}