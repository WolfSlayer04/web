import { configureStore } from "@reduxjs/toolkit";
import robotReducer from "../features/robots/robotSlice";
import executionReducer from "../features/exucteRobots/executeRobotsSlice";
import authReducer from "../features/auth/authSlice";
import { setTokenGetter } from "../api/axios";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    robots: robotReducer,
    executions: executionReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }),
});

/**
 * Registrar el getter del token en axios.
 * El getter siempre devuelve el token más fresco del store sin crear
 * un import circular (store → axios, no axios → store).
 */
setTokenGetter(() => store.getState().auth?.session?.access_token ?? null);

export default store;