import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { apiFetch } from "@/lib/api";
import Footer from "@/components/Footer";
import BackButton from "@/components/BackButton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, LogIn } from "lucide-react";

const Payment = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, isLoading: authLoading } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState(() => ({
    amount: searchParams.get("amount") || "1000",
  }));

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);

    const amountValue = parseFloat(formData.amount);

    if (!amountValue || amountValue <= 0) {
      setError("Valid amount is required");
      setIsLoading(false);
      return;
    }

    try {
      const response = await apiFetch(`api/payment/general-payment?amount=${amountValue}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        let errorMessage = "Payment failed. Please try again.";

        if (response.status === 401) {
          errorMessage = "You must be logged in to make a payment. Please sign in first.";
        } else if (errorData.errors) {
          errorMessage = Object.values(errorData.errors).flat().join(", ");
        } else if (errorData.message) {
          errorMessage = errorData.message;
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();

      const redirectUrl = data.redirectUrl || data.url || data.paymentUrl || data.message;

      if (redirectUrl && (redirectUrl.includes("pesapal") || redirectUrl.startsWith("http"))) {
        setSuccess("Redirecting to payment processor...");
        setTimeout(() => {
          window.location.href = redirectUrl;
        }, 500);
      } else {
        setSuccess(data.message || "Payment processed successfully!");
        setIsLoading(false);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to process payment. Please try again.";
      setError(errorMessage);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 pt-6">
        <BackButton fallbackPath="/" />
      </div>

      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-md mx-auto">
            <Card className="border border-logo-blue/20 shadow-lg bg-gradient-to-br from-card via-card to-card/95">
              <CardHeader className="text-center">
                <CardTitle className="text-lg font-semibold bg-gradient-to-r from-logo-blue to-logo-gold bg-clip-text text-transparent">Pay to secure your spot</CardTitle>
              </CardHeader>

              <CardContent>
                {authLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-logo-blue" />
                  </div>
                ) : !user ? (
                  <div className="space-y-4">
                    <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/30">
                      <p className="text-foreground font-medium mb-2">Sign in to continue</p>
                      <p className="text-sm text-muted-foreground mb-4">You need to be logged in to make a payment.</p>
                    </div>
                    <Button
                      onClick={() => navigate("/signin")}
                      className="w-full bg-logo-blue hover:bg-logo-blue/90 text-white font-medium h-11"
                    >
                      <LogIn className="mr-2 h-4 w-4" />
                      Sign In to Pay
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => navigate("/signup")}
                      className="w-full h-11"
                    >
                      Create Account
                    </Button>
                  </div>
                ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="amount" className="text-foreground font-medium">
                      Amount (KES)
                    </Label>
                    <Input
                      id="amount"
                      name="amount"
                      type="number"
                      placeholder="Enter amount"
                      value={formData.amount}
                      onChange={handleChange}
                      required
                      className="border-logo-blue/30 bg-logo-blue/5 focus:border-logo-blue focus:ring-logo-blue/20"
                    />
                  </div>

                  {error && (
                    <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm">
                      {error}
                    </div>
                  )}

                  {success && (
                    <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/30 text-green-700 text-sm">
                      {success}
                    </div>
                  )}

                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-medium h-11"
                  >
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {isLoading ? "Processing..." : "Pay Now"}
                  </Button>
                </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Payment;
