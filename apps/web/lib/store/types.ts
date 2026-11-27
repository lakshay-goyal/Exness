import type { AppDispatch, RootState } from './index';

export type AppThunkConfig = {
  state: RootState;
  dispatch: AppDispatch;
  rejectValue: string;
};
