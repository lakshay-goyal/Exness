import { combineReducers, configureStore } from '@reduxjs/toolkit';
import account from './slices/accountSlice';
import market from './slices/marketSlice';
import ticket from './slices/ticketSlice';
import trades from './slices/tradesSlice';
import ui from './slices/uiSlice';

const rootReducer = combineReducers({ account, market, ticket, trades, ui });

export const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (getDefault) =>
      getDefault({
        // The market slice is rewritten several times a second; the dev-only
        // immutability / serializability walks would dominate frame time.
        immutableCheck: { ignoredPaths: ['market'] },
        serializableCheck: { ignoredPaths: ['market'] },
      }),
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = AppStore['dispatch'];
