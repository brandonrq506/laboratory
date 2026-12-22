import { SESSION_ENDPOINT, apiV1 } from "@/libs/axios";
import type { LoginFormType } from "../../types/login-form";

type Response = {
  access_token: string;
};

export const login = async (formValues: LoginFormType) => {
  const response = await apiV1.post<Response>(SESSION_ENDPOINT, formValues, {
    _skipAuthRefresh: true,
  });
  return response.data;
};
