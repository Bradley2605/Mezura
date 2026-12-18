export type AuthUser = {
  id: number;
  email: string;
  nom: string;
};

export type AuthenticatedRequest = {
  user: AuthUser;
};
