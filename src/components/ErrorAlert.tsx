import { CircleAlert } from "lucide-react";
import { Alert, AlertDescription } from "./ui/alert";

export function ErrorAlert({ children }: { children?: string }) {
  if (!children) return null;
  return (
    <Alert variant="destructive">
      <CircleAlert />
      <AlertDescription>{children}</AlertDescription>
    </Alert>
  );
}
