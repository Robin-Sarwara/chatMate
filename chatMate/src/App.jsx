import { Routes, Route } from "react-router-dom";
import AuthPage from "./components/Auth/AuthPage";
import Login from "./components/Auth/Login";
import Signup from "./components/Auth/Signup";
import Home from "./components/Home";
import { ToastContainer } from "react-toastify";
import { useAuth } from "./context/AuthContext";
import Spinner from "./components/common/Spinner";
import UserVerification from "./components/Auth/UserVerification";

function App() {
  const { loading } = useAuth();

  return (
    <>
      {loading && <Spinner/>}
        <ToastContainer />
        <Routes>
          <Route path="/" element={<AuthPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/verify-user" element={<UserVerification />} />
          <Route path="/home" element={<Home />} />
        </Routes>
    </>
  );
}

export default App;
