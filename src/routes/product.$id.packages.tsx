import { createFileRoute } from "@tanstack/react-router";
import { ProductPage } from "@/routes/product.$id";

export const Route = createFileRoute("/product/$id/packages")({
  component: ProductPage,
});
