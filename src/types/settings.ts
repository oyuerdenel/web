import { z } from "zod";

export const SettingsFormSchema = z.object({
  formData: z.object({
    password: z.string().trim().min(1, "Required"),
    newPassword: z.string().trim().min(1, "Required"),
    repeatPassword: z.string().trim().min(1, "Required"),
  })
});

export type SettingsFormData = z.infer<typeof SettingsFormSchema>;