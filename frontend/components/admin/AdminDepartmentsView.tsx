"use client";

import AddIcon from "@mui/icons-material/Add";
import ApartmentIcon from "@mui/icons-material/Apartment";
import EditIcon from "@mui/icons-material/Edit";
import {
  Alert,
  Avatar,
  Box,
  Button,
  IconButton,
  Paper,
  Stack,
  Tooltip,
  Typography
} from "@mui/material";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AdminShell } from "./AdminShell";
import { GenericDataTable, type GenericTableColumn } from "@/components/common/GenericDataTable";
import { listDepartments, type AdminDepartment } from "@/lib/api/departments";
import { getToken } from "@/lib/auth/tokenStorage";

const DEPT_COLORS = ["#4f46e5", "#6366f1", "#4338ca", "#312e81", "#818cf8"];

export function AdminDepartmentsView() {
  const router = useRouter();
  const [departments, setDepartments] = useState<AdminDepartment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadDepartments = useCallback(async () => {
    const token = getToken();
    if (!token) { router.replace("/login"); return; }
    setIsLoading(true);
    setError(null);
    try {
      setDepartments(await listDepartments(token));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load departments");
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  useEffect(() => { void loadDepartments(); }, [loadDepartments]);

  const totalSubs = departments.reduce((t, d) => t + d.subscriptionCount, 0);
  const columns = useMemo<GenericTableColumn<AdminDepartment>[]>(() => [
    {
      id: "name",
      label: "Department",
      minWidth: 280,
      getValue: (department) => department.name,
      getSearchValue: (department) => `${department.name} ${department.id}`,
      render: (department) => {
        const colorIndex = Math.abs(department.name.split("").reduce((total, letter) => total + letter.charCodeAt(0), 0)) % DEPT_COLORS.length;

        return (
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Avatar sx={{ width: 34, height: 34, bgcolor: DEPT_COLORS[colorIndex] }}>
              <ApartmentIcon sx={{ fontSize: 17 }} />
            </Avatar>
            <Box>
              <Typography fontWeight={800} variant="body2">{department.name}</Typography>
              <Typography variant="caption" color="text.secondary" noWrap sx={{ display: "block", maxWidth: 210 }}>{department.id}</Typography>
            </Box>
          </Stack>
        );
      }
    },
    {
      id: "description",
      label: "Description",
      minWidth: 360,
      getValue: (department) => department.description ?? "",
      render: (department) => (
        <Typography variant="body2" color="text.secondary" noWrap sx={{ maxWidth: 420 }}>
          {department.description ?? "No description"}
        </Typography>
      )
    },
    {
      id: "subscriptionCount",
      label: "Subscriptions",
      align: "center",
      minWidth: 150,
      filterOptions: [
        { label: "Linked", value: "LINKED" },
        { label: "No subscriptions", value: "EMPTY" }
      ],
      getValue: (department) => department.subscriptionCount,
      getFilterValue: (department) => (department.subscriptionCount > 0 ? "LINKED" : "EMPTY"),
      render: (department) => (
        <Box sx={{ display: "inline-flex", px: 1.5, py: 0.35, borderRadius: 10, bgcolor: department.subscriptionCount > 0 ? "action.selected" : "background.default" }}>
          <Typography sx={{ fontSize: 12, fontWeight: 900, color: department.subscriptionCount > 0 ? "primary.dark" : "text.disabled" }}>{department.subscriptionCount}</Typography>
        </Box>
      )
    },
    {
      id: "createdAt",
      label: "Created",
      minWidth: 140,
      getValue: (department) => new Date(department.createdAt),
      render: (department) => <Typography variant="body2">{formatDate(department.createdAt)}</Typography>
    },
    {
      id: "updatedAt",
      label: "Updated",
      minWidth: 140,
      getValue: (department) => new Date(department.updatedAt),
      render: (department) => <Typography variant="body2">{formatDate(department.updatedAt)}</Typography>
    },
    {
      id: "actions",
      label: "Actions",
      align: "right",
      minWidth: 110,
      sortable: false,
      searchable: false,
      getValue: () => "",
      render: (department) => (
        <Tooltip title="Edit department">
          <IconButton component={Link} href={`/admin/departments/${department.id}`} aria-label="Edit department" size="small">
            <EditIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )
    }
  ], []);

  return (
    <AdminShell
      title="Departments"
      subtitle="Track ownership, allocation, and subscription concentration by team"
      action={<Button component={Link} href="/admin/departments/create" variant="contained" startIcon={<AddIcon />}>Add department</Button>}
    >
      <Stack spacing={2}>
        <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
          {[
            { label: "Departments",          value: departments.length, color: "#4f46e5", light: "#eef2ff" },
            { label: "Linked Subscriptions", value: totalSubs,          color: "#312e81", light: "#eef2ff" },
          ].map((stat) => (
            <Paper key={stat.label} variant="outlined" sx={{ px: 2.5, py: 1.5, borderRadius: 2, minWidth: 160, borderLeft: `4px solid ${stat.color}`, bgcolor: stat.light }}>
              <Typography sx={{ fontSize: "1.65rem", fontWeight: 800, color: stat.color, lineHeight: 1.1 }}>{isLoading ? "—" : stat.value}</Typography>
              <Typography variant="caption" sx={{ color: stat.color, fontWeight: 600 }}>{stat.label}</Typography>
            </Paper>
          ))}
        </Stack>

        {error ? <Alert severity="error">{error}</Alert> : null}

        <GenericDataTable
          columns={columns}
          data={departments}
          getRowId={(department) => department.id}
          isLoading={isLoading}
          error={null}
          emptyMessage="No departments found"
          searchPlaceholder="Search..."
          initialSort={{ columnId: "name", direction: "asc" }}
          minTableWidth={1080}
          onRefresh={loadDepartments}
          tableLabel="Departments table"
          filterHelperText="Use the search box to filter departments by name or description. Open filters to narrow by subscription usage."
        />
      </Stack>
    </AdminShell>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-GB").format(new Date(value));
}