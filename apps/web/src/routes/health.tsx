import { createFileRoute } from "@tanstack/react-router";

import { client } from "@/lib/api/client";
import { useHealth } from "@/lib/api/queries";

export const Route = createFileRoute("/health")({
  loader: async () => {
    const result = await client.api.message.$get().then((res) => res.text());
    console.log(result);
  },
  component: RouteComponent,
});

function RouteComponent() {
  const result = useHealth();

  if (result.isLoading) {
    return <div>Loading...</div>;
  }

  if (result.isError) {
    return <div>Error: {result.error.message}</div>;
  }

  return <div>Hello "/health"! {result.status}</div>;
}
