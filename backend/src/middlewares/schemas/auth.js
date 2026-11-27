import { z } from 'zod';

// `.strip()` is Zod's default, but being explicit documents that a client can
// never choose its role or supply its own id during public registration.
export const registerSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().toLowerCase().email().max(254),
    password: z.string().min(8).max(128),
  })
  .strip();

export const loginSchema = z
  .object({
    email: z.string().trim().toLowerCase().email(),
    password: z.string().min(1).max(128),
  })
  .strip();
