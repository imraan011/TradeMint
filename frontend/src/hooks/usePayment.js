import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { loadRazorpay } from "@/lib/razorpay";
import { getErrorMessage } from "@/lib/api";
import * as paymentService from "@/services/paymentService";

export function usePayment() {
  const navigate = useNavigate();
  const [paying, setPaying] = useState(false);

  const pay = async (order, user) => {
    const orderId = order._id ?? order.id;
    setPaying(true);

    try {
      const ok = await loadRazorpay();
      if (!ok) {
        toast.error("Could not load Razorpay checkout");
        return;
      }

      const payment = await paymentService.createRazorpayOrder(orderId);
      const key = payment?.keyId || import.meta.env.VITE_RAZORPAY_KEY;
      const razorpayOrderId = payment?.razorpay_order_id ?? payment?.razorpayOrderId;

      if (!key || !razorpayOrderId) {
        toast.error("Payment configuration missing (Razorpay key or order ID)");
        return;
      }

      const rzp = new window.Razorpay({
        key,
        order_id: razorpayOrderId,
        name: "TradeMint",
        prefill: {
          name: user?.username ?? "",
          email: user?.email ?? "",
        },
        theme: { color: "#111827" },
        handler: async (res) => {
          try {
            await paymentService.verifyPayment(res);
            navigate(`/payment/result?status=success&order=${orderId}`, {
              replace: true,
            });
          } catch {
            navigate(`/payment/result?status=failed&order=${orderId}`, {
              replace: true,
            });
          }
        },
        modal: {
          ondismiss: () => {
            toast("Payment cancelled");
          },
        },
      });

      rzp.on("payment.failed", () => {
        navigate(`/payment/result?status=failed&order=${orderId}`, {
          replace: true,
        });
      });

      rzp.open();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setPaying(false);
    }
  };

  return { pay, paying };
}
