import { queryOptions, useMutation, useQuery } from "@tanstack/react-query";

import { client } from "./client";

export const messageQuery = queryOptions({
  queryKey: ["message"],
  queryFn: () => client.api.message.$get().then((res) => res.json()),
});

export function useHealth() {
  return useQuery({
    queryKey: ["health"],
    queryFn: () => client.api.health.$get().then((res) => res.json()),
  });
}

export function useMessage() {
  return useQuery(messageQuery);
}

export function useEcho() {
  return useMutation({
    mutationFn: async (message: string) => {
      const res = await client.api.echo.$post({ json: { message } }).then((res) => res.json());
      return res;
    },
  });
}
