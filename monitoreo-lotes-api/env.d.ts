declare namespace NodeJS {
  interface ProcessEnv {
    DB_URL: string;
    DB_PORT: string;
    DB_NAME: string;
    DB_USER: string;
    DB_PASSWORD: string;
  }
}
