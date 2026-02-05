import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background text-white p-4">
      <Card className="w-full max-w-md bg-card border-white/10">
        <CardContent className="pt-6">
          <div className="flex mb-4 gap-2 text-destructive font-bold text-xl items-center">
            <AlertCircle className="h-8 w-8" />
            <h1>404 Page Not Found</h1>
          </div>

          <p className="mt-4 text-sm text-muted-foreground mb-6">
            The page you are looking for does not exist. It might have been moved or deleted.
          </p>

          <Link href="/">
             <Button className="w-full bg-primary text-black hover:bg-white">Return Home</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
