import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { supabase } from "../../lib/supabase";

// ── Registro ──
export const register = createAsyncThunk(
    "auth/register",
    async ({ email, password, name }, thunkAPI) => {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: { data: { name } },
        });
        if (error) return thunkAPI.rejectWithValue(error.message);
        return data;
    }
);

// ── Login ──
export const login = createAsyncThunk(
    "auth/login",
    async ({ email, password }, thunkAPI) => {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });
        if (error) return thunkAPI.rejectWithValue(error.message);
        return data;
    }
);

// ── Logout ──
export const logout = createAsyncThunk("auth/logout", async () => {
    await supabase.auth.signOut();
});

// ── Recuperar sesión guardada ──
export const restoreSession = createAsyncThunk(
    "auth/restoreSession",
    async (_, thunkAPI) => {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return thunkAPI.rejectWithValue("No hay sesión activa");
        return { session, user: session.user };
    }
);

// ── Actualizar Perfil (Nombre, WhatsApp, etc) ──
export const updateProfile = createAsyncThunk(
    "auth/updateProfile",
    async (profileData, thunkAPI) => {
        const { data, error } = await supabase.auth.updateUser({
            data: profileData,
        });
        if (error) return thunkAPI.rejectWithValue(error.message);
        return data; // { user }
    }
);

const authSlice = createSlice({
    name: "auth",
    initialState: {
        user: null,
        session: null,
        loading: false,
        error: null,
        initialized: false, // saber si ya intentamos restaurar sesión
    },
    reducers: {
        clearError: (state) => { state.error = null; },
        setSession: (state, action) => {
            state.session = action.payload.session;
            state.user = action.payload.user;
        },
    },
    extraReducers: (builder) => {
        // Helpers
        const pending = (state) => { state.loading = true; state.error = null; };
        const rejected = (state, action) => {
            state.loading = false;
            const p = action.payload;
            // Garantizar siempre string — nunca renderizar un objeto en JSX
            state.error = typeof p === "string"
                ? p
                : (p?.message || p?.error_description || p?.error || action.error?.message || "Error desconocido");
        };


        builder
            // Register
            .addCase(register.pending, pending)
            .addCase(register.fulfilled, (state, action) => {
                state.loading = false;
                state.session = action.payload.session;
                state.user = action.payload.user;
            })
            .addCase(register.rejected, rejected)

            // Login
            .addCase(login.pending, pending)
            .addCase(login.fulfilled, (state, action) => {
                state.loading = false;
                state.session = action.payload.session;
                state.user = action.payload.user;
            })
            .addCase(login.rejected, rejected)

            // Logout
            .addCase(logout.fulfilled, (state) => {
                state.user = null;
                state.session = null;
                state.loading = false;
            })

            // Restore session
            .addCase(restoreSession.pending, (state) => { state.loading = true; })
            .addCase(restoreSession.fulfilled, (state, action) => {
                state.loading = false;
                state.initialized = true;
                state.session = action.payload.session;
                state.user = action.payload.user;
            })
            .addCase(restoreSession.rejected, (state) => {
                state.loading = false;
                state.initialized = true;
            })

            // Update Profile
            .addCase(updateProfile.pending, pending)
            .addCase(updateProfile.fulfilled, (state, action) => {
                state.loading = false;
                if (action.payload.user) {
                    state.user = action.payload.user;
                }
            })
            .addCase(updateProfile.rejected, rejected);
    },
});

export const { clearError, setSession } = authSlice.actions;
export default authSlice.reducer;
