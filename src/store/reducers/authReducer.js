const initialState = {
    user: null,
    address: [],
    clientSecret: null,
    selectedUserCheckoutAddress: null,
    razorpayOrderId: null,
}

export const authReducer = (state = initialState, action) => {
    switch (action.type) {
        case "LOGIN_USER":
            return { ...state, user: action.payload };
        case "USER_ADDRESS":
            return { ...state, address: action.payload };
        case "SELECT_CHECKOUT_ADDRESS":
            return { ...state, selectedUserCheckoutAddress: action.payload };
        case "REMOVE_CHECKOUT_ADDRESS":
            return { ...state, selectedUserCheckoutAddress: null };
        case "CLIENT_SECRET":
            return { ...state, clientSecret: action.payload };
        case "REMOVE_CLIENT_SECRET_ADDRESS":
            return { ...state, clientSecret: null, selectedUserCheckoutAddress: null };
        
        // ✅ MOVED HERE - before LOG_OUT
        case "SET_RAZORPAY_ORDER_ID":
            return { ...state, razorpayOrderId: action.payload };

        case "LOG_OUT":
            return { 
                user: null,
                address: null,
                razorpayOrderId: null,  // ← also clear on logout
            };
             
        default:
            return state;
    }
};