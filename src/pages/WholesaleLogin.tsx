import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useNavigate } from "react-router-dom";
import { Package, Lock, Mail, ArrowLeft, AlertCircle } from "lucide-react";
import { useWholesaleAuth } from "@/store/wholesaleAuthStore";
import { toast } from "sonner";

const WholesaleLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const { login, isAuthenticated } = useWholesaleAuth();
  const navigate = useNavigate();

  // Use useEffect for redirect to avoid React warning
  useEffect(() => {
    if (isAuthenticated) {
      navigate("/wholesale/dashboard");
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const success = await login(email, password);
      
      if (success) {
        toast.success("Welcome back! Redirecting to dashboard...");
        navigate("/wholesale/dashboard");
      } else {
        setError("Invalid credentials or account not approved. Please contact support.");
      }
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Layout>
      <div className="min-h-screen py-12 px-4 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md"
        >
          <Card variant="glass">
            <CardHeader className="text-center space-y-4">
              <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit">
                <Package className="h-10 w-10 text-primary" />
              </div>
              <CardTitle className="text-2xl">Wholesale Portal</CardTitle>
              <CardDescription>
                Sign in to access wholesale pricing and inventory
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
                    <AlertCircle className="h-4 w-4 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}
                
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="wholesale@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>
                
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? "Signing in..." : "Sign In"}
                </Button>
              </form>
              
              <div className="mt-6 pt-6 border-t border-border space-y-4">
                <p className="text-center text-sm text-muted-foreground">
                  Don't have a wholesale account?
                </p>
                <Button asChild variant="outline" className="w-full">
                  <Link to="/contact" className="flex items-center justify-center gap-2">
                    Contact Us to Apply
                  </Link>
                </Button>
              </div>
              
              <div className="mt-4">
                <Button asChild variant="ghost" size="sm" className="w-full">
                  <Link to="/wholesale" className="flex items-center gap-2">
                    <ArrowLeft className="h-4 w-4" />
                    Back to Wholesale Info
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
          
          {/* Demo credentials hint */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-4 p-4 rounded-lg bg-muted/50 border border-border"
          >
            <p className="text-xs text-muted-foreground text-center">
              <strong>Demo:</strong> Use <code className="bg-background px-1 rounded">wholesale@demo.com</code> / <code className="bg-background px-1 rounded">wholesale123</code>
            </p>
          </motion.div>
        </motion.div>
      </div>
    </Layout>
  );
};

export default WholesaleLogin;
