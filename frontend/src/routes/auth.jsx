import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Field } from "@/components/dashboard/Field";
import { loginUser, registerStaff, registerUser } from "../services/api.js";

export function AuthPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const isRegister = location.pathname.startsWith("/register");
  const isStaffRegister = location.pathname === "/register/staff";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [shopName, setShopName] = useState("");
  const [address, setAddress] = useState("");
  const [openingHours, setOpeningHours] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [invitationCode, setInvitationCode] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  let buttonLabel = "Sign in";
  if (isRegister && !isStaffRegister) buttonLabel = "Create shop account";
  if (isStaffRegister) buttonLabel = "Request to join";
  if (submitting) {
    buttonLabel = "Please wait...";
  }
  let pageTitle = "Welcome back";
  let pageDescription = "Sign in to manage your laundry business.";
  if (isRegister && !isStaffRegister) {
    pageTitle = "Create your shop account";
    pageDescription = "Register your laundry business to get started.";
  }
  if (isStaffRegister) {
    pageTitle = "Join a shop";
    pageDescription = "Request access to an existing WashMate shop.";
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      if (isStaffRegister) {
        const response = await registerStaff({
          name,
          email,
          password,
          invitationCode,
        });
        setSuccess(response.message);
        return;
      }

      if (isRegister) {
        await registerUser({
          name,
          email,
          password,
          phone,
          shopName,
          address,
          openingHours,
          accessToken,
        });
      } else {
        const result = await loginUser({ email, password });
        if (result.user.role !== "owner") {
          navigate("/dashboard/orders");
          return;
        }
      }

      navigate("/dashboard");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          (isRegister
            ? "Could not create the account. Try again."
            : "Could not sign in. Try again."),
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-background p-5">
      <form
        onSubmit={submit}
        className="flex w-full max-w-md flex-col gap-5 rounded-[2rem] bg-card p-6 sm:p-8"
      >
        <div>
          <Link to="/" className="text-sm font-bold text-muted-foreground">
            WashMate
          </Link>
          <h1 className="mt-3 text-3xl font-bold tracking-tight">{pageTitle}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{pageDescription}</p>
        </div>

        {isRegister ? (
          <div className="grid grid-cols-2 gap-2 rounded-full bg-muted p-1">
            <Link
              to="/register"
              className={`rounded-full px-3 py-2 text-center text-sm font-bold ${isStaffRegister ? "text-muted-foreground" : "bg-card text-foreground shadow-sm"}`}
            >
              Shop owner
            </Link>
            <Link
              to="/register/staff"
              className={`rounded-full px-3 py-2 text-center text-sm font-bold ${isStaffRegister ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}
            >
              Join as staff
            </Link>
          </div>
        ) : null}

        {isRegister ? (
          <Field
            label={isStaffRegister ? "Full name" : "Your name"}
            name="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="name"
            required
          />
        ) : null}

        <Field
          label="Email"
          name="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
          required
        />
        <Field
          label="Password"
          name="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete={isRegister ? "new-password" : "current-password"}
          minLength={8}
          required
        />

        {isRegister && !isStaffRegister ? (
          <>
            <Field
              label="Shop name"
              name="shopName"
              value={shopName}
              onChange={(event) => setShopName(event.target.value)}
              required
            />
            <Field
              label="Shop phone"
              name="phone"
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              autoComplete="tel"
            />
            <Field
              label="Shop address"
              name="address"
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              autoComplete="street-address"
            />
            <Field
              label="Opening hours"
              name="openingHours"
              value={openingHours}
              onChange={(event) => setOpeningHours(event.target.value)}
              placeholder="For example, 9 AM–7 PM"
            />
            <Field
              label="Access token"
              name="accessToken"
              type="password"
              value={accessToken}
              onChange={(event) => setAccessToken(event.target.value)}
              autoComplete="off"
              required
            />
          </>
        ) : null}

        {isStaffRegister ? (
          <Field
            label="Shop invitation code"
            name="invitationCode"
            value={invitationCode}
            onChange={(event) => setInvitationCode(event.target.value)}
            autoComplete="off"
            required
          />
        ) : null}

        {error ? (
          <p role="alert" className="text-sm font-semibold text-destructive">
            {error}
          </p>
        ) : null}
        {success ? (
          <p role="status" className="text-sm font-semibold text-primary">
            {success}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="h-12 rounded-full bg-primary px-8 text-[15px] font-bold text-primary-foreground transition-transform active:scale-95 disabled:opacity-60"
        >
          {buttonLabel}
        </button>

        <p className="text-center text-sm text-muted-foreground">
          {isRegister ? "Already have an account?" : "New to WashMate?"} {" "}
          {isRegister ? (
            <Link to="/login" className="font-bold text-foreground underline underline-offset-4">
              Sign in
            </Link>
          ) : (
            <>
              <Link to="/register" className="font-bold text-foreground underline underline-offset-4">
                Create an owner account
              </Link>
              {" or "}
              <Link to="/register/staff" className="font-bold text-foreground underline underline-offset-4">
                join as staff
              </Link>
            </>
          )}
        </p>
      </form>
    </main>
  );
}
