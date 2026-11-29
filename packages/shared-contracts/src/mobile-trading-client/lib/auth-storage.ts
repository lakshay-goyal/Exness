export interface SecureStoreModule {
  deleteItem?: (key: string) => void;
  deleteItemAsync?: (key: string) => Promise<void>;
  getItem?: (key: string) => string | null;
  getItemAsync?: (key: string) => Promise<string | null>;
  setItem?: (key: string, value: string) => void;
  setItemAsync?: (key: string, value: string) => Promise<void>;
}
