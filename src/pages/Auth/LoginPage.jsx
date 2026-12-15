import { useState } from "react";
import { Printer, User, Lock, Eye, EyeOff, LoaderCircle } from "lucide-react";
import "../../assets/styles/auth/login.css"
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { login } from "../../redux/Authentication/AuthSlice";
import { toast } from "react-toastify";


export default function JrprintoryLogin() {
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { loading } = useSelector((state) => state.authAdmin)

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await dispatch(login({ userName:userName.trim(), password:password })).unwrap();

      // Get role from API response
      const role = response?.user?.role;

      if (!role) {
        toast.error("User role not found");
        return;
      }

      // Success toast
      toast.success(response.message);

      // Role-based navigation
      switch (role) {
        case "ACCOUNTANT":
          navigate("/counter/pos", { replace: true });
          break;

        case "PRODUCTION":
          navigate("/production/job-orders", { replace: true });
          break;

        case "ADMIN":
          navigate("/admin/sales-iq", { replace: true });
          break;

        case "BACKOFFICE":
          navigate("/back-office/customers", { replace: true });
          break;

        default:
          toast.error("Invalid user role");
          break;
      }

    } catch (error) {
      toast.error(error);
    }
  };

  return (
    <div className="jp-root">

      {/* Form panel */}
      <main className="jp-main">
        <form className="jp-form" onSubmit={handleSubmit} noValidate>
          <div className="jp-logo">
            <span className="jp-logo-mark"><Printer size={22} strokeWidth={2.2} /></span>
            <span className="jp-logo-text">Jrprintory</span>
          </div>
          <h1>Sign in</h1>
          <p className="jp-sub">Manage your print orders and proofs.</p>
          <label className="jp-field">
            <span>Username</span>
            <div className="jp-input">
              <User size={18} />
              <input
                type="text"
                name="userName"
                autoComplete="userName"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="Your username"
                required
              />
            </div>
          </label>

          <label className="jp-field">
            <span>Password</span>
            <div className="jp-input">
              <Lock size={18} />
              <input
              name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Your password"
                required
              />
              <button
                type="button"
                className="jp-eye"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>

          <button className="jp-submit" type="submit" disabled={loading}>
            {loading ? (<><LoaderCircle size={18} className="jp-spin" /> Signing in</>) : "Sign in"}
          </button>
        </form>
      </main>
    </div>
  );
}