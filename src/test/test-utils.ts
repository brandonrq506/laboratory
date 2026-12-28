import {
  type RenderOptions,
  render as renderWithoutProviders,
} from "@testing-library/react";
import { CommonProviders } from "./common-wrapper";
import type { ReactElement } from "react";

export const render = (
  ui: ReactElement,
  options?: Omit<RenderOptions, "wrapper">,
) => renderWithoutProviders(ui, { wrapper: CommonProviders, ...options });

export * from "@testing-library/react";
