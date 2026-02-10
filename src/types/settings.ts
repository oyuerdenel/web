import { z } from "zod";

export const SettingsFormSchema = z.object({
  formData: z.object({
    password: z.string().trim().min(1, "Required"),
    newPassword: z.string().min(8, "Багадаа 8 тэмдэгттэй байх").regex(
                /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/,
                "Нууц үг нь үсэг, тоо, тэмдэгт заавал ашигласан байх"
            ),
    repeatPassword: z.string().min(8, "Багадаа 8 тэмдэгттэй байх").regex(
                /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/,
                "Нууц үг нь үсэг, тоо, тэмдэгт заавал ашигласан байх"
            ),
  })
});

export type SettingsFormData = z.infer<typeof SettingsFormSchema>;

export const TransactionChangePasswordSchema = z.object({
  formData: z.object({
    currentTransactionPassword: z.string().trim().min(1, "Required"),
    newTransactionPassword:  z.string().trim().min(1, "Required"),
    repeatTransactionPassword:  z.string().trim().min(1, "Required"),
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
