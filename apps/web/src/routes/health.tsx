import { createFileRoute } from "@tanstack/react-router";

import { messageQuery, useHealth } from "@/lib/api/queries";

export const Route = createFileRoute("/health")({
  loader: async ({ context }) => {
    const result = await context.queryClient.ensureQueryData(messageQuery);
    return { message: result.message };
  },
  component: RouteComponent,
});

function RouteComponent() {
  const result = useHealth();
  const { message } = Route.useLoaderData();

  if (result.isLoading) {
    return <div>Loading...</div>;
  }

  if (result.isError) {
    return <div>Error: {result.error.message}</div>;
  }

  return (
    <div>
      Hello "/health"! {result.status} {message}
    </div>
  );
}
