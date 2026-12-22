
import api from "../../api/api";
import toast from "react-hot-toast";

// ==================== PRODUCTS ====================
let razorpayOrderRequest = null;
export const fetchProducts = (queryString = "") => async (dispatch) => {
    try {
        dispatch({ type: "IS_FETCHING" });

        const { data } = await api.get(`/public/products?${queryString}`);

        dispatch({
            type: "FETCH_PRODUCTS",
            payload: data.content,
            pageNumber: data.pageNumber,
            pageSize: data.pageSize,
            totalElements: data.totalElements,
            totalPages: data.totalPages,
            lastPage: data.lastPage,
        });

        dispatch({ type: "IS_SUCCESS" });
    } catch (error) {
        console.error("Fetch products error:", error);

        dispatch({
            type: "IS_ERROR",
            payload: error?.response?.data?.message || "Failed to fetch products",
        });
    }
};

// ==================== CATEGORIES ====================

export const fetchCategories = () => async (dispatch) => {
    try {
        dispatch({ type: "CATEGORY_LOADER" });

        const { data } = await api.get("/public/categories");

        dispatch({
            type: "FETCH_CATEGORIES",
            payload: data.content,
            pageNumber: data.pageNumber,
            pageSize: data.pageSize,
            totalElements: data.totalElements,
            totalPages: data.totalPages,
            lastPage: data.lastPage,
        });

        dispatch({ type: "CATEGORY_SUCCESS" });
    } catch (error) {
        console.error("Fetch categories error:", error);

        dispatch({
            type: "IS_ERROR",
            payload: error?.response?.data?.message || "Failed to fetch categories",
        });
    }
};

// ==================== CART ====================

export const addToCart = (product, qty = 1, toastInstance = toast) =>
    (dispatch, getState) => {
        const { products } = getState().products;
        const existingProduct = products?.find(
            (item) => item.productId === product.productId
        );

        // Use the product passed in if it is not in the current products list.
        const stockProduct = existingProduct || product;

        if (!stockProduct || stockProduct.quantity < qty) {
            toastInstance.error("Out of stock");
            return;
        }

        dispatch({
            type: "ADD_CART",
            payload: { ...product, quantity: qty },
        });

        toastInstance.success(`${product?.productName} added to the cart`);

        localStorage.setItem(
            "cartItems",
            JSON.stringify(getState().carts.cart)
        );
    };

export const increaseCartQuantity =
    (product, toastInstance, currentQuantity, setCurrentQuantity) =>
    (dispatch, getState) => {
        const { products } = getState().products;

        const stockProduct = products?.find(
            (item) => item.productId === product.productId
        ) || product;

        const newQuantity = currentQuantity + 1;

        if (!stockProduct || newQuantity > stockProduct.quantity) {
            toastInstance.error("Quantity reached the stock limit");
            return;
        }

        setCurrentQuantity(newQuantity);

        dispatch({
            type: "ADD_CART",
            payload: { ...product, quantity: newQuantity },
        });

        localStorage.setItem(
            "cartItems",
            JSON.stringify(getState().carts.cart)
        );
    };

export const decreaseCartQuantity =
    (product, newQuantity) => (dispatch, getState) => {
        if (newQuantity < 1) return;

        dispatch({
            type: "ADD_CART",
            payload: { ...product, quantity: newQuantity },
        });

        localStorage.setItem(
            "cartItems",
            JSON.stringify(getState().carts.cart)
        );
    };

export const removeFromCart = (product, toastInstance = toast) =>
    (dispatch, getState) => {
        dispatch({ type: "REMOVE_CART", payload: product });

        toastInstance.success(`${product.productName} removed from cart`);

        localStorage.setItem(
            "cartItems",
            JSON.stringify(getState().carts.cart)
        );
    };

// ==================== AUTHENTICATION ====================

export const authenticateSignInUser =
    (sendData, toastInstance, reset, navigate, setLoader) =>
    async (dispatch) => {
        try {
            setLoader(true);

            const { data } = await api.post("/auth/signin", sendData);

            dispatch({ type: "LOGIN_USER", payload: data });

            localStorage.setItem("auth", JSON.stringify(data));

            reset();
            toastInstance.success("Login Success");
            navigate("/");
        } catch (error) {
            console.error("Login error:", error);

            toastInstance.error(
                error?.response?.data?.message || "Internal Server Error"
            );
        } finally {
            setLoader(false);
        }
    };

export const registerNewUser =
    (sendData, toastInstance, reset, navigate, setLoader) =>
    async (dispatch) => {
        try {
            setLoader(true);

            const { data } = await api.post("/auth/signup", sendData);

            reset();

            toastInstance.success(
                data?.message || "User Registered Successfully"
            );

            navigate("/login");
        } catch (error) {
            console.error("Registration error:", error);

            toastInstance.error(
                error?.response?.data?.message ||
                error?.response?.data?.password ||
                "Internal Server Error"
            );
        } finally {
            setLoader(false);
        }
    };

export const logOutUser = (navigate) => (dispatch) => {
    dispatch({ type: "LOG_OUT" });

    localStorage.removeItem("auth");
    localStorage.removeItem("client-secret");

    navigate("/login");
};

// ==================== USER ADDRESSES ====================

export const addUpdateUserAddress =
    (sendData, toastInstance, addressId, setOpenAddressModal) =>
    async (dispatch) => {
        dispatch({ type: "BUTTON_LOADER" });

        try {
            if (!addressId) {
                await api.post("/addresses", sendData);
            } else {
                await api.put(`/addresses/${addressId}`, sendData);
            }

            await dispatch(getUserAddresses());

            toastInstance.success("Address saved successfully");
            dispatch({ type: "IS_SUCCESS" });
        } catch (error) {
            console.error("Save address error:", error);

            toastInstance.error(
                error?.response?.data?.message || "Internal Server Error"
            );

            dispatch({
                type: "IS_ERROR",
                payload: error?.response?.data?.message || "Failed to save address",
            });
        } finally {
            setOpenAddressModal(false);
        }
    };

export const deleteUserAddress =
    (toastInstance, addressId, setOpenDeleteModal) =>
    async (dispatch) => {
        try {
            dispatch({ type: "BUTTON_LOADER" });

            await api.delete(`/addresses/${addressId}`);

            dispatch({ type: "IS_SUCCESS" });

            await dispatch(getUserAddresses());
            dispatch(clearCheckoutAddress());

            toastInstance.success("Address deleted successfully");
        } catch (error) {
            console.error("Delete address error:", error);

            dispatch({
                type: "IS_ERROR",
                payload: error?.response?.data?.message || "Some error occurred",
            });
        } finally {
            setOpenDeleteModal(false);
        }
    };

export const clearCheckoutAddress = () => ({
    type: "REMOVE_CHECKOUT_ADDRESS",
});

export const getUserAddresses = () => async (dispatch) => {
    try {
        dispatch({ type: "IS_FETCHING" });

        const { data } = await api.get("/addresses");

        dispatch({
            type: "USER_ADDRESS",
            payload: data,
        });

        dispatch({ type: "IS_SUCCESS" });

        return data;
    } catch (error) {
        console.error("Fetch addresses error:", error);

        dispatch({
            type: "IS_ERROR",
            payload: error?.response?.data?.message || "Failed to fetch user addresses",
        });

        throw error;
    }
};

export const selectUserCheckoutAddress = (address) => {
    localStorage.setItem("CHECKOUT_ADDRESS", JSON.stringify(address));

    return {
        type: "SELECT_CHECKOUT_ADDRESS",
        payload: address,
    };
};

// ==================== PAYMENT METHOD ====================

export const addPaymentMethod = (method) => ({
    type: "ADD_PAYMENT_METHOD",
    payload: method,
});

// ==================== SERVER CART ====================

export const createUserCart = (sendCartItems) => async (dispatch) => {
    try {
        dispatch({ type: "IS_FETCHING" });

        await api.post("/cart/create", sendCartItems);

        await dispatch(getUserCart());

        dispatch({ type: "IS_SUCCESS" });
    } catch (error) {
        console.error("Create cart error:", error);

        dispatch({
            type: "IS_ERROR",
            payload: error?.response?.data?.message || "Failed to create cart items",
        });
    }
};

export const getUserCart = () => async (dispatch, getState) => {
    try {
        dispatch({ type: "IS_FETCHING" });

        const { data } = await api.get("/carts/users/cart");

        dispatch({
            type: "GET_USER_CART_PRODUCTS",
            payload: data.products,
            totalPrice: data.totalPrice,
            cartId: data.cartId,
        });

        localStorage.setItem(
            "cartItems",
            JSON.stringify(getState().carts.cart)
        );

        dispatch({ type: "IS_SUCCESS" });

        return data;
    } catch (error) {
        console.error("Fetch cart error:", error);

        dispatch({
            type: "IS_ERROR",
            payload: error?.response?.data?.message || "Failed to fetch cart items",
        });

        throw error;
    }
};

// ==================== RAZORPAY ====================


 // ==================== RAZORPAY ====================

export const createRazorpayOrder = (sendData) => async (dispatch) => {
    if (razorpayOrderRequest) {
        return razorpayOrderRequest;
    }

    dispatch({ type: "IS_FETCHING" });

    razorpayOrderRequest = (async () => {
        try {
            const { data } = await api.post(
                "/order/razorpay/create",
                sendData
            );

            const orderId = data?.razorpayOrderId || data?.id;

            if (!orderId) {
                throw new Error("Razorpay order ID not found");
            }

            dispatch({
                type: "SET_RAZORPAY_ORDER_ID",
                payload: orderId,
            });

            dispatch({ type: "IS_SUCCESS" });

            return { ...data, razorpayOrderId: orderId };

        } catch (error) {
            console.error("Create Razorpay order error:", error);

            dispatch({
                type: "IS_ERROR",
                payload:
                    error?.response?.data?.message ||
                    error?.response?.data?.error ||
                    error?.message ||
                    "Failed to create Razorpay order",
            });

            throw error;

        } finally {
            razorpayOrderRequest = null;
        }
    })();

    return razorpayOrderRequest;
};


export const verifyRazorpayPayment = (sendData, navigate) => async (dispatch) => {
    dispatch({ type: "IS_FETCHING" });

    try {
        const { data } = await api.post(
            "/order/razorpay/verify",
            sendData
        );

        dispatch({ type: "IS_SUCCESS" });

        toast.success("Payment successful!");

        if (navigate) {
            navigate("/order-confirm");
        }

        return data;

    } catch (error) {
        console.error("Verify Razorpay payment error:", error);

        const message =
            error?.response?.data?.message ||
            error?.response?.data?.error ||
            "Payment verification failed.";

        dispatch({ type: "IS_ERROR", payload: message });

        toast.error(message);
        throw error;
    }
};

export const placeCodOrder = (sendData, navigate) => async (dispatch) => {
    dispatch({ type: "IS_FETCHING" });

    try {
        const paymentMethod = "Cash on Delivery";

        const { data } = await api.post(
            `/order/users/payments/${encodeURIComponent(paymentMethod)}`,
            sendData
        );

        dispatch({ type: "IS_SUCCESS" });

        toast.success("Order placed successfully!");

        if (navigate) {
            navigate("/order-confirm");
        }

        return data;

    } catch (error) {
        console.error("COD order error:", error);

        const message =
            error?.response?.data?.message ||
            "Failed to place COD order";

        dispatch({ type: "IS_ERROR", payload: message });

        toast.error(message);

        throw error;
    }
};



// ==================== ORDERS DASHBOARD ====================

export const getOrdersForDashboard =
    (queryString = "", isAdmin = true) => async (dispatch) => {
        try {
            dispatch({ type: "IS_FETCHING" });

            const endpoint = isAdmin ? "/admin/orders" : "/seller/orders";

            const { data } = await api.get(
                `${endpoint}?${queryString || ""}`
            );

            dispatch({
                type: "GET_ADMIN_ORDERS",
                payload: data.content,
                pageNumber: data.pageNumber,
                pageSize: data.pageSize,
                totalElements: data.totalElements,
                totalPages: data.totalPages,
                lastPage: data.lastPage,
            });

            dispatch({ type: "IS_SUCCESS" });
        } catch (error) {
            console.error("Fetch dashboard orders error:", error);

            dispatch({
                type: "IS_ERROR",
                payload: error?.response?.data?.message || "Failed to fetch orders data",
            });
        }
    };

export const updateOrderStatusFromDashboard =
    (orderId, orderStatus, toastInstance, setLoader, isAdmin) =>
    async (dispatch) => {
        try {
            setLoader(true);

            const endpoint = isAdmin ? "/admin/orders/" : "/seller/orders/";

            const { data } = await api.put(
                `${endpoint}${orderId}/status`,
                { status: orderStatus }
            );

            toastInstance.success(data.message || "Order updated successfully");

            await dispatch(getOrdersForDashboard("", isAdmin));
        } catch (error) {
            console.error("Update order status error:", error);

            toastInstance.error(
                error?.response?.data?.message || "Internal Server Error"
            );
        } finally {
            setLoader(false);
        }
    };

// ==================== DASHBOARD PRODUCTS ====================

export const dashboardProductsAction =
    (queryString = "", isAdmin = true) => async (dispatch) => {
        try {
            dispatch({ type: "IS_FETCHING" });

            const endpoint = isAdmin ? "/admin/products" : "/seller/products";

            const { data } = await api.get(
                `${endpoint}?${queryString || ""}`
            );

            dispatch({
                type: "FETCH_PRODUCTS",
                payload: data.content,
                pageNumber: data.pageNumber,
                pageSize: data.pageSize,
                totalElements: data.totalElements,
                totalPages: data.totalPages,
                lastPage: data.lastPage,
            });

            dispatch({ type: "IS_SUCCESS" });
        } catch (error) {
            console.error("Fetch dashboard products error:", error);

            dispatch({
                type: "IS_ERROR",
                payload: error?.response?.data?.message || "Failed to fetch dashboard products",
            });
        }
    };

export const updateProductFromDashboard =
    (sendData, toastInstance, reset, setLoader, setOpen, isAdmin) =>
    async (dispatch) => {
        try {
            setLoader(true);

            const endpoint = isAdmin ? "/admin/products/" : "/seller/products/";

            await api.put(`${endpoint}${sendData.id}`, sendData);

            toastInstance.success("Product update successful");

            reset();
            setOpen(false);

            await dispatch(dashboardProductsAction("", isAdmin));
        } catch (error) {
            console.error("Update product error:", error);

            toastInstance.error(
                error?.response?.data?.description || "Product update failed"
            );
        } finally {
            setLoader(false);
        }
    };

export const addNewProductFromDashboard =
    (sendData, toastInstance, reset, setLoader, setOpen, isAdmin) =>
    async (dispatch) => {
        try {
            setLoader(true);

            const endpoint = isAdmin ? "/admin/categories/" : "/seller/categories/";

            await api.post(
                `${endpoint}${sendData.categoryId}/product`,
                sendData
            );

            toastInstance.success("Product created successfully");

            reset();
            setOpen(false);

            await dispatch(dashboardProductsAction("", isAdmin));
        } catch (error) {
            console.error("Create product error:", error);

            toastInstance.error(
                error?.response?.data?.description ||
                error?.response?.data?.message ||
                "Product creation failed"
            );
        } finally {
            setLoader(false);
        }
    };

export const deleteProduct =
    (setLoader, productId, toastInstance, setOpenDeleteModal, isAdmin) =>
    async (dispatch) => {
        try {
            setLoader(true);

            const endpoint = isAdmin ? "/admin/products/" : "/seller/products/";

            await api.delete(`${endpoint}${productId}`);

            toastInstance.success("Product deleted successfully");

            setOpenDeleteModal(false);

            await dispatch(dashboardProductsAction("", isAdmin));
        } catch (error) {
            console.error("Delete product error:", error);

            toastInstance.error(
                error?.response?.data?.message || "Some error occurred"
            );
        } finally {
            setLoader(false);
        }
    };

export const updateProductImageFromDashboard =
    (formData, productId, toastInstance, setLoader, setOpen, isAdmin) =>
    async (dispatch) => {
        try {
            setLoader(true);

            const endpoint = isAdmin ? "/admin/products/" : "/seller/products/";

            await api.put(`${endpoint}${productId}/image`, formData);

            toastInstance.success("Image upload successful");

            setOpen(false);

            await dispatch(dashboardProductsAction("", isAdmin));
        } catch (error) {
            console.error("Update product image error:", error);

            toastInstance.error(
                error?.response?.data?.description || "Product image upload failed"
            );
        } finally {
            setLoader(false);
        }
    };

// ==================== DASHBOARD CATEGORIES ====================

export const getAllCategoriesDashboard =
    (queryString = "") => async (dispatch) => {
        dispatch({ type: "CATEGORY_LOADER" });

        try {
            const { data } = await api.get(
                `/public/categories?${queryString}`
            );

            dispatch({
                type: "FETCH_CATEGORIES",
                payload: data.content,
                pageNumber: data.pageNumber,
                pageSize: data.pageSize,
                totalElements: data.totalElements,
                totalPages: data.totalPages,
                lastPage: data.lastPage,
            });

            dispatch({ type: "CATEGORY_SUCCESS" });
        } catch (error) {
            console.error("Dashboard categories error:", error);

            dispatch({
                type: "IS_ERROR",
                payload: error?.response?.data?.message || "Failed to fetch categories",
            });
        }
    };

export const createCategoryDashboardAction =
    (sendData, setOpen, reset, toastInstance) =>
    async (dispatch) => {
        try {
            dispatch({ type: "CATEGORY_LOADER" });

            await api.post("/admin/categories", sendData);

            dispatch({ type: "CATEGORY_SUCCESS" });

            reset();
            toastInstance.success("Category created successfully");
            setOpen(false);

            await dispatch(getAllCategoriesDashboard());
        } catch (error) {
            console.error("Create category error:", error);

            toastInstance.error(
                error?.response?.data?.categoryName ||
                error?.response?.data?.message ||
                "Failed to create new category"
            );

            dispatch({
                type: "IS_ERROR",
                payload: error?.response?.data?.message || "Internal Server Error",
            });
        }
    };

export const updateCategoryDashboardAction =
    (sendData, setOpen, categoryID, reset, toastInstance) =>
    async (dispatch) => {
        try {
            dispatch({ type: "CATEGORY_LOADER" });

            await api.put(`/admin/categories/${categoryID}`, sendData);

            dispatch({ type: "CATEGORY_SUCCESS" });

            reset();
            toastInstance.success("Category updated successfully");
            setOpen(false);

            await dispatch(getAllCategoriesDashboard());
        } catch (error) {
            console.error("Update category error:", error);

            toastInstance.error(
                error?.response?.data?.categoryName ||
                error?.response?.data?.message ||
                "Failed to update category"
            );

            dispatch({
                type: "IS_ERROR",
                payload: error?.response?.data?.message || "Internal Server Error",
            });
        }
    };

export const deleteCategoryDashboardAction =
    (setOpen, categoryID, toastInstance) =>
    async (dispatch) => {
        try {
            dispatch({ type: "CATEGORY_LOADER" });

            await api.delete(`/admin/categories/${categoryID}`);

            dispatch({ type: "CATEGORY_SUCCESS" });

            toastInstance.success("Category deleted successfully");
            setOpen(false);

            await dispatch(getAllCategoriesDashboard());
        } catch (error) {
            console.error("Delete category error:", error);

            toastInstance.error(
                error?.response?.data?.message || "Failed to delete category"
            );

            dispatch({
                type: "IS_ERROR",
                payload: error?.response?.data?.message || "Internal Server Error",
            });
        }
    };

// ==================== SELLERS DASHBOARD ====================

export const getAllSellersDashboard =
    (queryString = "") => async (dispatch) => {
        try {
            dispatch({ type: "IS_FETCHING" });

            const { data } = await api.get(`/auth/sellers?${queryString}`);

            dispatch({
                type: "GET_SELLERS",
                payload: data.content,
                pageNumber: data.pageNumber,
                pageSize: data.pageSize,
                totalElements: data.totalElements,
                totalPages: data.totalPages,
                lastPage: data.lastPage,
            });

            dispatch({ type: "IS_SUCCESS" });
        } catch (error) {
            console.error("Fetch sellers error:", error);

            dispatch({
                type: "IS_ERROR",
                payload: error?.response?.data?.message || "Failed to fetch sellers data",
            });
        }
    };

export const addNewDashboardSeller =
    (sendData, toastInstance, reset, setOpen, setLoader) =>
    async (dispatch) => {
        try {
            setLoader(true);

            await api.post("/auth/signup", sendData);

            reset();
            toastInstance.success("Seller registered successfully!");

            await dispatch(getAllSellersDashboard());
        } catch (error) {
            console.error("Create seller error:", error);

            toastInstance.error(
                error?.response?.data?.message ||
                error?.response?.data?.password ||
                "Internal Server Error"
            );
        } finally {
            setLoader(false);
            setOpen(false);
        }
    };

// ==================== DASHBOARD ANALYTICS ====================

export const analyticsAction = () => async (dispatch) => {
    try {
        dispatch({ type: "IS_FETCHING" });

        const { data } = await api.get("/admin/app/analytics");

        dispatch({
            type: "FETCH_ANALYTICS",
            payload: data,
        });

        dispatch({ type: "IS_SUCCESS" });

    } catch (error) {
        console.error("Analytics error:", error);

        dispatch({
            type: "IS_ERROR",
            payload:
                error?.response?.data?.message ||
                "Failed to fetch analytics",
        });
    }
};

