// schemas/authSchemas.ts
import { z } from 'zod';

export const signInSchema = z.object({
    email: z
        .string()
        .min(1, 'Email is required')
        .email('Please enter a valid email')
        .transform((val) => val.trim().toLowerCase()),
    password: z
        .string()
        .min(1, 'Password is required')
        .min(4, 'Password must be at least 4 characters')
        .transform((val) => val.trim()),
});

export const signUpSchema = z.object({
    name: z
        .string()
        .min(1, 'Name is required')
        .min(2, 'Name must be at least 2 characters')
        .transform((val) => val.trim()),
    email: z
        .string()
        .min(1, 'Email is required')
        .email('Please enter a valid email')
        .transform((val) => val.trim().toLowerCase()),
    password: z
        .string()
        .min(1, 'Password is required')
        .min(8, 'Password must be at least 8 characters')
        .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
        .regex(/[0-9]/, 'Password must contain at least one number')
        .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character')
        .transform((val) => val.trim()),
    confirmPassword: z
        .string()
        .min(1, 'Please confirm your password')
        .transform((val) => val.trim()),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
});

export type SignInFormData = z.infer<typeof signInSchema>;
export type SignUpFormData = z.infer<typeof signUpSchema>;


export const formatNumber = (num: string | number): string => {
    if (!num) return "0";
    const n = typeof num === 'string' ? parseInt(num, 10) : num;
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
    return n.toString();
};

// Campaign validation schemas
export const contentRequirementSchema = z.object({
    name: z.enum(["Instagram Posts", "Instagram Stories", "Instagram Reels"]),
    value: z.number().min(1, "Content count must be at least 1")
});

export const influencerCategorySchema = z.object({
    name: z.string(),
    type: z.enum(["mega", "macro", "micro", "nano"], {
        errorMap: () => ({ message: "Influencer type is required" })
    }),
    noOfInfluencers: z.number().min(1, "Number of influencers is required"),
    minimumPayment: z.number().min(0, "Minimum payment is required"),
    maximumPayment: z.number().min(0, "Maximum payment is required"),
    negotiablePayment: z.boolean(),
    contentRequirements: z.array(contentRequirementSchema).optional()
}).refine(
    (data) => {
        // Ensure payment range is valid
        return data.maximumPayment >= data.minimumPayment;
    },
    {
        message: "Maximum payment must be greater than or equal to minimum payment",
        path: ["maximumPayment"]
    }
);

export const campaignSchema = z.object({
    name: z.string().min(1, "Campaign name is required"),
    description: z.string().min(1, "Campaign description is required"),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().min(1, "End date is required"),
    niche: z.array(z.string()).min(1, "At least one niche is required"),
    collaborationType: z.enum(["paid", "barter", "both"], {
        errorMap: () => ({ message: "Must be one of: paid, barter, both" })
    }),
    influencerCategories: z.array(influencerCategorySchema).min(1, "At least one influencer category is required")
}).refine(
    (data) => {
        const start = new Date(data.startDate);
        const end = new Date(data.endDate);
        return start <= end;
    },
    {
        message: "End date must be after start date",
        path: ["endDate"]
    }
);

export type CampaignFormData = z.infer<typeof campaignSchema>;