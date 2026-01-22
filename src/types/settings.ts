import { authOptions } from "@/app/auth.config";
import { getServerSession } from "next-auth";
import { getSession } from "next-auth/react";
import { z } from "zod";

export const SettingsFormSchema = z.object({
  formData: z.object({
    password: z.string().trim().min(1, "Required"),
    newPassword: z.string().trim().min(1, "Required"),
    repeatPassword: z.string().trim().min(1, "Required"),
  })
});

export type SettingsFormData = z.infer<typeof SettingsFormSchema>;

export const TransactionChangePasswordSchema = z.object({
  formData: z.object({
    currentTransactionPassword: z.string().trim().min(1, "Required"),
    newTransactionPassword: z.string().trim().min(1, "Required"),
    repeatTransactionPassword: z.string().trim().min(1, "Required"),
  })
});

export type TransactionChangePasswordData = z.infer<typeof TransactionChangePasswordSchema>;

export const RecoverPasswordSchema = z.object({
  formData: z.object({
    loginPassword: z.string().trim().min(1, "Required"),
    emailAddress: z.string().trim().min(1, "Required"),
  })
});

export type RecoverPasswordData = z.infer<typeof RecoverPasswordSchema>;
