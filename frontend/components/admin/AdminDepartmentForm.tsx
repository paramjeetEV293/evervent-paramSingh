"use client";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SaveIcon from "@mui/icons-material/Save";
import { Alert, Button, CircularProgress, Grid, Paper, Stack, TextField, Typography } from "@mui/material";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { AdminShell } from "./AdminShell";
import { createDepartment, getDepartment, updateDepartment } from "@/lib/api/departments";
import { getToken } from "@/lib/auth/tokenStorage";

interface DepartmentFormValues {
  name: string;
  description: string;
}

interface DepartmentFormErrors {
  name?: string;
  description?: string;
}

interface AdminDepartmentFormProps {
  departmentId?: string;
}

const initialValues: DepartmentFormValues = {
  name: "",
  description: ""
};

export function AdminDepartmentForm({ departmentId }: AdminDepartmentFormProps = {}) {
  const router = useRouter();
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<DepartmentFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(departmentId));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEditMode = Boolean(departmentId);

  useEffect(() => {
    if (!departmentId) {
      return;
    }

    const token = getToken();

    if (!token) {
      router.replace("/login");
      return;
    }

    let isMounted = true;
    setIsLoading(true);
    setSubmitError(null);

    getDepartment(token, departmentId)
      .then((department) => {
        if (!isMounted) {
          return;
        }

        setValues({
          name: department.name,
          description: department.description ?? ""
        });
      })
      .catch((requestError) => {
        if (isMounted) {
          setSubmitError(requestError instanceof Error ? requestError.message : "Unable to load department");
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [departmentId, router]);

  const updateField = (field: keyof DepartmentFormValues) => {
    return (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setValues((currentValues) => ({
        ...currentValues,
        [field]: event.target.value
      }));
      setErrors((currentErrors) => ({
        ...currentErrors,
        [field]: undefined
      }));
    };
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);

    const nextErrors = validateDepartmentForm(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const token = getToken();

    if (!token) {
      router.replace("/login");
      return;
    }

    setIsSubmitting(true);

    try {
      const name = values.name.trim();
      const description = values.description.trim();

      if (departmentId) {
        await updateDepartment(token, departmentId, {
          name,
          description: description || null
        });
      } else {
        await createDepartment(token, {
          name,
          description: description || undefined
        });
      }

      router.push("/admin/departments");
      router.refresh();
    } catch (requestError) {
      setSubmitError(requestError instanceof Error ? requestError.message : `Unable to ${isEditMode ? "update" : "create"} department`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AdminShell
      title={isEditMode ? "Edit department" : "Add department"}
      subtitle={isEditMode ? "Update this team record for subscription allocation" : "Create a team record that subscriptions can be linked to later"}
      action={<Button component={Link} href="/admin/departments" variant="outlined" startIcon={<ArrowBackIcon />}>Back to list</Button>}
    >
      <Stack spacing={2}>
        {submitError ? <Alert severity="error">{submitError}</Alert> : null}

        <Paper component="form" onSubmit={handleSubmit} noValidate variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
          {isLoading ? (
            <Stack direction="row" spacing={1.5} alignItems="center">
              <CircularProgress size={18} />
              <Typography variant="body2" color="text.secondary">Loading department...</Typography>
            </Stack>
          ) : (
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                label="Department name"
                value={values.name}
                onChange={updateField("name")}
                error={Boolean(errors.name)}
                helperText={errors.name}
                fullWidth
                required
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Description"
                value={values.description}
                onChange={updateField("description")}
                error={Boolean(errors.description)}
                helperText={errors.description}
                fullWidth
                multiline
                minRows={4}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} justifyContent="flex-end">
                <Button component={Link} href="/admin/departments" variant="outlined">
                  Cancel
                </Button>
                <Button type="submit" variant="contained" startIcon={<SaveIcon />} disabled={isSubmitting}>
                  {isSubmitting ? "Saving" : isEditMode ? "Update department" : "Save department"}
                </Button>
              </Stack>
            </Grid>
          </Grid>
          )}
        </Paper>
      </Stack>
    </AdminShell>
  );
}

function validateDepartmentForm(values: DepartmentFormValues): DepartmentFormErrors {
  const errors: DepartmentFormErrors = {};

  if (!values.name.trim()) {
    errors.name = "Department name is required";
  }

  if (values.name.trim().length > 120) {
    errors.name = "Department name must be 120 characters or fewer";
  }

  if (values.description.trim().length > 1000) {
    errors.description = "Description must be 1000 characters or fewer";
  }

  return errors;
}