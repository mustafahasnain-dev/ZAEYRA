import { redirect } from "next/navigation";

/** Legacy URL: the storefront home now lives at "/". */
export default function HomeRedirect() {
  redirect("/");
}
