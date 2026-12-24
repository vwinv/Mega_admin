import { z } from "zod";

export const LoginFormSchema = z.object({
  email: z.email({ error: "Email invalide." }).trim().toLowerCase(),
  password: z.string().min(1, { error: "Mot de passe requis." }),
});

export type LoginFormState =
  | {
      errors?: {
        email?: string[];
        password?: string[];
      };
      message?: string;
    }
  | undefined;

export type SessionPayload = {
  userId: string;
  email: string;
  roles: string[];
};

export type AuthUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  roles: string[];
  permissions: string[];
};
