
import { Button, Step, StepLabel, Stepper } from '@mui/material';
import React, { useEffect, useState } from 'react';
import AddressInfo from './AddressInfo';
import { useDispatch, useSelector } from 'react-redux';
import { getUserAddresses, placeCodOrder } from '../../store/actions';
import toast from 'react-hot-toast';
import Skeleton from '../shared/Skeleton';
import ErrorPage from '../shared/ErrorPage';
import PaymentMethod from './PaymentMethod';
import OrderSummary from './OrderSummary';
import RazorpayPayment from './RazorpayPayment';
import { useNavigate } from 'react-router-dom';

const Checkout = () => {
    const [activeStep, setActiveStep] = useState(0);
    const [codLoading, setCodLoading] = useState(false);

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { isLoading, errorMessage } = useSelector(
        (state) => state.errors
    );

    const { cart, totalPrice } = useSelector(
        (state) => state.carts
    );

    const { address, selectedUserCheckoutAddress } = useSelector(
        (state) => state.auth
    );

    const { paymentMethod } = useSelector(
        (state) => state.payment
    );

    const handleBack = () => {
        setActiveStep((prevStep) => prevStep - 1);
    };

    const handleNext = () => {
        if (activeStep === 0 && !selectedUserCheckoutAddress) {
            toast.error("Please select checkout address before proceeding.");
            return;
        }

        if (activeStep === 1 && (!selectedUserCheckoutAddress || !paymentMethod)) {
            toast.error("Please select payment method before proceeding.");
            return;
        }

        setActiveStep((prevStep) => prevStep + 1);
    };

    // Place Cash on Delivery order
    const handleCodOrder = async () => {
        if (!selectedUserCheckoutAddress?.addressId) {
            toast.error("Please select a delivery address.");
            return;
        }

        const orderData = {
            addressId: selectedUserCheckoutAddress.addressId,
            pgName: null,
            pgPaymentId: null,
            pgStatus: "PENDING",
            pgResponseMessage: "Cash on Delivery"
        };

        try {
            setCodLoading(true);
            await dispatch(placeCodOrder(orderData, navigate));
        } catch (error) {
            console.error("COD order failed:", error);
        } finally {
            setCodLoading(false);
        }
    };

    const steps = [
        "Address",
        "Payment Method",
        "Order Summary",
        "Payment",
    ];

    useEffect(() => {
        dispatch(getUserAddresses());
    }, [dispatch]);

    return (
        <div className='py-14 min-h-[calc(100vh-100px)]'>

            <Stepper activeStep={activeStep} alternativeLabel>
                {steps.map((label, index) => (
                    <Step key={index}>
                        <StepLabel>{label}</StepLabel>
                    </Step>
                ))}
            </Stepper>

            {isLoading ? (
                <div className='lg:w-[80%] mx-auto py-5'>
                    <Skeleton />
                </div>
            ) : (
                <div className='mt-5'>

                    {activeStep === 0 && (
                        <AddressInfo address={address} />
                    )}

                    {activeStep === 1 && (
                        <PaymentMethod />
                    )}

                    {activeStep === 2 && (
                        <OrderSummary
                            totalPrice={totalPrice}
                            cart={cart}
                            address={selectedUserCheckoutAddress}
                            paymentMethod={paymentMethod}
                        />
                    )}

                    {/* Razorpay payment */}
                    {activeStep === 3 && paymentMethod === "Razorpay" && (
                        <RazorpayPayment />
                    )}

                    {/* Cash on Delivery */}
                    {activeStep === 3 && paymentMethod === "Cash on Delivery" && (
                        <div className="max-w-lg mx-auto px-4 py-6">
                            <div className="bg-white rounded-2xl shadow-md p-8">

                                <h2 className="text-xl font-bold text-slate-800 mb-4">
                                    Cash on Delivery
                                </h2>

                                <p className="text-slate-600 mb-4">
                                    You can pay when your order is delivered.
                                </p>

                                <div className="flex justify-between font-bold text-lg mb-6">
                                    <span>Total Amount</span>
                                    <span>
                                        ₹{Number(totalPrice).toFixed(2)}
                                    </span>
                                </div>

                                <button
                                    onClick={handleCodOrder}
                                    disabled={codLoading}
                                    className="w-full py-3 rounded-xl font-semibold text-white bg-custom-blue disabled:opacity-50"
                                >
                                    {codLoading ? "Placing Order..." : "Place Order"}
                                </button>

                            </div>
                        </div>
                    )}

                </div>
            )}

            <div
                className='flex justify-between items-center px-4 fixed z-50 h-24 bottom-0 bg-white left-0 w-full py-4 border-slate-200'
                style={{ boxShadow: "0 -2px 4px rgba(100, 100, 100, 0.15)" }}
            >

                <Button
                    variant='outlined'
                    disabled={activeStep === 0}
                    onClick={handleBack}
                >
                    Back
                </Button>

                {activeStep !== steps.length - 1 && (
                    <button
                        disabled={
                            errorMessage || (
                                (activeStep === 0 ? !selectedUserCheckoutAddress
                                    : activeStep === 1 ? !paymentMethod
                                        : false
                                )
                            )
                        }
                        className={`bg-custom-blue font-semibold px-6 h-10 rounded-md text-white
                            ${
                                errorMessage ||
                                (activeStep === 0 && !selectedUserCheckoutAddress) ||
                                (activeStep === 1 && !paymentMethod)
                                    ? "opacity-60"
                                    : ""
                            }`}
                        onClick={handleNext}
                    >
                        Proceed
                    </button>
                )}

            </div>

            {errorMessage && <ErrorPage message={errorMessage} />}

        </div>
    );
};

export default Checkout;
