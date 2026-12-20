import { z } from "astro/zod";

let cachedAnonymousEmailAddress: string | undefined;

const USER_AGENT =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1";

export async function getDuckEmailAddress() {
  if (cachedAnonymousEmailAddress != null) {
    return cachedAnonymousEmailAddress;
  }

  if (typeof import.meta.env.EMAIL_ADDRESS === "string") {
    console.log("Using email address from EMAIL_ADDRESS env var");
    cachedAnonymousEmailAddress = import.meta.env.EMAIL_ADDRESS;
    return import.meta.env.EMAIL_ADDRESS;
  }

  console.log("Fetching Duck email address");

  if (typeof import.meta.env.DUCK_API_TOKEN !== "string") {
    throw new Error(
      "Could not fetch Duck email address as DUCK_API_TOKEN env var is missing",
    );
  }

  const response = await fetch(
    "https://quack.duckduckgo.com/api/email/addresses",
    {
      method: "post",
      headers: {
        Authorization: `Bearer ${import.meta.env.DUCK_API_TOKEN}`,
        "User-Agent": USER_AGENT,
      },
    },
  );

  if (!response.ok) {
    throw new Error(
      `Failed to fetch Duck email address, ${response.status} ${await response.text()}`,
    );
  }

  const body = z
    .object({ address: z.string() })
    .safeParse(await response.json());

  if (!body.success) {
    throw new Error("Failed to parse response for Duck email address", {
      cause: body.error,
    });
  }

  const emailAddress = `${body.data.address}@duck.com`;
  cachedAnonymousEmailAddress = emailAddress;
  return emailAddress;
}
