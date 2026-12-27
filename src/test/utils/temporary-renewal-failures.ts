import { HttpResponse } from "msw";

export const temporaryRenewalFailures: [string, () => Response][] = [
  ["the connection drops", () => HttpResponse.error()],
  [
    "the server is restarting",
    () => HttpResponse.html("<html></html>", { status: 503 }),
  ],
  [
    "there were too many renewals",
    () => HttpResponse.json({ error: "Try again later." }, { status: 429 }),
  ],
];
