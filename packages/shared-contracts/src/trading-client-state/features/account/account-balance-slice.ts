export interface AccountState {
  /** Cash available after open-position margin is reserved, as the engine reports it. */
  balance: number | null;
  /** True once the first balance response arrived; later polls refresh silently. */
  balanceLoaded: boolean;
  /** Id of the request whose result is accepted; null when idle. */
  balanceRequestId: string | null;
  error: string | null;
}
