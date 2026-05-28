import { useEffect, useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { CheckCircle, XCircle, Loader2, ArrowRight } from "lucide-react";
import Header from "../../components/layout/Header";
import bookingService from "../../services/bookingService";
import { toast } from "sonner";
import { motion } from "framer-motion";

const PaymentVerification = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [status, setStatus] = useState("pending"); // pending, success, error
    const [error, setError] = useState(null);

    const pidx = searchParams.get("pidx");
    const transactionId = searchParams.get("transaction_id");
    const amount = searchParams.get("amount");
    const message = searchParams.get("message");

    useEffect(() => {
        const verify = async () => {
            if (!pidx) {
                setStatus("error");
                setError("Payment identifier (pidx) missing");
                setLoading(false);
                return;
            }

            try {
                const response = await bookingService.verifyPayment(pidx);
                if (response.success) {
                    setStatus("success");
                    toast.success("Payment verified successfully!");
                } else {
                    setStatus("error");
                    setError(response.message || "Payment verification failed");
                }
            } catch (err) {
                console.error("Verification error:", err);
                setStatus("error");
                setError(err.response?.data?.message || "An error occurred during verification");
            } finally {
                setLoading(false);
            }
        };

        verify();
    }, [pidx]);

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Header />
            <main className="flex-1 flex items-center justify-center p-6 pt-32">
                <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="max-w-md w-full bg-white rounded-3xl shadow-elegant border border-border p-8 text-center"
                >
                    {loading ? (
                        <div className="space-y-4 py-8">
                            <Loader2 className="h-16 w-16 text-[#C5A059] animate-spin mx-auto" />
                            <h2 className="text-2xl font-serif font-bold italic">Verifying Payment...</h2>
                            <p className="text-muted-foreground text-sm uppercase tracking-widest px-4">
                                Please do not close this window or refresh the page.
                            </p>
                        </div>
                    ) : status === "success" ? (
                        <div className="space-y-6">
                            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                                <CheckCircle className="h-12 w-12 text-green-600" />
                            </div>
                            <h2 className="text-3xl font-serif font-bold italic">Payment Successful!</h2>
                            <div className="bg-gray-50 rounded-xl p-4 text-left space-y-2 border border-gray-100">
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Transaction ID:</span>
                                    <span className="font-mono font-bold text-[#C5A059]">{transactionId || "N/A"}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Amount Paid:</span>
                                    <span className="font-bold">Rs. {(amount / 100).toFixed(2)}</span>
                                </div>
                            </div>
                            <p className="text-muted-foreground">
                                Your booking is now confirmed. You can view your details in your dashboard.
                            </p>
                            <div className="flex flex-col gap-3">
                                <Link to="/bookings" className="w-full">
                                    <button className="w-full bg-[#C5A059] text-white py-4 rounded-xl font-bold uppercase tracking-widest hover:bg-[#B38F48] transition-all flex items-center justify-center gap-2">
                                        View My Bookings
                                        <ArrowRight className="h-5 w-5" />
                                    </button>
                                </Link>
                                <Link to="/" className="text-sm text-muted-foreground hover:text-[#C5A059] font-medium">
                                    Return to Home
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto">
                                <XCircle className="h-12 w-12 text-red-600" />
                            </div>
                            <h2 className="text-3xl font-serif font-bold italic">Payment Failed</h2>
                            <p className="text-destructive font-medium">{error || message || "Payment could not be processed."}</p>
                            <p className="text-muted-foreground text-sm">
                                If money was deducted from your account, please contact our support team with your pidx: <span className="font-mono text-xs">{pidx}</span>
                            </p>
                            <div className="flex flex-col gap-3 pt-4">
                                <Link to="/rooms" className="w-full">
                                    <button className="w-full border-2 border-border py-4 rounded-xl font-bold uppercase tracking-widest hover:bg-gray-50 transition-all">
                                        Try Again
                                    </button>
                                </Link>
                                <Link to="/" className="text-sm text-muted-foreground hover:text-[#C5A059] font-medium">
                                    Return to Home
                                </Link>
                            </div>
                        </div>
                    )}
                </motion.div>
            </main>
        </div>
    );
};

export default PaymentVerification;
