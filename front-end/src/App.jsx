import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Spinner from './components/Spinner'; // adjust path if needed
import { AuthContext, AuthProvider } from "./context/AuthContext";
import AboutUs from "./pages/AboutUs";
import AdminAccount from "./pages/AdminAccount";
import AdminDashboard from './pages/AdminDashboard';
import AdminPayments from "./pages/AdminPayments";
import Category from "./pages/Category";

import Checkout from "./pages/Checkout";
import Dashboard from "./pages/Dashboard";
import Faqs from "./pages/Faqs";
import ForgotPassword from "./pages/ForgotPassword";
import Help from "./pages/Help";
import { Login } from "./pages/Login";
import ManageCategories from "./pages/ManageCategories";
import MyBids from "./pages/MyBids";
import OrderConfirmation from "./pages/OrderConfirmation";
import PaymentVerification from "./pages/PaymentVerification";
import PlaceBid from "./pages/PlaceBid";
import Privacy from "./pages/Privacy";
import Profile from "./pages/Profile";
import Receipt from "./pages/Receipt";
import { Register } from "./pages/Register";
import ResetPassword from "./pages/ResetPassword";
import SellItem from "./pages/SellItem";
import SendVerificationCode from "./pages/SendVerificationCode";
import Terms from "./pages/Terms";
import UpdateAuction from "./pages/UpdateAuction";
import VerifyCode from "./pages/VerifyCode";


const PrivateRoute = ({ element }) => {
  const { loading } = React.useContext(AuthContext);
  const token = localStorage.getItem("accessToken"); // ← Move it here!

  if (loading) {
    return <Spinner />;
  }

  return token ? element : <Navigate to="/login" replace />;
};


const DefaultRoute = () => {
  const { loading, user } = React.useContext(AuthContext);

  if (loading) {
    return <Spinner />;
  }

  if (user?.role === "ADMIN") {
    return <Navigate to="/admin" replace />;
  }

  return <Navigate to="/dashboard" replace />;
};





function App() {
  return (
    <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<DefaultRoute />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/AboutUs" element={<AboutUs />} />
          <Route path="/help" element={<Help />} />
          <Route path="/faqs" element={<Faqs />} />
          <Route path="/category/:categoryId" element={<Category />} />
          <Route path="/dashboard" element={<Dashboard />} />          
          <Route path="/register-send-code" element={<SendVerificationCode />} />
          <Route path="/verify-code" element={<VerifyCode />} />


          {/* Protected Routes */}
          {/* <Route path="/dashboard" element={<PrivateRoute element={<Dashboard />} />} /> */}
          <Route path="/sell-item" element={<PrivateRoute element={<SellItem />} />} />
          <Route path="/checkout" element={<PrivateRoute element={<Checkout />} />} />
          <Route path="/order-confirmation" element={<PrivateRoute element={<OrderConfirmation />} />} />
          <Route path="/place-bid" element={<PrivateRoute element={<PlaceBid />} />} />
          <Route path="/admin" element={<PrivateRoute element={<AdminDashboard />} />} />
          <Route path="/admin-account" element={<PrivateRoute element={<AdminAccount />} />} />
          <Route path="/admin/payments" element={<PrivateRoute element={<AdminPayments />} />} />
          <Route path="/profile" element={<PrivateRoute element={<Profile />} />} />
          <Route path="/update-auction/:id" element={<PrivateRoute element={<UpdateAuction />} />} />
          <Route path="/receipt" element={<PrivateRoute element={<Receipt />} />} />
          <Route path="/my-bids" element={<PrivateRoute element={<MyBids />} />} />
          <Route path="/payment-verification" element={<PrivateRoute element={<PaymentVerification />} />} />
          <Route path="/manage-categories" element={<PrivateRoute element={<ManageCategories />} />} />

        </Routes>
    </AuthProvider>
  );
}

export default App;
