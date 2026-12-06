import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import API, { getPayload } from "../../services/api";

const initialState = {
  token: null,
  isAuthenticated: false,
  user: null,
  role: null,
  isLoadingProfile: false
};

const deriveRole = user => {
  if (!user) {
    return null;
  }

  return user.isAdmin ? "admin" : "customer";
};

export const fetchCurrentUser = createAsyncThunk(
  "auth/fetchCurrentUser",
  async (_, { rejectWithValue }) => {
    try {
      const response = await API.get("/auth/me");
      return getPayload(response);
    } catch (error) {
      return rejectWithValue(error.response?.status || 500);
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      const payload =
        typeof action.payload === "string"
          ? { token: action.payload }
          : action.payload || {};

      const user = payload.user || (payload.email ? payload : null);

      state.token = payload.token || null;
      state.isAuthenticated = Boolean(payload.token);
      state.user = user;
      state.role = deriveRole(user);
      state.isLoadingProfile = false;
    },
    logout: state => {
      state.token = null;
      state.isAuthenticated = false;
      state.user = null;
      state.role = null;
      state.isLoadingProfile = false;
    }
  },
  extraReducers: builder => {
    builder
      .addCase(fetchCurrentUser.pending, state => {
        state.isLoadingProfile = true;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.role = deriveRole(action.payload);
        state.isAuthenticated = Boolean(state.token);
        state.isLoadingProfile = false;
      })
      .addCase(fetchCurrentUser.rejected, state => {
        state.user = null;
        state.role = null;
        state.token = null;
        state.isAuthenticated = false;
        state.isLoadingProfile = false;
      });
  }
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;
