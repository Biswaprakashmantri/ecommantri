import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { Alert, AlertTitle, Skeleton } from '@mui/material'
import toast from 'react-hot-toast'
import { createRazorpayOrder, verifyRazorpayPayment } from '../../store/actions'

const RazorpayPayment = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { totalPrice } = useSelector((state) => state.carts);
  const { isLoading, errorMessage } = useSelector((state) => state.errors);
  const { user, selectedUserCheckoutAddress, razorpayOrderId } = useSelector((state) => state.auth);

  // Create Razorpay order as soon as component loads
  // (same as how Stripe creates clientSecret on load)
//   useEffect(() => {
//     if (!razorpayOrderId) {
//       const sendData = {
//         amount: Number(totalPrice) * 100,  // in paise (same as Stripe's *100)
//         currency: "INR",
//         email: user.email,
//         name: user.username,
//         address: selectedUserCheckoutAddress,
//         description: `Order for ${user.email}`,
//       };
//       dispatch(createRazorpayOrder(sendData));
//     }
//   }, [razorpayOrderId]);
useEffect(() => {
    if (user && totalPrice) {
        const sendData = {
            amount: Number(totalPrice) * 100,
            currency: "INR",
            email: user.email,
            name: user.userName,
            description: `Order for ${user.email}`,
        };
        dispatch(createRazorpayOrder(sendData));
    }
}, []);  // ← empty array, runs once only

  const handlePayment = () => {
    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: Number(totalPrice) * 100,
      currency: "INR",
      name: "My E-Commerce Store",
      description: `Order for ${user.email}`,
      order_id: razorpayOrderId,  // from Redux (same as clientSecret for Stripe)
      prefill: {
        name: user.username,
        email: user.email,
      },
      theme: {
        color: "#3B82F6",
      },
      handler: function (response) {
        // Verify payment — same as Stripe's confirmPayment
        dispatch(verifyRazorpayPayment({
          razorpayOrderId: response.razorpay_order_id,
          razorpayPaymentId: response.razorpay_payment_id,
          razorpaySignature: response.razorpay_signature,
        },
         navigate 
    ));
      },
      modal: {
        ondismiss: function () {
          toast.error("Payment cancelled.");
        }
      }
    };

    const razor = new window.Razorpay(options);
    razor.open();
  };

  // Same loading UI as StripePayment
  if (isLoading) {
    return (
      <div className='max-w-lg mx-auto'>
        <Skeleton />
      </div>
    );
  }

  // Same error UI as StripePayment
  if (errorMessage) {
    return (
      <div className='max-w-lg mx-auto px-4'>
        <Alert severity="error">
          <AlertTitle>Payment Error</AlertTitle>
          {errorMessage}
        </Alert>
      </div>
    );
  }

  return (
    <>
      {razorpayOrderId && (
        <div className='max-w-lg mx-auto px-4 py-6'>
          <div className='bg-white rounded-2xl shadow-md p-8'>

            {/* Header */}
            <div className='flex items-center gap-3 mb-6'>
              <img
                src="https://razorpay.com/favicon.png"
                alt="Razorpay"
                className='w-8 h-8'
              />
              <h2 className='text-xl font-bold text-slate-800'>
                Pay with Razorpay
              </h2>
            </div>

            {/* Order Details */}
            <div className='bg-slate-50 rounded-xl p-4 mb-6'>
              <div className='flex justify-between text-sm text-slate-600 mb-2'>
                <span>Email</span>
                <span className='font-medium'>{user.email}</span>
              </div>
              <div className='flex justify-between text-sm text-slate-600 mb-2'>
                <span>Delivering to</span>
                <span className='font-medium'>
                  {selectedUserCheckoutAddress?.city}, {selectedUserCheckoutAddress?.state}
                </span>
              </div>
              <div className='border-t border-slate-200 mt-3 pt-3 flex justify-between font-bold text-slate-800'>
                <span>Total Amount</span>
                <span>₹{Number(totalPrice)?.toFixed(2)}</span>
              </div>
            </div>

            {/* Supported Methods */}
            <div className='mb-6'>
              <p className='text-xs text-slate-500 mb-2'>Supported payment methods</p>
              <div className='flex gap-2 flex-wrap'>
                {["UPI", "Cards", "Net Banking", "Wallets", "EMI"].map((method) => (
                  <span
                    key={method}
                    className='text-xs bg-blue-50 text-blue-600 px-3 py-1 rounded-full font-medium'>
                    {method}
                  </span>
                ))}
              </div>
            </div>

            {/* Pay Button */}
            <button
              onClick={handlePayment}
              className='w-full py-3 rounded-xl font-semibold text-white text-lg bg-custom-blue hover:bg-blue-700 transition duration-300'>
              Pay ₹{Number(totalPrice)?.toFixed(2)}
            </button>

            <p className='text-center text-xs text-slate-400 mt-4'>
              🔒 Secured by Razorpay — 100% safe & encrypted
            </p>
          </div>
        </div>
      )}
    </>
  );
};

export default RazorpayPayment;