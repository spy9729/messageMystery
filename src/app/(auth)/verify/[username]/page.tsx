"use client";

import { useParams, useRouter } from "next/navigation";
import { toast } from "@/components/ui/toast";
import { Controller, useForm } from "react-hook-form";
import { verifySchema } from "@/schemas/verifySchema";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import axios, { AxiosError } from "axios";
import { ApiResponse } from "@/types/ApiResponse";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const VerifyAccount = () => {
  const router = useRouter();
  const params = useParams<{ username: string }>();

  // Zod implementation
  const form = useForm<z.infer<typeof verifySchema>>({
    defaultValues: { code: "" },
    resolver: zodResolver(verifySchema),
  });

  const onSubmit = async (data: z.infer<typeof verifySchema>) => {
    try {
      const response = await axios.post(`/api/verify-code`, {
        username: params.username,
        code: data.code,
      });

      toast.add({
        title: "Success",
        description: response.data.message,
      });

      router.replace("/sign-in");
    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse>;

      toast.add({
        title: "Verification failed",
        description:
          axiosError.response?.data.message ?? "Something went wrong",
        type: "error",
      });
    }
  };

  return (
    <div className="page-center">
      <div className="panel w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight mb-3">
            Verify Your Account
          </h1>
          <p className="text-muted-foreground">Enter the six-digit code we emailed you.</p>
        </div>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Username */}
          <Controller
            name="code"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Verification Code</FieldLabel>

                <Input
                  {...field}
                  id={field.name}
                  autoComplete="one-time-code"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="Enter your code"
                  aria-invalid={fieldState.invalid}
                />

                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          {/* Submit Button */}
          <Button
            disabled={form.formState.isSubmitting}
            type="submit"
            className="w-full"
          >
            Submit
          </Button>
        </form>
        <Link className="block underline" href="/sign-up">
          Sign up again for a new code
        </Link>
      </div>
    </div>
  );
};

export default VerifyAccount;
