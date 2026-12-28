import { useForm } from "react-hook-form";
import { useLogin } from "../api/tanstack/use-login";

import { Button } from "@/components/core/button/button";
import { TextInput } from "@/components/form/text-input/text-input";

import { HttpStatusCode, isAxiosError } from "axios";
import type { LoginFormType } from "../types/login-form";
import { SIGN_IN } from "@/constants/actions";

interface Props {
  onLoginSuccess: () => Promise<void>;
}

export const LoginForm = ({ onLoginSuccess }: Props) => {
  const { mutate, isError, isPending, error } = useLogin();
  const { formState, handleSubmit, register } = useForm<LoginFormType>({
    defaultValues: {
      email_address: "",
      password: "",
    },
  });
  const { errors } = formState;

  const onSubmit = (data: LoginFormType) => {
    mutate(data, {
      onSuccess: onLoginSuccess,
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <TextInput
        autoFocus
        label="Email"
        error={errors.email_address?.message}
        registration={register("email_address", {
          required: "Email is required",
          validate: (value) => {
            if (!value.includes("@")) {
              return "Email must contain @";
            }
          },
        })}
      />

      <TextInput
        type="password"
        label="Password"
        error={errors.password?.message}
        registration={register("password", {
          required: "Password is required",
        })}
      />

      {isError && isAxiosError(error) && (
        <div className="text-danger-text-hover text-xs">
          {error.status === HttpStatusCode.Unauthorized &&
            "Incorrect Email / Password"}
          {error.status === HttpStatusCode.InternalServerError &&
            "Server Error"}
        </div>
      )}

      <div className="mt-2 text-center">
        <Button type="submit" isLoading={isPending} disabled={isPending}>
          {SIGN_IN}
        </Button>
      </div>
    </form>
  );
};
