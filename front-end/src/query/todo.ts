import { queryOptions } from "@tanstack/react-query";
import { getTodos } from "../service/todo";

const todoQuery = {
  getTodos: queryOptions({
    queryKey: ["todos"],
    queryFn: async () => getTodos(),
  }),
};

export default todoQuery;
