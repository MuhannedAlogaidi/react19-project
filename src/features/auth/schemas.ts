import { z } from 'zod';

/** API response shapes. Zod is used only to validate data coming from the API. */
export const UserSchema = z.object({
  id: z.string().min(1),
  email: z.string().email(),
  name: z.string().min(1),
});

export const AuthResponseSchema = z.object({
  token: z.string().min(1),
  user: UserSchema,
});

export const MeResponseSchema = z.object({ user: UserSchema });

export const OkResponseSchema = z.object({ ok: z.literal(true) });

export type User = z.infer<typeof UserSchema>;
export type AuthResponse = z.infer<typeof AuthResponseSchema>;

export interface Credentials {
  email: string;
  password: string;
}
