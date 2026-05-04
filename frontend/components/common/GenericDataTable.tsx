"use client";

import ClearIcon from "@mui/icons-material/Clear";
import FilterListIcon from "@mui/icons-material/FilterList";
import RefreshIcon from "@mui/icons-material/Refresh";
import SearchIcon from "@mui/icons-material/Search";
import ViewColumnIcon from "@mui/icons-material/ViewColumn";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Collapse,
  Divider,
  FormControl,
  FormControlLabel,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Popover,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  TextField,
  Tooltip,
  Typography,
  type SxProps,
  type Theme
} from "@mui/material";
import { useMemo, useRef, useState, type ReactNode } from "react";

export type GenericSortDirection = "asc" | "desc";
type SortPrimitive = string | number | boolean | Date | null | undefined;

export interface GenericFilterOption {
  label: string;
  value: string;
}

export interface GenericTableColumn<TData> {
  id: string;
  label: string;
  align?: "left" | "right" | "center";
  defaultVisible?: boolean;
  minWidth?: number;
  sortable?: boolean;
  searchable?: boolean;
  filterOptions?: GenericFilterOption[];
  getValue: (row: TData) => SortPrimitive;
  getSearchValue?: (row: TData) => string;
  getFilterValue?: (row: TData) => string;
  render?: (row: TData) => ReactNode;
}

interface GenericDataTableProps<TData> {
  columns: GenericTableColumn<TData>[];
  data: TData[];
  getRowId: (row: TData) => string;
  isLoading?: boolean;
  error?: string | null;
  emptyMessage?: string;
  searchPlaceholder?: string;
  initialSort?: {
    columnId: string;
    direction?: GenericSortDirection;
  };
  minTableWidth?: number;
  toolbarActions?: ReactNode;
  onRefresh?: () => void;
  tableLabel?: string;
  filterHelperText?: string;
  sx?: SxProps<Theme>;
}

export function GenericDataTable<TData>({
  columns,
  data,
  getRowId,
  isLoading = false,
  error = null,
  emptyMessage = "No records found",
  searchPlaceholder = "Search table",
  initialSort,
  minTableWidth = 980,
  toolbarActions,
  onRefresh,
  tableLabel = "Data table",
  filterHelperText = "Use the filters and search box to narrow the table results.",
  sx
}: GenericDataTableProps<TData>) {
  const defaultVisibleColumns = useMemo(
    () => new Set(columns.filter((column) => column.defaultVisible !== false).map((column) => column.id)),
    [columns]
  );
  const firstSortableColumnId = columns.find((column) => column.sortable !== false)?.id ?? columns[0]?.id ?? "";
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>(initializeFilters(columns));
  const [visibleColumnIds, setVisibleColumnIds] = useState(defaultVisibleColumns);
  const [sortColumnId, setSortColumnId] = useState(initialSort?.columnId ?? firstSortableColumnId);
  const [sortDirection, setSortDirection] = useState<GenericSortDirection>(initialSort?.direction ?? "asc");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [columnAnchor, setColumnAnchor] = useState<HTMLButtonElement | null>(null);
  const columnButtonRef = useRef<HTMLButtonElement>(null);

  const filterableColumns = columns.filter((column) => column.filterOptions && column.filterOptions.length > 0);
  const visibleColumns = columns.filter((column) => visibleColumnIds.has(column.id));
  const activeFilterCount = Object.values(filters).filter((value) => value !== "ALL").length + (search.trim() ? 1 : 0);
  const activeSortColumn = columns.find((column) => column.id === sortColumnId);

  const rows = useMemo<TData[]>(() => {
    const query = search.trim().toLowerCase();

    const filteredRows = data.filter((row) => {
        if (query) {
          const searchableText = columns
            .filter((column) => column.searchable !== false)
            .map((column) => column.getSearchValue?.(row) ?? valueToString(column.getValue(row)))
            .join(" ")
            .toLowerCase();

          if (!searchableText.includes(query)) {
            return false;
          }
        }

        for (const column of filterableColumns) {
          const selectedValue = filters[column.id];

          if (selectedValue && selectedValue !== "ALL") {
            const rowValue = column.getFilterValue?.(row) ?? valueToString(column.getValue(row));

            if (rowValue !== selectedValue) {
              return false;
            }
          }
        }

        return true;
      });

    return [...filteredRows].sort((left, right) => compareRows(left, right, activeSortColumn, sortDirection));
  }, [activeSortColumn, columns, data, filterableColumns, filters, search, sortDirection]);

  const handleSort = (columnId: string) => {
    const column = columns.find((item) => item.id === columnId);

    if (!column || column.sortable === false) {
      return;
    }

    if (sortColumnId === columnId) {
      setSortDirection((currentDirection) => (currentDirection === "asc" ? "desc" : "asc"));
      return;
    }

    setSortColumnId(columnId);
    setSortDirection("asc");
  };

  const clearControls = () => {
    setSearch("");
    setFilters(initializeFilters(columns));
  };

  const toggleColumn = (columnId: string) => {
    setVisibleColumnIds((currentIds) => {
      const nextIds = new Set(currentIds);

      if (nextIds.has(columnId)) {
        if (nextIds.size === 1) {
          return currentIds;
        }

        nextIds.delete(columnId);
      } else {
        nextIds.add(columnId);
      }

      return nextIds;
    });
  };

  return (
    <Stack spacing={2} sx={sx}>
      {error ? <Alert severity="error">{error}</Alert> : null}

      <Paper variant="outlined" sx={{ borderRadius: 3, borderColor: "divider", overflow: "hidden", boxShadow: "0 18px 45px rgba(49, 46, 129, 0.08)" }}>
        <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems={{ xs: "stretch", md: "center" }} spacing={1.5} sx={{ px: 2, py: 1.25, bgcolor: "background.paper" }}>
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
            <Button
              startIcon={<FilterListIcon />}
              onClick={() => setFiltersOpen((open) => !open)}
              variant="contained"
              size="small"
              sx={{ bgcolor: "primary.main", boxShadow: "0 10px 20px rgba(79,70,229,0.18)", "&:hover": { bgcolor: "primary.dark" } }}
            >
              Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
            </Button>
            {activeFilterCount > 0 ? <Button size="small" startIcon={<ClearIcon />} onClick={clearControls} sx={{ color: "text.secondary" }}>Reset</Button> : null}
            {toolbarActions}
          </Stack>

          <Stack direction="row" spacing={1} alignItems="center" justifyContent="flex-end">
            <TextField
              placeholder={searchPlaceholder}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              size="small"
              sx={{ width: { xs: "100%", sm: 240 } }}
              InputProps={{
                startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" sx={{ color: "text.disabled" }} /></InputAdornment>,
                endAdornment: search ? <InputAdornment position="end"><IconButton aria-label="Clear search" onClick={() => setSearch("")} size="small"><ClearIcon fontSize="small" /></IconButton></InputAdornment> : null
              }}
            />
            {onRefresh ? (
              <Tooltip title="Refresh data">
                <span>
                  <IconButton aria-label="Refresh data" onClick={onRefresh} disabled={isLoading} size="small" sx={{ border: "1px solid", borderColor: "divider", borderRadius: 1.5, color: "text.secondary" }}>
                    <RefreshIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
            ) : null}
            <Tooltip title="Choose visible columns">
              <IconButton ref={columnButtonRef} aria-label="Choose visible columns" onClick={() => setColumnAnchor(columnButtonRef.current)} size="small" sx={{ border: "1px solid", borderColor: "divider", borderRadius: 1.5, color: "text.secondary" }}>
                <ViewColumnIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Stack>
        </Stack>

        <Collapse in={filtersOpen}>
          <Divider />
          <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} alignItems={{ md: "center" }} justifyContent="space-between" sx={{ px: 2, py: 1.5, bgcolor: "background.default" }}>
            <Typography variant="body2" color="text.secondary">{filterHelperText}</Typography>
            {filterableColumns.length > 0 ? (
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25} sx={{ width: { xs: "100%", md: "auto" } }}>
                {filterableColumns.map((column) => (
                  <FormControl key={column.id} size="small" sx={{ minWidth: 150 }}>
                    <InputLabel id={`${column.id}-filter-label`}>{column.label}</InputLabel>
                    <Select
                      labelId={`${column.id}-filter-label`}
                      label={column.label}
                      value={filters[column.id] ?? "ALL"}
                      onChange={(event) => setFilters((currentFilters) => ({ ...currentFilters, [column.id]: event.target.value }))}
                    >
                      <MenuItem value="ALL">All {column.label.toLowerCase()}</MenuItem>
                      {column.filterOptions?.map((option) => <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>)}
                    </Select>
                  </FormControl>
                ))}
              </Stack>
            ) : null}
          </Stack>
        </Collapse>
      </Paper>

      <Popover
        open={Boolean(columnAnchor)}
        anchorEl={columnAnchor}
        onClose={() => setColumnAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{ paper: { sx: { p: 2, width: 240, borderRadius: 2 } } }}
      >
        <Typography variant="subtitle2" fontWeight={800} sx={{ mb: 1 }}>Visible columns</Typography>
        <Stack>
          {columns.map((column) => (
            <FormControlLabel
              key={column.id}
              control={<Checkbox size="small" checked={visibleColumnIds.has(column.id)} onChange={() => toggleColumn(column.id)} />}
              label={<Typography variant="body2">{column.label}</Typography>}
              sx={{ mx: 0 }}
            />
          ))}
        </Stack>
        <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
          <Button size="small" onClick={() => setVisibleColumnIds(new Set(columns.map((column) => column.id)))}>Show all</Button>
          <Button size="small" onClick={() => setVisibleColumnIds(new Set(defaultVisibleColumns))}>Reset</Button>
        </Stack>
      </Popover>

      <TableContainer component={Paper} variant="outlined" sx={{ width: "100%", borderRadius: 3, minHeight: "calc(100vh - 330px)", borderColor: "divider", boxShadow: "0 18px 45px rgba(49, 46, 129, 0.08)", overflow: "auto" }}>
        <Table stickyHeader sx={{ minWidth: minTableWidth }} aria-label={tableLabel}>
          <TableHead>
            <TableRow>
              {visibleColumns.map((column) => (
                <TableCell key={column.id} align={column.align} sx={{ bgcolor: "primary.dark", color: "primary.contrastText", fontWeight: 900, minWidth: column.minWidth, whiteSpace: "nowrap", borderBottom: "none", "& .MuiTableSortLabel-root": { color: "inherit" }, "& .MuiTableSortLabel-root:hover": { color: "inherit" }, "& .Mui-active": { color: "inherit" }, "& .MuiTableSortLabel-icon": { color: "inherit !important" } }}>
                  {column.sortable === false ? column.label : (
                    <TableSortLabel active={sortColumnId === column.id} direction={sortColumnId === column.id ? sortDirection : "asc"} onClick={() => handleSort(column.id)}>
                      {column.label}
                    </TableSortLabel>
                  )}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? <TableRow><TableCell colSpan={visibleColumns.length} align="center" sx={{ height: 300 }}><CircularProgress size={28} /></TableCell></TableRow> : null}
            {!isLoading && !error && rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={visibleColumns.length} align="center" sx={{ height: 300 }}>
                  <Typography variant="h2">{emptyMessage}</Typography>
                  <Typography color="text.secondary" variant="body2">Try changing filters or refreshing the table.</Typography>
                </TableCell>
              </TableRow>
            ) : null}
            {!isLoading && !error ? rows.map((row) => (
              <TableRow key={getRowId(row)} hover>
                {visibleColumns.map((column) => (
                  <TableCell key={column.id} align={column.align}>
                    {column.render ? column.render(row) : valueToString(column.getValue(row))}
                  </TableCell>
                ))}
              </TableRow>
            )) : null}
          </TableBody>
        </Table>
      </TableContainer>
    </Stack>
  );
}

function initializeFilters<TData>(columns: GenericTableColumn<TData>[]) {
  return Object.fromEntries(columns.filter((column) => column.filterOptions?.length).map((column) => [column.id, "ALL"]));
}

function compareRows<TData>(left: TData, right: TData, column: GenericTableColumn<TData> | undefined, direction: GenericSortDirection) {
  if (!column) {
    return 0;
  }

  const leftValue = normalizeSortValue(column.getValue(left));
  const rightValue = normalizeSortValue(column.getValue(right));
  const modifier = direction === "asc" ? 1 : -1;

  if (typeof leftValue === "number" && typeof rightValue === "number") {
    return (leftValue - rightValue) * modifier;
  }

  return String(leftValue).localeCompare(String(rightValue)) * modifier;
}

function normalizeSortValue(value: SortPrimitive) {
  if (value instanceof Date) {
    return value.getTime();
  }

  if (value === null || value === undefined) {
    return "";
  }

  return value;
}

function valueToString(value: SortPrimitive) {
  if (value instanceof Date) {
    return value.toLocaleDateString();
  }

  if (value === null || value === undefined) {
    return "";
  }

  return String(value);
}