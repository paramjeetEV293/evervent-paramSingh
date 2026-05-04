"use client";

import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";
import type { ReactNode } from "react";

const theme = createTheme({
	palette: {
		mode: "light",
		primary: {
			main: "#4f46e5",
			light: "#818cf8",
			dark: "#312e81",
			contrastText: "#ffffff"
		},
		secondary: {
			main: "#475569",
			light: "#94a3b8",
			dark: "#1e293b",
			contrastText: "#ffffff"
		},
		success: {
			main: "#4f46e5"
		},
		warning: {
			main: "#6366f1",
			contrastText: "#ffffff"
		},
		error: {
			main: "#4338ca"
		},
		background: {
			default: "#f6f7fb",
			paper: "#ffffff"
		},
		text: {
			primary: "#0f172a",
			secondary: "#64748b"
		},
		divider: "#d8deea",
		action: {
			hover: "#f0f2ff",
			selected: "#e8ebff"
		}
	},
	shape: {
		borderRadius: 8
	},
	typography: {
		fontFamily: "Inter, Arial, sans-serif",
		h1: {
			fontSize: "2rem",
			fontWeight: 700,
			letterSpacing: 0
		},
		h2: {
			fontSize: "1.35rem",
			fontWeight: 700,
			letterSpacing: 0
		},
		button: {
			textTransform: "none",
			fontWeight: 700,
			letterSpacing: 0
		}
	},
	components: {
		MuiCssBaseline: {
			styleOverrides: {
				body: {
					background: "#f6f7fb"
				}
			}
		},
		MuiButton: {
			styleOverrides: {
				root: {
					minHeight: 40,
					borderRadius: 8,
					boxShadow: "none"
				},
				containedPrimary: {
					background: "#4f46e5",
					boxShadow: "0 12px 24px rgba(79,70,229,0.18)",
					"&:hover": {
						background: "#4338ca",
						boxShadow: "0 14px 30px rgba(79,70,229,0.24)"
					}
				},
				outlined: {
					borderColor: "#c7ccef"
				}
			}
		},
		MuiPaper: {
			styleOverrides: {
				root: {
					backgroundImage: "none"
				}
			}
		},
		MuiTextField: {
			defaultProps: {
				variant: "outlined"
			}
		},
		MuiTableCell: {
			styleOverrides: {
				head: {
					fontWeight: 800,
					color: "#334155"
				}
			}
		}
	}
});

interface AppThemeProviderProps {
	children: ReactNode;
}

export function AppThemeProvider({ children }: AppThemeProviderProps) {
	return (
		<ThemeProvider theme={theme}>
			<CssBaseline />
			{children}
		</ThemeProvider>
	);
}
